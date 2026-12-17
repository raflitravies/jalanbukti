package com.jalanbukti.evidence.application;

import com.jalanbukti.casework.domain.*;
import com.jalanbukti.evidence.domain.Evidence;
import com.jalanbukti.evidence.domain.EvidenceRepository;
import com.jalanbukti.evidence.infrastructure.EvidenceStorageService;
import com.jalanbukti.identity.domain.Role;
import com.jalanbukti.identity.infrastructure.AuthenticatedUser;
import com.jalanbukti.shared.exception.BusinessException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.Set;
import java.util.UUID;

@Service
public class EvidenceService {

    private static final long MAX_BYTES = 5L * 1024 * 1024; // 5 MB
    private static final Set<String> ALLOWED_MIME_TYPES = Set.of(
            "image/jpeg",
            "image/jpg",
            "image/png",
            "application/pdf"
    );

    private final EvidenceRepository evidenceRepository;
    private final CaseRepository caseRepository;
    private final CaseEventRepository eventRepository;
    private final EvidenceStorageService storageService;

    public EvidenceService(
            EvidenceRepository evidenceRepository,
            CaseRepository caseRepository,
            CaseEventRepository eventRepository,
            EvidenceStorageService storageService) {
        this.evidenceRepository = evidenceRepository;
        this.caseRepository = caseRepository;
        this.eventRepository = eventRepository;
        this.storageService = storageService;
    }

