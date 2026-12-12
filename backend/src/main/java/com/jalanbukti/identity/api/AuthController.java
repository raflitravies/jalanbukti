package com.jalanbukti.identity.api;

import com.jalanbukti.identity.api.AuthDtos.LoginRequest;
import com.jalanbukti.identity.api.AuthDtos.UserResponse;
import com.jalanbukti.identity.domain.Role;
import com.jalanbukti.identity.domain.User;
import com.jalanbukti.identity.domain.UserRepository;
import com.jalanbukti.identity.infrastructure.AuthenticatedUser;
import com.jalanbukti.identity.infrastructure.EmailVerificationService;
import com.jalanbukti.identity.infrastructure.JwtAuthenticationFilter;
import com.jalanbukti.identity.infrastructure.JwtService;
import com.jalanbukti.identity.infrastructure.LoginRateLimiter;
import com.jalanbukti.shared.exception.BusinessException;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.sql.Timestamp;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping(value = "/api/v1/auth", produces = MediaType.APPLICATION_JSON_VALUE)
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final LoginRateLimiter rateLimiter;
    private final boolean secureCookie;
    private final JdbcTemplate jdbc;
    private final EmailVerificationService emailVerificationService;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            LoginRateLimiter rateLimiter,
            JdbcTemplate jdbc,
            EmailVerificationService emailVerificationService,
            @Value("${app.cookie.secure:false}") boolean secureCookie) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.rateLimiter = rateLimiter;
        this.jdbc = jdbc;
        this.emailVerificationService = emailVerificationService;
        this.secureCookie = secureCookie;
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response) {

        String normalizedEmail = request.email().trim().toLowerCase();
        rateLimiter.checkAllowed(normalizedEmail);

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .filter(User::isActive)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.UNAUTHORIZED,
                        "INVALID_CREDENTIALS",
                        "Email atau kata sandi tidak valid."
                ));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BusinessException(
                    HttpStatus.UNAUTHORIZED,
                    "INVALID_CREDENTIALS",
                    "Email atau kata sandi tidak valid."
            );
        }

        if (!user.isEmailVerified()) {
            throw new BusinessException(
                    HttpStatus.FORBIDDEN,
                    "EMAIL_NOT_VERIFIED",
                    "Email Anda belum diverifikasi. Silakan cek kotak masuk atau folder spam email Anda."
            );
        }

        attachAuthCookie(response, user);

        return ResponseEntity.ok(new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                true
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> me(@AuthenticationPrincipal AuthenticatedUser principal) {
        if (principal == null) {
            throw new BusinessException(
                    HttpStatus.UNAUTHORIZED,
                    "UNAUTHENTICATED",
                    "Sesi tidak ditemukan atau telah berakhir."
            );
        }

        User user = userRepository.findById(principal.id())
                .filter(User::isActive)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.UNAUTHORIZED,
                        "UNAUTHENTICATED",
                        "Akun tidak aktif."
                ));

        return ResponseEntity.ok(new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                true
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request, HttpServletResponse response) {
        if (request.getCookies() != null) {
            Arrays.stream(request.getCookies())
                    .filter(c -> JwtAuthenticationFilter.AUTH_COOKIE_NAME.equals(c.getName()))
                    .findFirst()
                    .ifPresent(c -> revokeToken(c.getValue()));
        }

        ResponseCookie cookie = ResponseCookie.from(JwtAuthenticationFilter.AUTH_COOKIE_NAME, "")
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite("Lax")
                .path("/")
                .maxAge(0)
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
        return ResponseEntity.noContent().build();
    }

    public record RegisterRequest(
            @NotBlank
            @Size(max = 120)
            @Pattern(
                    regexp = "^[^<>\\x00-\\x1F\\x7F]*$",
                    message = "Nama tidak boleh mengandung karakter <, >, atau karakter kontrol."
            )
            String name,
            @NotBlank @Email @Size(max = 160) String email,
            @NotBlank @Size(min = 8, max = 72) String password) {}

    @PostMapping("/register")
    @Transactional
    public ResponseEntity<UserResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        String email = request.email().trim().toLowerCase();
        rateLimiter.checkAllowed("register:" + email);

        if (userRepository.findByEmailIgnoreCase(email).isPresent()) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "EMAIL_ALREADY_REGISTERED",
                    "Email sudah terdaftar."
            );
        }

        String rawToken = emailVerificationService.generateRawToken();
        String tokenHash = emailVerificationService.hashToken(rawToken);

        User user = new User(
                UUID.randomUUID(),
                request.name().trim(),
                email,
                passwordEncoder.encode(request.password()),
                Role.CITIZEN
        );
        user.setVerificationToken(tokenHash, Instant.now().plus(24, ChronoUnit.HOURS));
        userRepository.save(user);

        emailVerificationService.sendVerificationEmail(user.getEmail(), user.getName(), rawToken);

        //noinspection JvmTaintAnalysis
        return ResponseEntity.status(HttpStatus.CREATED).body(new UserResponse(
                user.getId(), user.getName(), user.getEmail(), user.getRole(), true));
    }

    public record VerifyEmailRequest(@NotBlank @Size(max = 128) String token) {}
    public record ResendVerificationRequest(@NotBlank @Email @Size(max = 160) String email) {}

    @PostMapping("/verify-email")
    @Transactional
    public ResponseEntity<Map<String, String>> verifyEmail(
            @Valid @RequestBody VerifyEmailRequest request) {

        String tokenHash = emailVerificationService.hashToken(request.token().trim());

        User user = userRepository.findByVerificationTokenHash(tokenHash)
                .filter(User::isActive)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.BAD_REQUEST,
                        "INVALID_VERIFICATION_TOKEN",
                        "Tautan verifikasi tidak valid atau sudah pernah digunakan."
                ));

        if (user.getVerificationExpiresAt() == null
                || user.getVerificationExpiresAt().isBefore(Instant.now())) {

            throw new BusinessException(
                    HttpStatus.BAD_REQUEST,
                    "VERIFICATION_TOKEN_EXPIRED",
                    "Tautan verifikasi sudah kedaluwarsa. Silakan kirim ulang tautan verifikasi."
            );
        }

        user.markEmailVerified();
        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "message",
                "Email berhasil diverifikasi. Silakan masuk ke akun Anda."
        ));
    }

    @PostMapping("/resend-verification")
    @Transactional
    public ResponseEntity<Map<String, String>> resendVerification(
            @Valid @RequestBody ResendVerificationRequest request) {

        String email = request.email().trim().toLowerCase();
        rateLimiter.checkAllowed("resend-verify:" + email);

        userRepository.findByEmailIgnoreCase(email)
                .filter(User::isActive)
                .filter(user -> !user.isEmailVerified())
                .ifPresent(user -> {
                    String rawToken = emailVerificationService.generateRawToken();
                    String tokenHash = emailVerificationService.hashToken(rawToken);

                    user.setVerificationToken(
                            tokenHash,
                            Instant.now().plus(24, ChronoUnit.HOURS)
                    );

                    userRepository.save(user);

                    emailVerificationService.sendVerificationEmail(
                            user.getEmail(),
                            user.getName(),
                            rawToken
                    );
                });

        return ResponseEntity.ok(Map.of(
                "message",
                "Jika email terdaftar dan belum diverifikasi, tautan verifikasi baru telah dikirim."
        ));
    }

    public record UpdateProfileRequest(
            @NotBlank
            @Size(max = 120)
            @Pattern(
                    regexp = "^[^<>\\x00-\\x1F\\x7F]*$",
                    message = "Nama tidak boleh mengandung karakter <, >, atau karakter kontrol."
            )
            String name) {}

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 8, max = 72) String newPassword) {}

    @PatchMapping("/profile")
    @Transactional
    public ResponseEntity<UserResponse> updateProfile(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @Valid @RequestBody UpdateProfileRequest request) {

        if (principal == null) {
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", "Sesi tidak ditemukan.");
        }

        User user = userRepository.findById(principal.id())
                .filter(User::isActive)
                .orElseThrow(() -> new BusinessException(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", "Akun tidak aktif."));

        if (user.getEmail().endsWith("@jalanbukti.demo")) {
            throw new BusinessException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "DEMO_ACCOUNT_PROTECTED",
                    "Profil akun demo tidak dapat diubah."
            );
        }

        String trimmedName = request.name().trim();
        jdbc.update("UPDATE users SET name = ?, updated_at = NOW() WHERE id = ?", trimmedName, user.getId());

        //noinspection JvmTaintAnalysis
        return ResponseEntity.ok(new UserResponse(
                user.getId(),
                trimmedName,
                user.getEmail(),
                user.getRole(),
                true
        ));
    }

    @PostMapping("/change-password")
    @Transactional
    public ResponseEntity<Void> changePassword(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @Valid @RequestBody ChangePasswordRequest request) {

        if (principal == null) {
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", "Sesi tidak ditemukan.");
        }

        User user = userRepository.findById(principal.id())
                .filter(User::isActive)
                .orElseThrow(() -> new BusinessException(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", "Akun tidak aktif."));

        if (user.getEmail().endsWith("@jalanbukti.demo")) {
            throw new BusinessException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "DEMO_ACCOUNT_PROTECTED",
                    "Kata sandi akun demo tidak dapat diubah."
            );
        }

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BusinessException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_CURRENT_PASSWORD",
                    "Kata sandi saat ini tidak sesuai."
            );
        }

        String encoded = passwordEncoder.encode(request.newPassword());
        jdbc.update("UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ?", encoded, user.getId());

        return ResponseEntity.noContent().build();
    }

    private void attachAuthCookie(HttpServletResponse response, User user) {
        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        ResponseCookie cookie = ResponseCookie.from(JwtAuthenticationFilter.AUTH_COOKIE_NAME, token)
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite("Lax")
                .path("/")
                .maxAge(jwtService.getExpirationSeconds())
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private void revokeToken(String token) {
        try {
            Claims claims = jwtService.parseToken(token);
            if (claims.getId() == null) return;
            jdbc.update("DELETE FROM revoked_tokens WHERE expires_at < NOW()");
            jdbc.update("""
                INSERT INTO revoked_tokens (jti, expires_at) VALUES (?, ?)
                ON CONFLICT (jti) DO NOTHING
                """, claims.getId(), Timestamp.from(claims.getExpiration().toInstant()));
        } catch (Exception ignored) {

        }
    }

    public record ForgotPasswordRequest(@NotBlank @Email @Size(max = 160) String email) {}
    public record ResetPasswordRequest(
            @NotBlank @Size(max = 128) String token,
            @NotBlank @Size(min = 8, max = 72) String newPassword) {}

    @PostMapping("/forgot-password")
    @Transactional
    public ResponseEntity<Map<String, String>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        String email = request.email().trim().toLowerCase();
        rateLimiter.checkAllowed("forgot-pw:" + email);

        userRepository.findByEmailIgnoreCase(email)
                .filter(User::isActive)
                .filter(user -> !user.getEmail().endsWith("@jalanbukti.demo"))
                .ifPresent(user -> {
                    String rawToken = emailVerificationService.generateRawToken();
                    String tokenHash = emailVerificationService.hashToken(rawToken);

                    user.setPasswordResetToken(
                            tokenHash,
                            Instant.now().plus(1, ChronoUnit.HOURS)
                    );

                    userRepository.save(user);

                    emailVerificationService.sendPasswordResetEmail(
                            user.getEmail(),
                            user.getName(),
                            rawToken
                    );
                });

        return ResponseEntity.ok(Map.of(
                "message",
                "Jika email terdaftar, tautan pengaturan ulang kata sandi telah dikirim ke kotak masuk Anda."
        ));
    }

    @PostMapping("/reset-password")
    @Transactional
    public ResponseEntity<Map<String, String>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {

        String tokenHash = emailVerificationService.hashToken(request.token().trim());

        User user = userRepository.findByResetTokenHash(tokenHash)
                .filter(User::isActive)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.BAD_REQUEST,
                        "INVALID_RESET_TOKEN",
                        "Tautan pengaturan ulang kata sandi tidak valid atau sudah digunakan."
                ));

        if (user.getResetExpiresAt() == null
                || user.getResetExpiresAt().isBefore(Instant.now())) {

            throw new BusinessException(
                    HttpStatus.BAD_REQUEST,
                    "RESET_TOKEN_EXPIRED",
                    "Tautan pengaturan ulang kata sandi sudah kedaluwarsa. Silakan minta tautan baru."
            );
        }

        user.completePasswordReset(
                passwordEncoder.encode(request.newPassword())
        );

        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "message",
                "Kata sandi berhasil diperbarui. Silakan masuk menggunakan kata sandi baru Anda."
        ));
    }
}