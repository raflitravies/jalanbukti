package com.jalanbukti.disclosure.api;

import com.jalanbukti.casework.domain.CaseStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/public")
public class PublicStatsController {

    public record ProjectStat(
            UUID projectId,
            String projectCode,
            String name,
            String location,
            long totalCases,
            long closedCases
    ) {}

    public record MapPoint(
            UUID id,
            String caseNumber,
            String title,
            String status,
            double latitude,
            double longitude,
            String locationText,
            UUID projectId
    ) {}

    public record PublicStatsResponse(
            long totalCases,
            long screenedCases,
            long closedCases,
            long publishedCases,
            long projectCount,
            Map<String, Long> byStatus,
            List<ProjectStat> projects,
            List<MapPoint> points
    ) {}

    private record StatusCount(String status, long n) {}

    private final JdbcTemplate jdbc;

    public PublicStatsController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/stats")
    public PublicStatsResponse stats() {
        long total = count("SELECT COUNT(*) FROM cases");

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (CaseStatus status : CaseStatus.values()) {
            byStatus.put(status.name(), 0L);
        }
        List<StatusCount> counts = jdbc.query(
                "SELECT status, COUNT(*) AS n FROM cases GROUP BY status",
                (rs, rowNum) -> new StatusCount(rs.getString("status"), rs.getLong("n"))
        );
        for (StatusCount sc : counts) {
            byStatus.put(sc.status(), sc.n());
        }

        long screening = byStatus.getOrDefault(CaseStatus.SCREENING.name(), 0L);
        long needsInfo = byStatus.getOrDefault(CaseStatus.NEEDS_INFO.name(), 0L);
        long closed = byStatus.getOrDefault(CaseStatus.CLOSED.name(), 0L);

        long published = count("""
                SELECT COUNT(*) FROM cases c
                JOIN projects p ON p.id = c.project_id
                WHERE p.publication_status = 'APPROVED' AND c.publication_status = 'APPROVED'
                """);
        long projectCount = count("SELECT COUNT(*) FROM projects WHERE publication_status = 'APPROVED'");

        List<ProjectStat> projects = jdbc.query("""
                SELECT p.id, p.project_code, p.name, p.location,
                       COUNT(c.id) AS total_cases,
                       COUNT(c.id) FILTER (WHERE c.status = 'CLOSED') AS closed_cases
                FROM projects p
                LEFT JOIN cases c ON c.project_id = p.id
                WHERE p.publication_status = 'APPROVED'
                GROUP BY p.id, p.project_code, p.name, p.location, p.created_at
                ORDER BY p.created_at DESC
                """,
                (rs, rowNum) -> new ProjectStat(
                        UUID.fromString(rs.getString("id")),
                        rs.getString("project_code"),
                        rs.getString("name"),
                        rs.getString("location"),
                        rs.getLong("total_cases"),
                        rs.getLong("closed_cases")
                )
        );

        List<MapPoint> points = jdbc.query("""
                SELECT c.id, c.case_number, c.title, c.status, c.latitude, c.longitude,
                       c.location_text, c.project_id
                FROM cases c
                JOIN projects p ON p.id = c.project_id
                WHERE p.publication_status = 'APPROVED'
                  AND c.publication_status = 'APPROVED'
                  AND c.latitude IS NOT NULL
                  AND c.longitude IS NOT NULL
                ORDER BY c.created_at DESC
                """,
                (rs, rowNum) -> new MapPoint(
                        UUID.fromString(rs.getString("id")),
                        rs.getString("case_number"),
                        rs.getString("title"),
                        rs.getString("status"),
                        rs.getDouble("latitude"),
                        rs.getDouble("longitude"),
                        rs.getString("location_text"),
                        UUID.fromString(rs.getString("project_id"))
                )
        );

        return new PublicStatsResponse(
                total,
                total - screening - needsInfo,
                closed,
                published,
                projectCount,
                byStatus,
                projects,
                points
        );
    }

    private long count(String sql) {
        Long value = jdbc.queryForObject(sql, Long.class);
        return value == null ? 0L : value;
    }
}
