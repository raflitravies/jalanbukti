package com.jalanbukti.review.api;

import com.jalanbukti.casework.api.CitizenCaseDtos.CaseSummaryDto;
import com.jalanbukti.casework.api.CitizenCaseDtos.InfoRequestDto;
import com.jalanbukti.casework.domain.*;
import com.jalanbukti.evidence.domain.Evidence;
import com.jalanbukti.evidence.domain.EvidenceRepository;
import com.jalanbukti.identity.domain.UserRepository;
import com.jalanbukti.identity.infrastructure.AuthenticatedUser;
import com.jalanbukti.notification.application.NotificationService;
import com.jalanbukti.resolution.domain.InstitutionResponse;
import com.jalanbukti.resolution.domain.InstitutionResponseRepository;
import com.jalanbukti.resolution.domain.Resolution;
import com.jalanbukti.resolution.domain.ResolutionRepository;
import com.jalanbukti.review.api.ReviewerDtos.*;
import com.jalanbukti.review.domain.*;
import com.jalanbukti.shared.exception.BusinessException;
import com.jalanbukti.shared.mail.EmailService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.HtmlUtils;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/review")
public class ReviewerController {

    private static final int MAX_INFO_REQUESTS_PER_CASE = 3;

    private final CaseRepository caseRepository;
    private final NotificationService notificationService;
    private final CaseEventRepository eventRepository;
    private final InformationRequestRepository infoRequestRepository;
    private final EvidenceRepository evidenceRepository;
    private final InstitutionResponseRepository institutionResponseRepository;
    private final ReviewRepository reviewRepository;
    private final ResolutionRepository resolutionRepository;
    private final PublicationDecisionRepository pubDecisionRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    public ReviewerController(
            CaseRepository caseRepository,
            CaseEventRepository eventRepository,
            InformationRequestRepository infoRequestRepository,
            EvidenceRepository evidenceRepository,
            InstitutionResponseRepository institutionResponseRepository,
            ReviewRepository reviewRepository,
            ResolutionRepository resolutionRepository,
            PublicationDecisionRepository pubDecisionRepository,
            NotificationService notificationService,
            UserRepository userRepository,
            EmailService emailService) {
        this.notificationService = notificationService;
        this.caseRepository = caseRepository;
        this.eventRepository = eventRepository;
        this.infoRequestRepository = infoRequestRepository;
        this.evidenceRepository = evidenceRepository;
        this.institutionResponseRepository = institutionResponseRepository;
        this.reviewRepository = reviewRepository;
        this.resolutionRepository = resolutionRepository;
        this.pubDecisionRepository = pubDecisionRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    @GetMapping("/cases")
    public List<CaseSummaryDto> listReviewQueue() {
        return caseRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(CaseSummaryDto::from)
                .toList();
    }

    @GetMapping("/cases/{id}")
    public FullCaseWorkspaceResponse getReviewCaseDetail(@PathVariable UUID id) {
        CaseEntity c = findCase(id);
        var infoReqs = infoRequestRepository.findAllByCaseIdOrderByRequestedAtAsc(id)
                .stream()
                .map(ir -> new InformationRequestView(InfoRequestDto.from(ir)))
                .toList();

        return new FullCaseWorkspaceResponse(
                CaseSummaryDto.from(c),
                evidenceRepository.findAllByCaseIdOrderBySubmittedAtAsc(id),
                infoReqs,
                institutionResponseRepository.findAllByCaseIdOrderBySubmittedAtAsc(id),
                reviewRepository.findAllByCaseIdOrderByCreatedAtAsc(id),
                resolutionRepository.findAllByCaseIdOrderBySubmittedAtAsc(id),
                eventRepository.findAllByCaseIdOrderByCreatedAtAsc(id)
        );
    }

    public record NotifyReporterPayload(
            @NotBlank String subject,
            @NotBlank String body
    ) {}

    @PostMapping("/cases/{id}/notify-reporter")
    public void notifyReporter(
            @AuthenticationPrincipal AuthenticatedUser reviewer,
            @PathVariable UUID id,
            @Valid @RequestBody NotifyReporterPayload req) {

        CaseEntity c = findCase(id);
        var reporter = userRepository.findById(c.getReporterId())
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND, "REPORTER_NOT_FOUND", "Pelapor tidak ditemukan."));

