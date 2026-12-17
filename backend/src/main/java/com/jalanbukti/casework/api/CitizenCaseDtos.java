package com.jalanbukti.casework.api;

import com.jalanbukti.casework.domain.*;
import com.jalanbukti.evidence.domain.Evidence;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class CitizenCaseDtos {

    private CitizenCaseDtos() {}

    public record CreateCaseRequest(
            @NotNull UUID projectId,
            @NotNull UUID workItemId,
            @NotBlank @Size(max = 200) String title,
            @NotBlank String description,
            @DecimalMin("-90.0") @DecimalMax("90.0") Double latitude,
            @DecimalMin("-180.0") @DecimalMax("180.0") Double longitude,
            @Size(max = 255) String locationText
    ) {}

    public record AdditionalInfoRequest(
            @NotBlank String responseText
    ) {}

    public record CaseSummaryDto(
            UUID id,
            String caseNumber,
            UUID projectId,
            UUID workItemId,
            String title,
            String description,
            CaseStatus status,
            PublicationStatus publicationStatus,
            ClosureOutcome outcome,
            String closureReason,
            Instant createdAt,
            Instant updatedAt,
            Instant closedAt,
            Double latitude,
            Double longitude,
            String locationText,
            boolean forwarded,
            String institutionName
    ) {
        public static CaseSummaryDto from(CaseEntity c) {
            return from(c, null);
        }

        public static CaseSummaryDto from(CaseEntity c, String institutionName) {
            return new CaseSummaryDto(
                    c.getId(),
                    c.getCaseNumber(),
                    c.getProjectId(),
                    c.getWorkItemId(),
                    c.getTitle(),
                    c.getDescription(),
                    c.getStatus(),
                    c.getPublicationStatus(),
                    c.getOutcome(),
                    c.getClosureReason(),
                    c.getCreatedAt(),
                    c.getUpdatedAt(),
                    c.getClosedAt(),
                    c.getLatitude(),
                    c.getLongitude(),
                    c.getLocationText(),
                    c.getInstitutionId() != null,
                    institutionName
            );
        }
    }

    public record InfoRequestDto(
            UUID id,
            String requestText,
            String responseText,
            String status,
            Instant requestedAt,
            Instant respondedAt
    ) {
        public static InfoRequestDto from(InformationRequest ir) {
            return new InfoRequestDto(
                    ir.getId(),
                    ir.getRequestText(),
                    ir.getResponseText(),
                    ir.getStatus(),
                    ir.getRequestedAt(),
                    ir.getRespondedAt()
            );
        }
    }

    public record CitizenCaseDetailResponse(
            CaseSummaryDto caseInfo,
            List<Evidence> evidences,
            List<InfoRequestDto> informationRequests,
            List<CaseEvent> events
    ) {}
}