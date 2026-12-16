package com.jalanbukti.notification.api;

import com.jalanbukti.identity.infrastructure.AuthenticatedUser;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {

    public record NotificationDto(
            UUID id,
            String type,
            String title,
            String message,
            String link,
            UUID caseId,
            boolean read,
            Instant createdAt
    ) {}

    public record UnreadCountResponse(long count) {}

    private final JdbcTemplate jdbc;

    public NotificationController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping
    public List<NotificationDto> list(@AuthenticationPrincipal AuthenticatedUser principal) {
        return jdbc.query("""
                SELECT id, type, title, message, link, case_id, read_at, created_at
                FROM notifications
                WHERE user_id = ?
                ORDER BY created_at DESC
                LIMIT 50
                """,
                (rs, rowNum) -> new NotificationDto(
                        UUID.fromString(rs.getString("id")),
                        rs.getString("type"),
                        rs.getString("title"),
                        rs.getString("message"),
                        rs.getString("link"),
                        rs.getString("case_id") != null ? UUID.fromString(rs.getString("case_id")) : null,
                        rs.getTimestamp("read_at") != null,
                        toInstant(rs.getTimestamp("created_at"))
                ),
                principal.id()
        );
    }

    @GetMapping("/unread-count")
    public UnreadCountResponse unreadCount(@AuthenticationPrincipal AuthenticatedUser principal) {
        Long count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM notifications WHERE user_id = ? AND read_at IS NULL",
                Long.class,
                principal.id()
        );
        return new UnreadCountResponse(count == null ? 0L : count);
    }

    @PostMapping("/{id}/read")
    public ResponseEntity<Void> markRead(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @PathVariable UUID id) {
        jdbc.update(
                "UPDATE notifications SET read_at = NOW() WHERE id = ? AND user_id = ? AND read_at IS NULL",
                id, principal.id());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/read-all")
    public ResponseEntity<Void> markAllRead(@AuthenticationPrincipal AuthenticatedUser principal) {
        jdbc.update(
                "UPDATE notifications SET read_at = NOW() WHERE user_id = ? AND read_at IS NULL",
                principal.id());
        return ResponseEntity.noContent().build();
    }

    private static Instant toInstant(Timestamp ts) {
        return ts != null ? ts.toInstant() : null;
    }
}