        String textBody = req.body().trim();
        String escapedHtml = HtmlUtils.htmlEscape(textBody)
                .replace("\r\n", "\n")
                .replace("\n", "<br/>");
        String htmlBody = "<div style=\"font-family:sans-serif;line-height:1.6;color:#1e293b;\">"
                + escapedHtml + "</div>";

        try {
            emailService.sendNow(reporter.getEmail(), req.subject().trim(), textBody, htmlBody);
        } catch (Exception e) {
            throw new BusinessException(
                    HttpStatus.BAD_GATEWAY,
                    "EMAIL_SEND_FAILED",
                    "Gagal mengirim email melalui Brevo: " + e.getMessage()
            );
        }
    }

    @PostMapping("/cases/{id}/request-information")
    @Transactional
    public CaseSummaryDto requestInformation(
            @AuthenticationPrincipal AuthenticatedUser reviewer,
            @PathVariable UUID id,
            @Valid @RequestBody RequestInfoPayload req) {

        CaseEntity c = findCase(id);
        if (infoRequestRepository.findAllByCaseIdOrderByRequestedAtAsc(id).size() >= MAX_INFO_REQUESTS_PER_CASE) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "INFO_REQUEST_LIMIT_REACHED",
                    "Reviewer sudah mencapai batas maksimal " + MAX_INFO_REQUESTS_PER_CASE
                            + " kali permintaan informasi tambahan untuk kasus ini."
            );
        }

        CaseStatus prev = c.getStatus();
        c.transitionTo(CaseStatus.NEEDS_INFO);
        caseRepository.save(c);

        infoRequestRepository.save(new InformationRequest(c.getId(), reviewer.id(), req.requestText().trim()));

        eventRepository.save(new CaseEvent(
                c.getId(),
                reviewer.id(),
                "INFORMATION_REQUESTED",
                "Reviewer meminta informasi tambahan kepada pelapor.",
                prev,
                CaseStatus.NEEDS_INFO,
                Visibility.PUBLIC
        ));

        notificationService.onCaseEvent("INFORMATION_REQUESTED", c);

        return CaseSummaryDto.from(c);
    }

    @PostMapping("/cases/{id}/forward")
    @Transactional
    public CaseSummaryDto forwardToInstitution(
            @AuthenticationPrincipal AuthenticatedUser reviewer,
            @PathVariable UUID id,
            @Valid @RequestBody ForwardPayload req) {

        CaseEntity c = findCase(id);
        if (c.getStatus() != CaseStatus.SCREENING) {
            throw new BusinessException(HttpStatus.CONFLICT, "INVALID_CASE_TRANSITION", "Kasus hanya dapat diteruskan ke institusi dari status SCREENING.");
        }

        CaseStatus prev = c.getStatus();
        c.transitionTo(CaseStatus.WAITING_INSTITUTION);
        caseRepository.save(c);

        reviewRepository.save(new Review(
                c.getId(),
                reviewer.id(),
                "Penerusan laporan ke institusi penanggung jawab.",
                req.notes().trim(),
                "Menunggu tanggapan institusi"
        ));

        eventRepository.save(new CaseEvent(
                c.getId(),
                reviewer.id(),
                "CASE_FORWARDED",
                "Laporan lolos screening dokumentasi dan diteruskan ke institusi terkait.",
                prev,
                CaseStatus.WAITING_INSTITUTION,
                Visibility.PUBLIC
        ));

        notificationService.onCaseEvent("CASE_FORWARDED", c);

        return CaseSummaryDto.from(c);
    }

    @PostMapping("/cases/{id}/assessment")
    @Transactional
    public Review recordAssessment(
            @AuthenticationPrincipal AuthenticatedUser reviewer,
            @PathVariable UUID id,
            @Valid @RequestBody AssessmentPayload req) {

        CaseEntity c = findCase(id);
        if (c.getStatus() != CaseStatus.IN_REVIEW) {
            throw new BusinessException(HttpStatus.CONFLICT, "INVALID_CASE_TRANSITION", "Penilaian hanya dapat dicatat pada status IN_REVIEW.");
        }

        Review review = new Review(
                c.getId(),
                reviewer.id(),
                req.assessment().trim(),
                req.findings().trim(),
                req.recommendation() != null ? req.recommendation().trim() : null
        );
        reviewRepository.save(review);

        eventRepository.save(new CaseEvent(
                c.getId(),
                reviewer.id(),
                "REVIEW_RECORDED",
                "Reviewer mencatat hasil pemeriksaan dokumentasi.",
                c.getStatus(),
                c.getStatus(),
                Visibility.PRIVATE
        ));

        return review;
    }

    @PostMapping("/cases/{id}/request-correction")
    @Transactional
    public CaseSummaryDto requestCorrection(
            @AuthenticationPrincipal AuthenticatedUser reviewer,
            @PathVariable UUID id,
            @Valid @RequestBody RequestCorrectionPayload req) {

        CaseEntity c = findCase(id);
        if (c.getStatus() != CaseStatus.IN_REVIEW) {
            throw new BusinessException(HttpStatus.CONFLICT, "INVALID_CASE_TRANSITION", "Permintaan tindakan korektif hanya diizinkan dari status IN_REVIEW.");
        }

        CaseStatus prev = c.getStatus();
        c.transitionTo(CaseStatus.CORRECTION);
        caseRepository.save(c);

        reviewRepository.save(new Review(
                c.getId(),
                reviewer.id(),
                "Permintaan tindak lanjut korektif kepada institusi.",
                req.reason().trim(),
                "Menunggu tindakan korektif dan bukti tindak lanjut dari institusi"
        ));

        eventRepository.save(new CaseEvent(
                c.getId(),
                reviewer.id(),
                "CORRECTION_REQUESTED",
                "Reviewer meminta tindakan korektif dan bukti tindak lanjut dari institusi.",
                prev,
                CaseStatus.CORRECTION,
                Visibility.PUBLIC
        ));

        notificationService.onCaseEvent("CORRECTION_REQUESTED", c);

        return CaseSummaryDto.from(c);
    }

    @PostMapping("/cases/{id}/publication-decision")
    @Transactional
    public CaseSummaryDto decideCasePublication(
            @AuthenticationPrincipal AuthenticatedUser reviewer,
            @PathVariable UUID id,
            @Valid @RequestBody PublicationDecisionPayload req) {

        CaseEntity c = findCase(id);
        if (c.getPublicationStatus() == req.decision()) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "PUBLICATION_STATUS_UNCHANGED",
                    "Status publikasi kasus sudah " + req.decision().name() + "."
            );
        }


        c.setPublicationStatus(req.decision());
        caseRepository.save(c);

        pubDecisionRepository.save(new PublicationDecision(
                reviewer.id(),
                "CASE",
                c.getId(),
                req.decision(),
                req.reason().trim()
        ));

        eventRepository.save(new CaseEvent(
                c.getId(),
                reviewer.id(),
                "CASE_PUBLICATION_" + req.decision().name(),
                "Status publikasi kasus ditetapkan menjadi " + req.decision().name() + ".",
                null,
                null,
                Visibility.PRIVATE
        ));

        return CaseSummaryDto.from(c);
    }


    @PostMapping("/evidence/{id}/publication-decision")
    @Transactional
    public Evidence decideEvidencePublication(
            @AuthenticationPrincipal AuthenticatedUser reviewer,
            @PathVariable UUID id,
            @Valid @RequestBody PublicationDecisionPayload req) {

        Evidence ev = evidenceRepository.findById(id)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "EVIDENCE_NOT_FOUND", "Bukti tidak ditemukan."));

        ev.decidePublication(req.decision());
        evidenceRepository.save(ev);

        pubDecisionRepository.save(new PublicationDecision(
                reviewer.id(),
                "EVIDENCE",
                ev.getId(),
                req.decision(),
                req.reason().trim()
        ));

        eventRepository.save(new CaseEvent(
                ev.getCaseId(),
                reviewer.id(),
                "EVIDENCE_PUBLICATION_" + req.decision().name(),
                "Status publikasi bukti (" + ev.getFileName() + ") ditetapkan menjadi " + req.decision().name() + ".",
                null,
                null,
                Visibility.PRIVATE
        ));

        return ev;
    }

    public record PublicationResult(UUID id, PublicationStatus publicationStatus) {}

    @PostMapping("/responses/{id}/publication-decision")
    @Transactional
    public PublicationResult decideResponsePublication(
            @AuthenticationPrincipal AuthenticatedUser reviewer,
            @PathVariable UUID id,
            @Valid @RequestBody PublicationDecisionPayload req) {

        InstitutionResponse r = institutionResponseRepository.findById(id)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND, "RESPONSE_NOT_FOUND", "Tanggapan institusi tidak ditemukan."));

        r.decidePublication(req.decision());
        institutionResponseRepository.save(r);

        pubDecisionRepository.save(new PublicationDecision(
                reviewer.id(), "INSTITUTION_RESPONSE", r.getId(), req.decision(), req.reason().trim()));

        eventRepository.save(new CaseEvent(
                r.getCaseId(),
                reviewer.id(),
                "RESPONSE_PUBLICATION_" + req.decision().name(),
                "Status publikasi tanggapan institusi ditetapkan menjadi " + req.decision().name() + ".",
                null,
                null,
                Visibility.PRIVATE
        ));

        return new PublicationResult(r.getId(), r.getPublicationStatus());
    }

    @PostMapping("/resolutions/{id}/publication-decision")
    @Transactional
    public PublicationResult decideResolutionPublication(
            @AuthenticationPrincipal AuthenticatedUser reviewer,
            @PathVariable UUID id,
            @Valid @RequestBody PublicationDecisionPayload req) {

        Resolution r = resolutionRepository.findById(id)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND, "RESOLUTION_NOT_FOUND", "Tindak lanjut tidak ditemukan."));

        r.decidePublication(req.decision());
        resolutionRepository.save(r);

        pubDecisionRepository.save(new PublicationDecision(
                reviewer.id(), "RESOLUTION", r.getId(), req.decision(), req.reason().trim()));

        eventRepository.save(new CaseEvent(
                r.getCaseId(),
                reviewer.id(),
                "RESOLUTION_PUBLICATION_" + req.decision().name(),
                "Status publikasi tindak lanjut korektif ditetapkan menjadi " + req.decision().name() + ".",
                null,
                null,
                Visibility.PRIVATE
        ));

        return new PublicationResult(r.getId(), r.getPublicationStatus());
    }

    @PostMapping("/cases/{id}/close")
    @Transactional
    public CaseSummaryDto closeCase(
            @AuthenticationPrincipal AuthenticatedUser reviewer,
            @PathVariable UUID id,
            @Valid @RequestBody CloseCasePayload req) {

        CaseEntity c = findCase(id);
        CaseStatus prev = c.getStatus();
        c.closeCase(req.outcome(), req.closureReason().trim());
        caseRepository.save(c);

        eventRepository.save(new CaseEvent(
                c.getId(),
                reviewer.id(),
                "CASE_CLOSED",
                "Kasus ditutup dengan hasil: " + req.outcome().label() + ".",
                prev,
                CaseStatus.CLOSED,
                Visibility.PUBLIC
        ));

        notificationService.onCaseEvent("CASE_CLOSED", c);

        return CaseSummaryDto.from(c);
    }

    private CaseEntity findCase(UUID id) {
        return caseRepository.findById(id)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "CASE_NOT_FOUND", "Kasus tidak ditemukan."));
    }
}
