package com.jalanbukti.casework.api;

import com.jalanbukti.casework.api.CitizenCaseDtos.*;
import com.jalanbukti.casework.domain.*;
import com.jalanbukti.evidence.domain.Evidence;
import com.jalanbukti.evidence.domain.EvidenceRepository;
import com.jalanbukti.identity.domain.Role;
import com.jalanbukti.identity.domain.User;
import com.jalanbukti.identity.domain.UserRepository;
import com.jalanbukti.identity.infrastructure.AuthenticatedUser;
import com.jalanbukti.notification.application.NotificationService;
import com.jalanbukti.project.domain.ProjectRepository;
import com.jalanbukti.project.domain.WorkItem;
import com.jalanbukti.project.domain.WorkItemRepository;
import com.jalanbukti.shared.exception.BusinessException;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/cases")
public class CitizenCaseController {

    private final CaseRepository caseRepository;
    private final CaseEventRepository eventRepository;
    private final InformationRequestRepository infoRequestRepository;
    private final EvidenceRepository evidenceRepository;
    private final ProjectRepository projectRepository;
    private final WorkItemRepository workItemRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public CitizenCaseController(
            CaseRepository caseRepository,
            CaseEventRepository eventRepository,
            InformationRequestRepository infoRequestRepository,
            EvidenceRepository evidenceRepository,
            ProjectRepository projectRepository,
            WorkItemRepository workItemRepository,
            UserRepository userRepository,
            NotificationService notificationService) {
        this.caseRepository = caseRepository;
        this.eventRepository = eventRepository;
        this.infoRequestRepository = infoRequestRepository;
        this.evidenceRepository = evidenceRepository;
        this.projectRepository = projectRepository;
        this.workItemRepository = workItemRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @PostMapping
    @PreAuthorize("hasRole('CITIZEN')")
    @Transactional
    public CaseSummaryDto submitCase(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @Valid @RequestBody CreateCaseRequest req) {

        projectRepository.findByIdAndPublicationStatus(req.projectId(), "APPROVED")
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND, "PROJECT_NOT_FOUND", "Proyek tidak ditemukan."
                ));

