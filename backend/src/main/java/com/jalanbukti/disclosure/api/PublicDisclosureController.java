package com.jalanbukti.disclosure.api;

import com.jalanbukti.disclosure.api.PublicDisclosureDtos.*;
import com.jalanbukti.shared.exception.BusinessException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class PublicDisclosureController {

    private final JdbcTemplate jdbc;

    public PublicDisclosureController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/projects/{projectId}/cases")
    public List<PublicCaseSummary> listPublishedCasesByProject(@PathVariable UUID projectId) {
        return jdbc.query("""
            SELECT c.id, c.case_number, c.project_id, c.work_item_id,
                   w.code AS work_item_code, w.name AS work_item_name,
                   c.title, c.description, c.latitude, c.longitude,
                   c.status, c.outcome, c.created_at, c.closed_at
            FROM cases c
            JOIN projects p ON p.id = c.project_id
            JOIN work_items w ON w.id = c.work_item_id
            WHERE c.project_id = ?
              AND p.publication_status = 'APPROVED'
              AND c.publication_status = 'APPROVED'
            ORDER BY c.case_number ASC
            """,
                (rs, rowNum) -> new PublicCaseSummary(
                        UUID.fromString(rs.getString("id")),
                        rs.getString("case_number"),
                        UUID.fromString(rs.getString("project_id")),
                        UUID.fromString(rs.getString("work_item_id")),
                        rs.getString("work_item_code"),
                        rs.getString("work_item_name"),
                        rs.getString("title"),
                        rs.getString("description"),
                        rs.getObject("latitude", Double.class),
                        rs.getObject("longitude", Double.class),
                        rs.getString("status"),
                        rs.getString("outcome"),
                        toInstant(rs.getTimestamp("created_at")),
                        toInstant(rs.getTimestamp("closed_at")),
                        "SIMULATED CASE DATA"
                ),
                projectId
        );
    }

    @GetMapping("/public/cases/{id}")
    public PublicCaseDetailResponse getPublicCaseDetail(@PathVariable UUID id) {
        List<PublicCaseSummary> rows = jdbc.query("""
            SELECT c.id, c.case_number, c.project_id, c.work_item_id,
                   w.code AS work_item_code, w.name AS work_item_name,
                   c.title, c.description, c.latitude, c.longitude,
                   c.status, c.outcome, c.created_at, c.closed_at
            FROM cases c
            JOIN projects p ON p.id = c.project_id
            JOIN work_items w ON w.id = c.work_item_id
            WHERE c.id = ?
              AND p.publication_status = 'APPROVED'
              AND c.publication_status = 'APPROVED'
            """,
                (rs, rowNum) -> new PublicCaseSummary(
                        UUID.fromString(rs.getString("id")),
                        rs.getString("case_number"),
                        UUID.fromString(rs.getString("project_id")),
                        UUID.fromString(rs.getString("work_item_id")),
                        rs.getString("work_item_code"),
                        rs.getString("work_item_name"),
                        rs.getString("title"),
                        rs.getString("description"),
                        rs.getObject("latitude", Double.class),
                        rs.getObject("longitude", Double.class),
                        rs.getString("status"),
                        rs.getString("outcome"),
                        toInstant(rs.getTimestamp("created_at")),
                        toInstant(rs.getTimestamp("closed_at")),
                        "SIMULATED CASE DATA"
                ),
                id
        );

        if (rows.isEmpty()) {
            throw new BusinessException(
                    HttpStatus.NOT_FOUND,
                    "PUBLIC_CASE_NOT_FOUND",
                    "Kasus tidak ditemukan atau belum disetujui untuk publikasi."
            );
        }

        PublicCaseSummary caseInfo = rows.getFirst();

        String closureReason = jdbc.queryForObject(
                "SELECT closure_reason FROM cases WHERE id = ?",
                String.class,
                id
        );

        List<PublicEvidenceItem> evidences = jdbc.query("""
            SELECT id, file_name, file_type, file_size, checksum, evidence_source, description, submitted_at
            FROM evidences
            WHERE case_id = ?
              AND visibility = 'PUBLIC'
              AND publication_status = 'APPROVED'
            ORDER BY submitted_at ASC
            """,
                (rs, rowNum) -> new PublicEvidenceItem(
                        UUID.fromString(rs.getString("id")),
                        rs.getString("file_name"),
                        rs.getString("file_type"),
                        rs.getLong("file_size"),
                        rs.getString("checksum"),
                        rs.getString("evidence_source"),
                        rs.getString("description"),
                        toInstant(rs.getTimestamp("submitted_at"))
                ),
                id
        );

        List<PublicInstitutionResponseItem> responses = jdbc.query("""
            SELECT id, response_text, submitted_at
            FROM institution_responses
            WHERE case_id = ?
              AND visibility = 'PUBLIC'
              AND publication_status = 'APPROVED'
            ORDER BY submitted_at ASC
            """,
                (rs, rowNum) -> new PublicInstitutionResponseItem(
                        UUID.fromString(rs.getString("id")),
                        rs.getString("response_text"),
                        toInstant(rs.getTimestamp("submitted_at")),
                        "SIMULATED INSTITUTION RESPONSE"
                ),
                id
        );

        List<PublicResolutionItem> resolutions = jdbc.query("""
    SELECT r.id, r.description, r.submitted_at, r.reviewed_at,
           CASE WHEN e.visibility = 'PUBLIC' AND e.publication_status = 'APPROVED'
                THEN r.follow_up_evidence_id END AS follow_up_evidence_id
    FROM resolutions r
    LEFT JOIN evidences e ON e.id = r.follow_up_evidence_id
    WHERE r.case_id = ?
      AND r.visibility = 'PUBLIC'
      AND r.publication_status = 'APPROVED'
    ORDER BY r.submitted_at ASC
    """,
                (rs, rowNum) -> {
                    String evId = rs.getString("follow_up_evidence_id");
                    return new PublicResolutionItem(
                            UUID.fromString(rs.getString("id")),
                            rs.getString("description"),
                            evId != null ? UUID.fromString(evId) : null,
                            toInstant(rs.getTimestamp("submitted_at")),
                            toInstant(rs.getTimestamp("reviewed_at")),
                            "SIMULATED RESOLUTION"
                    );
                },
                id
        );

        List<PublicTimelineEvent> timeline = getPublicCaseTimeline(id);

        return new PublicCaseDetailResponse(
                caseInfo,
                closureReason,
                evidences,
                responses,
                resolutions,
                timeline
        );
    }

    @GetMapping("/public/cases/{id}/timeline")
    public List<PublicTimelineEvent> getPublicCaseTimeline(@PathVariable UUID id) {
        Integer allowed = jdbc.queryForObject("""
            SELECT COUNT(*) FROM cases c
            JOIN projects p ON p.id = c.project_id
            WHERE c.id = ?
              AND p.publication_status = 'APPROVED'
              AND c.publication_status = 'APPROVED'
            """,
                Integer.class,
                id
        );

        if (allowed == null || allowed == 0) {
            throw new BusinessException(
                    HttpStatus.NOT_FOUND,
                    "PUBLIC_CASE_NOT_FOUND",
                    "Timeline kasus tidak tersedia untuk publik."
            );
        }

        return jdbc.query("""
            SELECT e.id, e.event_type, e.description, e.previous_status, e.new_status,
                   u.role AS actor_role, e.created_at
            FROM case_events e
            JOIN users u ON u.id = e.actor_id
            WHERE e.case_id = ?
              AND e.visibility = 'PUBLIC'
            ORDER BY e.created_at ASC
            """,
                (rs, rowNum) -> new PublicTimelineEvent(
                        UUID.fromString(rs.getString("id")),
                        rs.getString("event_type"),
                        rs.getString("description"),
                        rs.getString("previous_status"),
                        rs.getString("new_status"),
                        rs.getString("actor_role"),
                        toInstant(rs.getTimestamp("created_at"))
                ),
                id
        );
    }

    private Instant toInstant(Timestamp ts) {
        return ts != null ? ts.toInstant() : null;
    }
}