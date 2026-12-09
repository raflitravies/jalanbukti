package com.jalanbukti.identity.api;

import com.jalanbukti.identity.api.AuthDtos.LoginRequest;
import com.jalanbukti.identity.api.AuthDtos.RegisterRequest;
import com.jalanbukti.identity.api.AuthDtos.UserResponse;
import com.jalanbukti.identity.domain.Role;
import com.jalanbukti.identity.domain.User;
import com.jalanbukti.identity.domain.UserRepository;
import com.jalanbukti.identity.infrastructure.AuthenticatedUser;
import com.jalanbukti.identity.infrastructure.JwtAuthenticationFilter;
import com.jalanbukti.identity.infrastructure.JwtService;
import com.jalanbukti.shared.exception.BusinessException;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final boolean secureCookie;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            @Value("${app.cookie.secure:false}") boolean secureCookie) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.secureCookie = secureCookie;
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response) {

        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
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

        issueAuthCookie(user, response);

        return ResponseEntity.ok(new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                isSimulatedDemoAccount(user.getEmail())
        ));
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletResponse response) {

        String email = request.email().trim().toLowerCase();

        userRepository.findByEmailIgnoreCase(email).ifPresent(existing -> {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "EMAIL_TAKEN",
                    "Email ini sudah terdaftar. Silakan masuk atau gunakan email lain."
            );
        });

        User user = new User(
                UUID.randomUUID(),
                request.name().trim(),
                email,
                passwordEncoder.encode(request.password()),
                Role.CITIZEN
        );
        userRepository.save(user);

        issueAuthCookie(user, response);

        return ResponseEntity.status(HttpStatus.CREATED).body(new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                false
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
                isSimulatedDemoAccount(user.getEmail())
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletResponse response) {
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

    private void issueAuthCookie(User user, HttpServletResponse response) {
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

    /**
     * The 4 fixed TECHCOMFEST demo accounts are seeded as *.demo addresses (see DemoDataSeeder).
     * Any other account — including ones created through /register — is a real user, not simulated.
     */
    private boolean isSimulatedDemoAccount(String email) {
        return email != null && email.toLowerCase().endsWith("@jalanbukti.demo");
    }
}