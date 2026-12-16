package com.jalanbukti.review.api;

import com.jalanbukti.casework.domain.CaseEntity;
import com.jalanbukti.casework.domain.CaseRepository;
import com.jalanbukti.identity.domain.User;
import com.jalanbukti.identity.domain.UserRepository;
import com.jalanbukti.shared.exception.BusinessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * Kontak pelapor, khusus reviewer (dilindungi oleh aturan /api/v1/review/** di SecurityConfig).
 * Dipakai reviewer untuk mengabari pelapor lewat email tentang perkembangan laporannya.
 */
@RestController
@RequestMapping(value = "/api/v1/review", produces = MediaType.APPLICATION_JSON_VALUE)
public class ReporterContactController {

    public record ReporterContact(String name, String email) {}

    private final CaseRepository caseRepository;
    private final UserRepository userRepository;

    public ReporterContactController(CaseRepository caseRepository, UserRepository userRepository) {
        this.caseRepository = caseRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/cases/{id}/reporter-contact")
    public ReporterContact reporterContact(@PathVariable UUID id) {
        CaseEntity c = caseRepository.findById(id).orElseThrow(() -> new BusinessException(
                HttpStatus.NOT_FOUND, "CASE_NOT_FOUND", "Kasus tidak ditemukan."));
        User reporter = userRepository.findById(c.getReporterId()).orElseThrow(() -> new BusinessException(
                HttpStatus.NOT_FOUND, "REPORTER_NOT_FOUND", "Akun pelapor tidak ditemukan."));
        return new ReporterContact(reporter.getName(), reporter.getEmail());
    }
}
