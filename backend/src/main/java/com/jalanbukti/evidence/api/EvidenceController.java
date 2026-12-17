package com.jalanbukti.evidence.api;

import com.jalanbukti.casework.domain.CaseEntity;
import com.jalanbukti.casework.domain.CaseRepository;
import com.jalanbukti.casework.domain.CaseStatus;
import com.jalanbukti.evidence.application.EvidenceService;
import com.jalanbukti.evidence.domain.Evidence;
import com.jalanbukti.identity.infrastructure.AuthenticatedUser;
import com.jalanbukti.shared.exception.BusinessException;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/cases/{caseId}/evidence")
public class EvidenceController {

    private final EvidenceService evidenceService;
    private final CaseRepository caseRepository;

    public EvidenceController(EvidenceService evidenceService, CaseRepository caseRepository) {
        this.evidenceService = evidenceService;
        this.caseRepository = caseRepository;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('CITIZEN')")
    public Evidence uploadCitizenEvidence(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @PathVariable UUID caseId,
            @RequestPart("file") MultipartFile file,
            @RequestPart(value = "description", required = false) String description) {

        CaseEntity c = caseRepository.findById(caseId)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "CASE_NOT_FOUND", "Kasus tidak ditemukan."));

        if (!c.getReporterId().equals(principal.id())) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "ACCESS_DENIED", "Hanya pelapor kasus yang dapat mengunggah bukti.");
        }

        if (c.getStatus() == CaseStatus.CLOSED) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "CASE_CLOSED",
                    "Kasus sudah ditutup; bukti baru tidak dapat diunggah."
            );
        }

        return evidenceService.uploadEvidence(caseId, principal, file, description, "CITIZEN_SUBMITTED");
    }

    @DeleteMapping("/{evidenceId}")
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<Void> deleteCitizenEvidence(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @PathVariable UUID caseId,
            @PathVariable UUID evidenceId) {

        evidenceService.deleteCitizenEvidence(caseId, evidenceId, principal);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{evidenceId}/file")
    public ResponseEntity<byte[]> downloadEvidenceFile(
            @AuthenticationPrincipal AuthenticatedUser principal,
            @PathVariable UUID caseId,
            @PathVariable UUID evidenceId) {

        var loaded = evidenceService.loadAuthorizedFile(caseId, evidenceId, principal);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(loaded.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.inline()
                                .filename(loaded.fileName(), StandardCharsets.UTF_8)
                                .build()
                                .toString())
                .body(loaded.bytes());
    }
}