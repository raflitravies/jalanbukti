package com.jalanbukti.review.api;

import com.jalanbukti.casework.api.CitizenCaseDtos.CaseSummaryDto;
import com.jalanbukti.casework.api.CitizenCaseDtos.InfoRequestDto;
import com.jalanbukti.casework.domain.CaseEvent;
import com.jalanbukti.casework.domain.ClosureOutcome;
import com.jalanbukti.casework.domain.PublicationStatus;
import com.jalanbukti.evidence.domain.Evidence;
import com.jalanbukti.resolution.domain.InstitutionResponse;
import com.jalanbukti.resolution.domain.Resolution;
import com.jalanbukti.review.domain.Review;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public final class ReviewerDtos {

    private ReviewerDtos() {}

    public record ScreenRequest(
            @NotBlank String notes,
            boolean moveToReview
    ) {}

    public record RequestInfoPayload(
            @NotBlank String requestText
    ) {}

    public record ForwardPayload(
            @NotBlank String notes
    ) {}

    public record AssessmentPayload(
            @NotBlank String assessment,
            @NotBlank String findings,
            String recommendation
    ) {}

    public record RequestCorrectionPayload(
            @NotBlank String reason
    ) {}

    public record PublicationDecisionPayload(
            @NotNull PublicationStatus decision,
            @NotBlank String reason
    ) {}

    public record CloseCasePayload(
            @NotNull ClosureOutcome outcome,
            @NotBlank String closureReason
    ) {}

    public record FullCaseWorkspaceResponse(
            CaseSummaryDto caseInfo,
            String reporterEmail,
            List<Evidence> evidences,
            List<InformationRequestView> informationRequests,
            List<InstitutionResponse> institutionResponses,
            List<Review> reviews,
            List<Resolution> resolutions,
            List<CaseEvent> events
    ) {}

    public record InformationRequestView(
            InfoRequestDto request
    ) {}
}