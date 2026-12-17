package com.jalanbukti.admin.api;

import com.jalanbukti.identity.domain.Role;
import com.jalanbukti.identity.infrastructure.AuthenticatedUser;
import com.jalanbukti.shared.exception.BusinessException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwordEncoder;

    public AdminController(JdbcTemplate jdbc, PasswordEncoder passwordEncoder) {
        this.jdbc = jdbc;
        this.passwordEncoder = passwordEncoder;
    }

    public record AdminUserItem(
            UUID id,
            String name,
            String email,
            String role,
            boolean active,
            Instant createdAt
    ) {}

    public record CreateStaffRequest(
            @NotBlank
            @Size(max = 120)
            @Pattern(
                    regexp = "^[^<>\\x00-\\x1F\\x7F]*$",
                    message = "Nama tidak boleh mengandung karakter <, >, atau karakter kontrol."
            )
            String name,
            @NotBlank @Email @Size(max = 160) String email,
            @NotBlank @Size(min = 8, max = 72) String password,
            @NotNull Role role
    ) {}

    public record AuditLogItem(
            UUID id,
            String caseNumber,
            String actorName,
            String actorRole,
            String eventType,
            String description,
            String previousStatus,
            String newStatus,
            String visibility,
            Instant createdAt
    ) {}

    @GetMapping("/users")
    public List<AdminUserItem> listUsers() {
        return jdbc.query("""
            SELECT id, name, email, role, active, created_at
            FROM users
            ORDER BY role ASC, email ASC
            """,
                (rs, rowNum) -> {
                    Timestamp ts = rs.getTimestamp("created_at");
                    return new AdminUserItem(
                            UUID.fromString(rs.getString("id")),
                            rs.getString("name"),
                            rs.getString("email"),
                            rs.getString("role"),
                            rs.getBoolean("active"),
                            ts != null ? ts.toInstant() : null
                    );
                }
        );
    }

    @PostMapping("/users")
    @Transactional
    public ResponseEntity<AdminUserItem> createStaffUser(
            @AuthenticationPrincipal AuthenticatedUser admin,
            @Valid @RequestBody CreateStaffRequest request) {

        if (request.role() == Role.CITIZEN) {
            throw new BusinessException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "INVALID_STAFF_ROLE",
                    "Admin hanya dapat membuat akun untuk peran Reviewer, Institution, atau Admin."
            );
        }

        String normalizedEmail = request.email().trim().toLowerCase();
        Integer existing = jdbc.queryForObject(
                "SELECT COUNT(*) FROM users WHERE LOWER(email) = ?",
                Integer.class,
                normalizedEmail
        );
        if (existing != null && existing > 0) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "EMAIL_ALREADY_REGISTERED",
                    "Email sudah terdaftar."
            );
        }

        UUID newUserId = UUID.randomUUID();
        String trimmedName = request.name().trim();
        Instant now = Instant.now();

        jdbc.update("""
                INSERT INTO users (id, name, email, password_hash, role, active, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, true, NOW(), NOW())
                """,
                newUserId,
                trimmedName,
                normalizedEmail,
                passwordEncoder.encode(request.password()),
                request.role().name()
        );

        jdbc.update("""
                INSERT INTO audit_logs (id, actor_id, action, target_type, target_id, description)
                VALUES (?, ?, 'USER_CREATED', 'USER', ?, ?)
                """,
                UUID.randomUUID(),
                admin.id(),
                newUserId,
                "Admin membuat akun " + request.role().name() + " baru (" + normalizedEmail + ")."
        );

        //noinspection JvmTaintAnalysis
        return ResponseEntity.status(HttpStatus.CREATED).body(new AdminUserItem(
                newUserId,
                trimmedName,
                normalizedEmail,
                request.role().name(),
                true,
                now
        ));
    }

    @PatchMapping("/users/{id}/toggle-active")
    @Transactional
    public Map<String, Object> toggleUserActive(
            @AuthenticationPrincipal AuthenticatedUser admin,
            @PathVariable UUID id) {

        if (admin.id().equals(id)) {
            throw new BusinessException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "SELF_DEACTIVATION_FORBIDDEN",
                    "Administrator tidak dapat menonaktifkan akunnya sendiri."
            );
        }

        List<String> emails = jdbc.queryForList("SELECT email FROM users WHERE id = ?", String.class, id);
        if (!emails.isEmpty() && emails.getFirst().endsWith("@jalanbukti.demo")) {
            throw new BusinessException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "DEMO_ACCOUNT_PROTECTED",
                    "Akun demo tidak dapat dinonaktifkan."
            );
        }

        List<Boolean> current = jdbc.queryForList("SELECT active FROM users WHERE id = ?", Boolean.class, id);
        if (current.isEmpty()) {
            throw new BusinessException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "Akun tidak ditemukan.");
        }

        boolean nextActive = !current.getFirst();
        jdbc.update("UPDATE users SET active = ?, updated_at = NOW() WHERE id = ?", nextActive, id);

        jdbc.update("""
                INSERT INTO audit_logs (id, actor_id, action, target_type, target_id, description)
                VALUES (?, ?, 'USER_ACTIVE_CHANGED', 'USER', ?, ?)
                """,
                UUID.randomUUID(), admin.id(), id,
                "Admin mengubah status aktif akun menjadi " + nextActive + ".");

        return Map.of("id", id, "active", nextActive);
    }

    @DeleteMapping("/users/{id}")
    @Transactional
    public Map<String, Object> deleteUser(
            @AuthenticationPrincipal AuthenticatedUser admin,
            @PathVariable UUID id) {

        if (admin.id().equals(id)) {
            throw new BusinessException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "SELF_DELETION_FORBIDDEN",
                    "Administrator tidak dapat menghapus akunnya sendiri."
            );
        }

        List<String> emails = jdbc.queryForList("SELECT email FROM users WHERE id = ?", String.class, id);
        if (emails.isEmpty()) {
            throw new BusinessException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "Akun tidak ditemukan.");
        }

        String targetEmail = emails.getFirst();
        if (targetEmail.endsWith("@jalanbukti.demo")) {
            throw new BusinessException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "DEMO_ACCOUNT_PROTECTED",
                    "Akun demo bawaan tidak dapat dihapus."
            );
        }

        try {
            jdbc.update("DELETE FROM users WHERE id = ?", id);
        } catch (DataIntegrityViolationException ex) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "USER_HAS_AUDIT_HISTORY",
                    "Akun memiliki riwayat laporan atau jejak audit permanen sehingga tidak dapat dihapus. Gunakan fitur Freeze untuk membekukan akses."
            );
        }

        jdbc.update("""
                INSERT INTO audit_logs (id, actor_id, action, target_type, target_id, description)
                VALUES (?, ?, 'USER_DELETED', 'USER', ?, ?)
                """,
                UUID.randomUUID(), admin.id(), id,
                "Admin menghapus akun pengguna (" + targetEmail + ").");

        return Map.of("id", id, "deleted", true);
    }

    @GetMapping("/audit-logs")
    public List<AuditLogItem> listAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size) {
        int safeSize = Math.min(Math.max(size, 1), 200);
        int safePage = Math.max(page, 0);
        int offset = safePage * safeSize;
        return jdbc.query("""
            SELECT * FROM (
                SELECT e.id, c.case_number, u.name AS actor_name, u.role AS actor_role,
                       e.event_type, e.description, e.previous_status, e.new_status,
                       e.visibility, e.created_at
                FROM case_events e
                JOIN cases c ON c.id = e.case_id
                JOIN users u ON u.id = e.actor_id
                UNION ALL
                SELECT a.id, CAST(NULL AS VARCHAR), u.name, u.role,
                       a.action, a.description, CAST(NULL AS VARCHAR), CAST(NULL AS VARCHAR),
                       'PRIVATE', a.created_at
                FROM audit_logs a
                JOIN users u ON u.id = a.actor_id
            ) x
            ORDER BY created_at DESC
            LIMIT ? OFFSET ?
            """,
                (rs, rowNum) -> {
                    Timestamp ts = rs.getTimestamp("created_at");
                    return new AuditLogItem(
                            UUID.fromString(rs.getString("id")),
                            rs.getString("case_number"),
                            rs.getString("actor_name"),
                            rs.getString("actor_role"),
                            rs.getString("event_type"),
                            rs.getString("description"),
                            rs.getString("previous_status"),
                            rs.getString("new_status"),
                            rs.getString("visibility"),
                            ts != null ? ts.toInstant() : null
                    );
                },
                safeSize, offset
        );
    }
}