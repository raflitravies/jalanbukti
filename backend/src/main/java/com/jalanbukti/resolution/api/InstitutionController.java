package com.jalanbukti.resolution.api;

import com.jalanbukti.casework.api.CitizenCaseDtos.CaseSummaryDto;
import com.jalanbukti.casework.api.CitizenCaseDtos.InfoRequestDto;
import com.jalanbukti.casework.domain.*;
import com.jalanbukti.evidence.application.EvidenceService;
import com.jalanbukti.evidence.domain.Evidence;
import com.jalanbukti.evidence.domain.EvidenceRepository;
import com.jalanbukti.identity.infrastructure.AuthenticatedUser;
import com.jalanbukti.notification.application.NotificationService;
import com.jalanbukti.resolution.domain.*;
import com.jalanbukti.review.api.ReviewerDtos.FullCaseWorkspaceResponse;
import com.jalanbukti.review.api.ReviewerDtos.InformationRequestView;
import com.jalanbukti.review.domain.ReviewRepository;
import com.jalanbukti.shared.exception.BusinessException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/institution")
public class InstitutionController {

    private final CaseRepository caseRepository;
    private final NotificationService notificationService;
    private final CaseEventRepository eventRepository;
    private final InformationRequestRepository infoRequestRepository;
    private final EvidenceRepository evidenceRepository;
    private final InstitutionResponseRepository responseRepository;
    private final ReviewRepository reviewRepository;
    private final ResolutionRepository resolutionRepository;
    private final EvidenceService evidenceService;

    public InstitutionController(
            CaseRepository caseRepository,
            CaseEventRepository eventRepository,
            InformationRequestRepository infoRequestRepository,
            EvidenceRepository evidenceRepository,
            InstitutionResponseRepository responseRepository,
            ReviewRepository reviewRepository,
            ResolutionRepository resolutionRepository,
            EvidenceService evidenceService,
            NotificationService notificationService) {
        this.notificationService = notificationService;
        this.caseRepository = caseRepository;
        this.eventRepository = eventRepository;
        this.infoRequestRepository = infoRequestRepository;
        this.evidenceRepository = evidenceRepository;
        this.responseRepository = responseRepository;
        this.reviewRepository = reviewRepository;
        this.resolutionRepository = resolutionRepository;
        this.evidenceService = evidenceService;
    }

    public record InstitutionResponsePayload(@NotBlank String responseText) {}
    public record CorrectiveActionPayload(
            @NotBlank String description,
            UUID followUpEvidenceId,
            @NotNull @DecimalMin(value = "0", inclusive = true) BigDecimal actualCost
    ) {}

    @GetMapping("/cases")
    public List<CaseSummaryDto> listAssignedCases(@AuthenticationPrincipal AuthenticatedUser inst) {
        var visible = Arrays.stream(CaseStatus.values())
                .filter(CaseStatus::isVisibleToInstitution)
                .toList();
        return caseRepository
                .findAllByInstitutionIdAndStatusInOrderByUpdatedAtDesc(inst.id(), visible)
                .stream()
                .map(CaseSummaryDto::from)
                .toList();
    }

    @GetMapping("/cases/{id}")
    public FullCaseWorkspaceResponse getAssignedCaseDetail(
            @AuthenticationPrincipal AuthenticatedUser inst,
            @PathVariable UUID id) {

        CaseEntity c = findAssignedCase(id, inst.id());
        var infoReqs = infoRequestRepository.findAllByCaseIdOrderByRequestedAtAsc(id)
                .stream()
                .map(ir -> new InformationRequestView(InfoRequestDto.from(ir)))
                .toList();

        return new FullCaseWorkspaceResponse(
                CaseSummaryDto.from(c),
                evidenceRepository.findAllByCaseIdOrderBySubmittedAtAsc(id),
                infoReqs,
                responseRepository.findAllByCaseIdOrderBySubmittedAtAsc(id),
                reviewRepository.findAllByCaseIdOrderByCreatedAtAsc(id),
                resolutionRepository.findAllByCaseIdOrderBySubmittedAtAsc(id),
                eventRepository.findAllByCaseIdOrderByCreatedAtAsc(id)
        );
    }

