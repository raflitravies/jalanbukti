package com.jalanbukti.disclosure.api;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class PublicDisclosureDtos {

    private PublicDisclosureDtos() {}

    public record PublicCaseSummary(
            UUID id,
            String caseNumber,
            UUID projectId,
            UUID workItemId,
            String workItemCode,
            String workItemName,
            String title,
            String description,
            String status,
            String outcome,
            Instant createdAt,
            Instant closedAt,
            String dataLabel,
            Double latitude,
            Double longitude,
            String locationText
    ) {}

    public record PublicTimelineEvent(
            UUID id,
            String eventType,
            String description,
            String previousStatus,
            String newStatus,
            String actorRole,
            Instant createdAt
    ) {}

    public record PublicEvidenceItem(
            UUID id,
            String fileName,
            String fileType,
            long fileSize,
            String checksum,
            String evidenceSource,
            String description,
            Instant submittedAt
    ) {}

    public record PublicInstitutionResponseItem(
            UUID id,
            String responseText,
            Instant submittedAt,
            String dataLabel
    ) {}

    public record PublicResolutionItem(
            UUID id,
            String description,
            UUID followUpEvidenceId,
            Instant submittedAt,
            Instant reviewedAt,
            String dataLabel
    ) {}

    public record PublicCaseDetailResponse(
            PublicCaseSummary caseInfo,
            String closureReason,
            List<PublicEvidenceItem> evidences,
            List<PublicInstitutionResponseItem> institutionResponses,
            List<PublicResolutionItem> resolutions,
            List<PublicTimelineEvent> timeline
    ) {}
}