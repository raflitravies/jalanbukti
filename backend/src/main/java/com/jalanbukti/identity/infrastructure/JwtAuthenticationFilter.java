package com.jalanbukti.identity.infrastructure;

import com.jalanbukti.identity.domain.Role;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    public static final String AUTH_COOKIE_NAME = "jb_access_token";

    private final JwtService jwtService;
    private final JdbcTemplate jdbc;
    private final boolean secureCookie;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            JdbcTemplate jdbc,
            @Value("${app.cookie.secure:false}") boolean secureCookie) {
        this.jwtService = jwtService;
        this.jdbc = jdbc;
        this.secureCookie = secureCookie;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        String token = extractCookie(request, AUTH_COOKIE_NAME);
        if (token != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                Claims claims = jwtService.parseToken(token);
                UUID userId = UUID.fromString(claims.getSubject());
                String jti = claims.getId();

                if (jti != null && isSessionValid(userId, jti)) {
                    String email = claims.get("email", String.class);
                    Role role = Role.valueOf(claims.get("role", String.class));

                    AuthenticatedUser principal = new AuthenticatedUser(userId, email, role);
                    var authority = new SimpleGrantedAuthority("ROLE_" + role.name());
                    var auth = new UsernamePasswordAuthenticationToken(principal, null, List.of(authority));
                    SecurityContextHolder.getContext().setAuthentication(auth);

                    if (jwtService.shouldRefresh(claims) && !request.getRequestURI().endsWith("/auth/logout")) {
                        refreshAuthCookie(response, userId, email, role);
                    }
                }
            } catch (Exception ignored) {
                SecurityContextHolder.clearContext();
            }
        }

        filterChain.doFilter(request, response);
    }

    private void refreshAuthCookie(HttpServletResponse response, UUID userId, String email, Role role) {
        String refreshedToken = jwtService.generateToken(userId, email, role);
        ResponseCookie cookie = ResponseCookie.from(AUTH_COOKIE_NAME, refreshedToken)
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite("Lax")
                .path("/")
                .maxAge(jwtService.getExpirationSeconds())
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }


    private boolean isSessionValid(UUID userId, String jti) {
        Boolean valid = jdbc.query("""
                SELECT u.active AND NOT EXISTS (SELECT 1 FROM revoked_tokens r WHERE r.jti = ?)
                FROM users u
                WHERE u.id = ?
                """,
                rs -> rs.next() && rs.getBoolean(1),
                jti, userId);
        return Boolean.TRUE.equals(valid);
    }

    private String extractCookie(HttpServletRequest request, String name) {
        if (request.getCookies() == null) return null;
        return Arrays.stream(request.getCookies())
                .filter(c -> name.equals(c.getName()))
                .map(Cookie::getValue)
                .findFirst()
                .orElse(null);
    }
}
