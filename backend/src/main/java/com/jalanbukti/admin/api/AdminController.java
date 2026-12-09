package com.jalanbukti.admin.api;

import com.jalanbukti.casework.domain.CaseEvent;
import com.jalanbukti.casework.domain.CaseEventRepository;
import com.jalanbukti.casework.domain.Visibility;
import com.jalanbukti.identity.domain.Role;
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
    private final CaseEventRepository eventRepository;

    public AdminController(JdbcTemplate jdbc, CaseEventRepository eventRepository) {
        this.jdbc = jdbc;
        this.eventRepository = eventRepository;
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

        List<Boolean> current = jdbc.queryForList("SELECT active FROM users WHERE id = ?", Boolean.class, id);
        if (current.isEmpty()) {
            throw new BusinessException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "Akun tidak ditemukan.");
        }

        boolean nextActive = !current.getFirst();
        jdbc.update("UPDATE users SET active = ?, updated_at = NOW() WHERE id = ?", nextActive, id);

        List<UUID> anyCaseId = jdbc.queryForList("SELECT id FROM cases LIMIT 1", UUID.class);
        if (!anyCaseId.isEmpty()) {
            eventRepository.save(new CaseEvent(
                    anyCaseId.getFirst(),
                    admin.id(),
                    "ADMIN_USER_STATUS_CHANGED",
                    "Admin mengubah status aktif user " + id + " menjadi " + nextActive + ".",
                    null,
                    null,
                    Visibility.PRIVATE
            ));
        }

        return Map.of("id", id, "active", nextActive);
    }

    @GetMapping("/audit-logs")
    public List<AuditLogItem> listAuditLogs() {
        return jdbc.query("""
            SELECT e.id, c.case_number, u.name AS actor_name, u.role AS actor_role,
                   e.event_type, e.description, e.previous_status, e.new_status,
                   e.visibility, e.created_at
            FROM case_events e
            JOIN cases c ON c.id = e.case_id
            JOIN users u ON u.id = e.actor_id
            ORDER BY e.created_at DESC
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