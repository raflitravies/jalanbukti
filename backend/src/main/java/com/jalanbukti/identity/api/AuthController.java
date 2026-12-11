package com.jalanbukti.identity.api;

import com.jalanbukti.identity.api.AuthDtos.LoginRequest;
import com.jalanbukti.identity.api.AuthDtos.UserResponse;
import com.jalanbukti.identity.domain.Role;
import com.jalanbukti.identity.domain.User;
import com.jalanbukti.identity.domain.UserRepository;
import com.jalanbukti.identity.infrastructure.AuthenticatedUser;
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
import java.util.Arrays;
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

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            LoginRateLimiter rateLimiter,
            JdbcTemplate jdbc,
            @Value("${app.cookie.secure:false}") boolean secureCookie) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.rateLimiter = rateLimiter;
        this.jdbc = jdbc;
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
            @Valid @RequestBody RegisterRequest request,
            HttpServletResponse response) {

        String email = request.email().trim().toLowerCase();
        rateLimiter.checkAllowed("register:" + email);

        if (userRepository.findByEmailIgnoreCase(email).isPresent()) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "EMAIL_ALREADY_REGISTERED",
                    "Email sudah terdaftar."
            );
        }

        User user = userRepository.save(new User(
                UUID.randomUUID(),
                request.name().trim(),
                email,
                passwordEncoder.encode(request.password()),
                Role.CITIZEN
        ));

        attachAuthCookie(response, user);

//noinspection JvmTaintAnalysis
        return ResponseEntity.status(HttpStatus.CREATED).body(new UserResponse(
                user.getId(), user.getName(), user.getEmail(), user.getRole(), true));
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
}