    @PostMapping("/cases/{id}/response")
    @Transactional
    public CaseSummaryDto submitResponse(
            @AuthenticationPrincipal AuthenticatedUser inst,
            @PathVariable UUID id,
            @Valid @RequestBody InstitutionResponsePayload req) {

        CaseEntity c = findAssignedCase(id, inst.id());
        if (c.getStatus() != CaseStatus.WAITING_INSTITUTION) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "INVALID_CASE_TRANSITION",
                    "Tanggapan awal institusi hanya dapat dikirim saat kasus berstatus WAITING_INSTITUTION."
            );
        }

        CaseStatus prev = c.getStatus();
        c.transitionTo(CaseStatus.IN_REVIEW);
        caseRepository.save(c);

        responseRepository.save(new InstitutionResponse(c.getId(), inst.id(), req.responseText().trim()));

        eventRepository.save(new CaseEvent(
                c.getId(),
                inst.id(),
                "INSTITUTION_RESPONDED",
                "Institusi menyampaikan tanggapan awal / jadwal tindak lanjut.",
                prev,
                CaseStatus.IN_REVIEW,
                Visibility.PUBLIC
        ));

        notificationService.onCaseEvent("INSTITUTION_RESPONDED", c);

        return CaseSummaryDto.from(c);
    }

    @PostMapping(value = "/cases/{id}/resolution-evidence", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional
    public Evidence uploadFollowUpEvidence(
            @AuthenticationPrincipal AuthenticatedUser inst,
            @PathVariable UUID id,
            @RequestPart("file") MultipartFile file,
            @RequestPart(value = "description", required = false) String description) {

        CaseEntity c = findAssignedCase(id, inst.id());
        if (c.getStatus() != CaseStatus.CORRECTION
                && c.getStatus() != CaseStatus.WAITING_INSTITUTION
                && c.getStatus() != CaseStatus.IN_REVIEW) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "INVALID_CASE_TRANSITION",
                    "Unggah dokumen/bukti institusi tidak diizinkan pada status kasus saat ini."
            );
        }

        return evidenceService.uploadEvidence(id, inst, file, description, "INSTITUTION_SUBMITTED");
    }

    @PostMapping("/cases/{id}/resolution")
    @Transactional
    public CaseSummaryDto submitCorrectiveAction(
            @AuthenticationPrincipal AuthenticatedUser inst,
            @PathVariable UUID id,
            @Valid @RequestBody CorrectiveActionPayload req) {

        CaseEntity c = findAssignedCase(id, inst.id());
        if (c.getStatus() != CaseStatus.CORRECTION && c.getStatus() != CaseStatus.IN_REVIEW) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "INVALID_CASE_TRANSITION",
                    "Konfirmasi penyelesaian perbaikan hanya boleh dikirim setelah tanggapan awal dikirim."
            );
        }

        if (req.followUpEvidenceId() != null) {
            boolean valid = evidenceRepository.findById(req.followUpEvidenceId())
                    .filter(e -> e.getCaseId().equals(c.getId()))
                    .filter(e -> e.getSubmittedBy().equals(inst.id()))
                    .isPresent();
            if (!valid) {
                throw new BusinessException(
                        HttpStatus.UNPROCESSABLE_ENTITY,
                        "INVALID_FOLLOW_UP_EVIDENCE",
                        "Bukti tindak lanjut harus berasal dari kasus ini dan diunggah oleh institusi Anda."
                );
            }
        }

        CaseStatus prev = c.getStatus();
        if (prev != CaseStatus.IN_REVIEW) {
            c.transitionTo(CaseStatus.IN_REVIEW);
            caseRepository.save(c);
        }

        resolutionRepository.save(new Resolution(
                c.getId(),
                inst.id(),
                req.description().trim(),
                req.followUpEvidenceId(),
                req.actualCost()
        ));

        eventRepository.save(new CaseEvent(
                c.getId(),
                inst.id(),
                "CORRECTIVE_ACTION_SUBMITTED",
                "Institusi mengonfirmasi bahwa perbaikan telah selesai dilaksanakan.",
                prev,
                CaseStatus.IN_REVIEW,
                Visibility.PUBLIC
        ));

        notificationService.onCaseEvent("CORRECTIVE_ACTION_SUBMITTED", c);

        return CaseSummaryDto.from(c);
    }

    private CaseEntity findAssignedCase(UUID caseId, UUID institutionId) {
        CaseEntity c = caseRepository.findById(caseId)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "CASE_NOT_FOUND", "Kasus tidak ditemukan."));

        if (!c.getInstitutionId().equals(institutionId) || !c.getStatus().isVisibleToInstitution()) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "ACCESS_DENIED", "Kasus ini tidak ditugaskan kepada institusi Anda.");
        }
        return c;
    }
}