        WorkItem workItem = workItemRepository.findById(req.workItemId())
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND, "WORK_ITEM_NOT_FOUND", "Item pekerjaan tidak ditemukan."
                ));

        if (!workItem.getProjectId().equals(req.projectId())) {
            throw new BusinessException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "WORK_ITEM_PROJECT_MISMATCH",
                    "Item pekerjaan tidak termasuk dalam proyek yang dipilih."
            );
        }

        UUID institutionId = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.INSTITUTION && u.isActive())
                .map(User::getId)
                .findFirst()
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "NO_INSTITUTION_CONFIGURED",
                        "Akun institusi belum tersedia."
                ));

        Double latitude = req.latitude();
        Double longitude = req.longitude();
        if ((latitude == null) != (longitude == null)) {
            throw new BusinessException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "INVALID_LOCATION",
                    "Koordinat lokasi harus berisi lintang dan bujur sekaligus."
            );
        }
        String locationText = req.locationText() == null ? null : req.locationText().trim();
        if (locationText != null && locationText.isEmpty()) {
            locationText = null;
        }

        long nextSeq = caseRepository.count() + 1;
        String caseNumber = String.format("JB-%03d", nextSeq);

        CaseEntity entity = new CaseEntity(
                UUID.randomUUID(),
                caseNumber,
                req.projectId(),
                req.workItemId(),
                principal.id(),
                institutionId,
                req.title().trim(),
                req.description().trim()
        );

        entity.setLocation(latitude, longitude, locationText);
        caseRepository.save(entity);

        eventRepository.save(new CaseEvent(
                entity.getId(),
                principal.id(),
                "CASE_SUBMITTED",
                "Laporan warga dikirimkan untuk item pekerjaan " + workItem.getCode() + ".",
                null,
                CaseStatus.SCREENING,
                Visibility.PUBLIC
        ));

        notificationService.onCaseEvent("CASE_SUBMITTED", entity);

        return CaseSummaryDto.from(entity);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CITIZEN')")
    public List<CaseSummaryDto> listMyCases(@AuthenticationPrincipal AuthenticatedUser principal) {
        return caseRepository.findAllByReporterIdOrderByCreatedAtDesc(principal.id())
                .stream()
                .map(c -> CaseSummaryDto.from(c, institutionNameOf(c)))
                .toList();
    }

    private String institutionNameOf(CaseEntity c) {
        if (c.getInstitutionId() == null) {
            return null;
        }
        return userRepository.findById(c.getInstitutionId()).map(u -> u.getName()).orElse(null);
    }

    @GetMapping("/{id}")
    public CitizenCaseDetailResponse getAuthorizedCase(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @PathVariable UUID id) {

        CaseEntity c = caseRepository.findById(id)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND, "CASE_NOT_FOUND", "Kasus tidak ditemukan."
                ));

        boolean isOwner = c.getReporterId().equals(principal.id());
        boolean isPrivileged = principal.role() == Role.REVIEWER || principal.role() == Role.ADMIN;
        boolean isAssignedInst = principal.role() == Role.INSTITUTION
                && c.getInstitutionId().equals(principal.id())
                && c.getStatus().isVisibleToInstitution();

        if (!isOwner && !isPrivileged && !isAssignedInst) {
            throw new BusinessException(
                    HttpStatus.FORBIDDEN, "ACCESS_DENIED", "Anda tidak berhak mengakses detail kasus ini."
            );
        }

        List<Evidence> evidences = evidenceRepository.findAllByCaseIdOrderBySubmittedAtAsc(id);

        List<InfoRequestDto> infoReqs = infoRequestRepository.findAllByCaseIdOrderByRequestedAtAsc(id)
                .stream()
                .map(InfoRequestDto::from)
                .toList();

        List<CaseEvent> events = eventRepository.findAllByCaseIdOrderByCreatedAtAsc(id);

        return new CitizenCaseDetailResponse(
                CaseSummaryDto.from(c, institutionNameOf(c)), evidences, infoReqs, events
        );
    }

    @GetMapping("/{id}/information-requests")
    public List<InfoRequestDto> getInformationRequests(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @PathVariable UUID id) {

        CaseEntity c = caseRepository.findById(id)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND, "CASE_NOT_FOUND", "Kasus tidak ditemukan."
                ));

        if (!c.getReporterId().equals(principal.id()) && principal.role() != Role.REVIEWER) {
            throw new BusinessException(
                    HttpStatus.FORBIDDEN, "ACCESS_DENIED", "Akses ditolak."
            );
        }

        return infoRequestRepository.findAllByCaseIdOrderByRequestedAtAsc(id)
                .stream()
                .map(InfoRequestDto::from)
                .toList();
    }

    @PostMapping("/{id}/additional-information")
    @PreAuthorize("hasRole('CITIZEN')")
    @Transactional
    public CaseSummaryDto submitAdditionalInfo(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @PathVariable UUID id,
            @Valid @RequestBody AdditionalInfoRequest req) {

        CaseEntity c = caseRepository.findById(id)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND, "CASE_NOT_FOUND", "Kasus tidak ditemukan."
                ));

        if (!c.getReporterId().equals(principal.id())) {
            throw new BusinessException(
                    HttpStatus.FORBIDDEN, "ACCESS_DENIED", "Hanya pelapor kasus yang dapat menjawab permintaan informasi."
            );
        }

        if (c.getStatus() != CaseStatus.NEEDS_INFO) {
            throw new BusinessException(
                    HttpStatus.CONFLICT, "INVALID_CASE_TRANSITION", "Kasus tidak sedang dalam status NEEDS_INFO."
            );
        }

        InformationRequest pendingReq = infoRequestRepository
                .findFirstByCaseIdAndStatusOrderByRequestedAtDesc(id, "PENDING")
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.UNPROCESSABLE_ENTITY, "NO_PENDING_INFO_REQUEST", "Tidak ada permintaan informasi yang menunggu jawaban."
                ));

        pendingReq.answer(req.responseText().trim());
        infoRequestRepository.save(pendingReq);

        CaseStatus prev = c.getStatus();
        c.transitionTo(CaseStatus.SCREENING);
        caseRepository.save(c);

        eventRepository.save(new CaseEvent(
                c.getId(),
                principal.id(),
                "ADDITIONAL_INFO_SUBMITTED",
                "Pelapor mengirimkan informasi tambahan yang diminta reviewer.",
                prev,
                CaseStatus.SCREENING,
                Visibility.PRIVATE
        ));

        notificationService.onCaseEvent("ADDITIONAL_INFO_SUBMITTED", c);

        return CaseSummaryDto.from(c);
    }
}