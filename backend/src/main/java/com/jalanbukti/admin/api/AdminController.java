package com.jalanbukti.admin.api;

import com.jalanbukti.identity.infrastructure.AuthenticatedUser;
import com.jalanbukti.shared.exception.BusinessException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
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

    public AdminController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record AdminUserItem(
            UUID id,
            String name,
            String email,
            String role,
            boolean active,
            Instant createdAt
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

    @GetMapping("/audit-logs")
    public List<AuditLogItem> listAuditLogs() {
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
            LIMIT 100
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
                }
        );
    }
}