    @Transactional
    public Evidence uploadEvidence(
            UUID caseId,
            AuthenticatedUser actor,
            MultipartFile file,
            String description,
            String evidenceSource) {

        CaseEntity c = caseRepository.findById(caseId)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND, "CASE_NOT_FOUND", "Kasus tidak ditemukan."
                ));

        if (file == null || file.isEmpty()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "EMPTY_FILE", "File bukti tidak boleh kosong.");
        }

        if (file.getSize() > MAX_BYTES) {
            throw new BusinessException(HttpStatus.PAYLOAD_TOO_LARGE, "FILE_TOO_LARGE", "Ukuran file melebihi batas 5 MB.");
        }

        String contentType = file.getContentType() != null ? file.getContentType().toLowerCase() : "";
        if (!ALLOWED_MIME_TYPES.contains(contentType)) {
            throw new BusinessException(
                    HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "UNSUPPORTED_MEDIA_TYPE",
                    "Format file harus JPG, PNG, atau PDF."
            );
        }

        try {
            byte[] bytes = file.getBytes();
            if (!hasValidMagicBytes(bytes, contentType)) {
                throw new BusinessException(
                        HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                        "INVALID_FILE_SIGNATURE",
                        "Isi file tidak sesuai dengan format JPG, PNG, atau PDF yang diizinkan."
                );
            }
            String checksum = sha256Hex(bytes);

            String ext = switch (contentType) {
                case "image/png" -> ".png";
                case "application/pdf" -> ".pdf";
                default -> ".jpg";
            };

            UUID evidenceId = UUID.randomUUID();
            String storedFileName = evidenceId + ext;
            String objectPath = "cases/" + caseId + "/" + storedFileName;

            storageService.upload(objectPath, bytes, contentType);

            String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : storedFileName;
            Evidence evidence = new Evidence(
                    evidenceId,
                    caseId,
                    actor.id(),
                    originalName,
                    storedFileName,
                    contentType,
                    bytes.length,
                    storageService.getBucket(),
                    objectPath,
                    checksum,
                    evidenceSource,
                    description
            );

            evidenceRepository.save(evidence);

            eventRepository.save(new CaseEvent(
                    caseId,
                    actor.id(),
                    "EVIDENCE_UPLOADED",
                    "Bukti pendukung diunggah (" + originalName + ", SHA-256: " + checksum.substring(0, 12) + "...).",
                    null,
                    null,
                    Visibility.PRIVATE
            ));

            return evidence;
        } catch (BusinessException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "EVIDENCE_UPLOAD_ERROR", "Gagal memproses file bukti.");
        }
    }

    @Transactional
    public void deleteCitizenEvidence(UUID caseId, UUID evidenceId, AuthenticatedUser actor) {
        CaseEntity c = caseRepository.findById(caseId)
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND, "CASE_NOT_FOUND", "Kasus tidak ditemukan."
                ));

        if (!c.getReporterId().equals(actor.id())) {
            throw new BusinessException(
                    HttpStatus.FORBIDDEN, "ACCESS_DENIED", "Hanya pelapor kasus yang dapat menghapus bukti."
            );
        }

        if (c.getStatus() == CaseStatus.CLOSED) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "CASE_CLOSED",
                    "Kasus sudah ditutup; bukti tidak dapat dihapus lagi."
            );
        }

        Evidence ev = evidenceRepository.findById(evidenceId)
                .filter(e -> e.getCaseId().equals(caseId))
                .orElseThrow(() -> new BusinessException(
                        HttpStatus.NOT_FOUND, "EVIDENCE_NOT_FOUND", "Bukti tidak ditemukan."
                ));

        if (!ev.getSubmittedBy().equals(actor.id())) {
            throw new BusinessException(
                    HttpStatus.FORBIDDEN,
                    "ACCESS_DENIED",
                    "Anda hanya dapat menghapus bukti yang Anda unggah sendiri."
            );
        }

        long citizenEvidenceCount = evidenceRepository.findAllByCaseIdOrderBySubmittedAtAsc(caseId).stream()
                .filter(e -> "CITIZEN_SUBMITTED".equals(e.getEvidenceSource()))
                .count();
        if (citizenEvidenceCount <= 1) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "MINIMUM_EVIDENCE_REQUIRED",
                    "Laporan harus memiliki minimal 1 foto bukti; tidak dapat menghapus bukti terakhir."
            );
        }

        storageService.delete(ev.getStoragePath());
        evidenceRepository.delete(ev);

        eventRepository.save(new CaseEvent(
                caseId,
                actor.id(),
                "EVIDENCE_DELETED",
                "Pelapor menghapus foto bukti (" + ev.getFileName() + ").",
                null,
                null,
                Visibility.PRIVATE
        ));
    }

    public LoadedEvidenceFile loadAuthorizedFile(UUID caseId, UUID evidenceId, AuthenticatedUser principal) {
        CaseEntity c = caseRepository.findById(caseId)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "CASE_NOT_FOUND", "Kasus tidak ditemukan."));

        Evidence ev = evidenceRepository.findById(evidenceId)
                .filter(e -> e.getCaseId().equals(caseId))
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "EVIDENCE_NOT_FOUND", "Bukti tidak ditemukan."));

        boolean isPubliclyAllowed =
                c.getPublicationStatus() == PublicationStatus.APPROVED &&
                        ev.getPublicationStatus() == PublicationStatus.APPROVED &&
                        ev.getVisibility() == Visibility.PUBLIC;

        boolean isAuthorizedActor = false;
        if (principal != null) {
            isAuthorizedActor =
                    principal.role() == Role.REVIEWER ||
                            principal.role() == Role.ADMIN ||
                            c.getReporterId().equals(principal.id()) ||
                            (principal.role() == Role.INSTITUTION
                                    && c.getInstitutionId().equals(principal.id())
                                    && c.getStatus().isVisibleToInstitution());
        }

        if (!isPubliclyAllowed && !isAuthorizedActor) {
            throw new BusinessException(
                    HttpStatus.FORBIDDEN,
                    "PRIVATE_EVIDENCE_FORBIDDEN",
                    "Bukti bersifat privat atau belum disetujui untuk publikasi."
            );
        }

        byte[] data = storageService.download(ev.getStoragePath());
        return new LoadedEvidenceFile(ev.getFileName(), ev.getFileType(), data);
    }

    private String sha256Hex(byte[] bytes) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        return HexFormat.of().formatHex(digest.digest(bytes));
    }

    public record LoadedEvidenceFile(String fileName, String contentType, byte[] bytes) {}

    private boolean hasValidMagicBytes(byte[] bytes, String contentType) {
        if (bytes.length < 4) return false;
        return switch (contentType) {
            case "image/jpeg", "image/jpg" ->
                    (bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF;
            case "image/png" ->
                    bytes.length >= 8 &&
                            (bytes[0] & 0xFF) == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47;
            case "application/pdf" ->
                    bytes[0] == 0x25 && bytes[1] == 0x50 && bytes[2] == 0x44 && bytes[3] == 0x46;
            default -> false;
        };
    }

}