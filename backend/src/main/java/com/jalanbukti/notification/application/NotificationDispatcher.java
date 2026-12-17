package com.jalanbukti.notification.application;

import com.jalanbukti.casework.domain.CaseStatus;
import com.jalanbukti.identity.domain.Role;
import com.jalanbukti.identity.domain.User;
import com.jalanbukti.identity.domain.UserRepository;
import com.jalanbukti.notification.application.NotificationService.CaseEventNotification;
import com.jalanbukti.shared.mail.EmailService;
import com.jalanbukti.shared.mail.EmailTemplates;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.util.UUID;

@Component
public class NotificationDispatcher {

    private static final Logger log = LoggerFactory.getLogger(NotificationDispatcher.class);

    private final JdbcTemplate jdbc;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final String frontendOrigin;

    public NotificationDispatcher(
            JdbcTemplate jdbc,
            UserRepository userRepository,
            EmailService emailService,
            @Value("${app.frontend-origin:http://localhost:3000}") String frontendOrigin) {
        this.jdbc = jdbc;
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.frontendOrigin = frontendOrigin;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void handle(CaseEventNotification e) {
        try {
            dispatch(e);
        } catch (Exception ex) {
            log.warn("Gagal membuat notifikasi {} untuk kasus {}: {}", e.eventType(), e.caseNumber(), ex.getMessage());
        }
    }

    private void dispatch(CaseEventNotification e) {
        String label = e.caseNumber() + ": " + e.title();
        String reviewerLink = "/reviewer/cases/" + e.caseId();
        String citizenLink = "/cases/" + e.caseId();
        String institutionLink = "/institution/cases/" + e.caseId();

        switch (e.eventType()) {
            case "CASE_SUBMITTED" -> {
                notifyRole(Role.REVIEWER, e, "Laporan baru masuk",
                        "Laporan " + label + " menunggu screening.", reviewerLink, true);
                notifyUser(e.reporterId(), e, "Laporan Anda telah diterima",
                        "Laporan " + label + " sedang menunggu pemeriksaan reviewer.", citizenLink, true);
            }
            case "ADDITIONAL_INFO_SUBMITTED" -> notifyRole(Role.REVIEWER, e, "Pelapor menjawab permintaan informasi",
                    "Pelapor telah mengirim informasi tambahan untuk laporan " + label + ".", reviewerLink, true);
            case "CASE_SCREENED" -> {
                if (e.status() == CaseStatus.IN_REVIEW) {
                    notifyUser(e.reporterId(), e, "Laporan Anda diperiksa lebih lanjut",
                            "Laporan " + label + " lolos screening dan sedang diperiksa reviewer.", citizenLink, false);
                }
            }
            case "INFORMATION_REQUESTED" -> notifyUser(e.reporterId(), e, "Reviewer membutuhkan informasi tambahan",
                    "Laporan " + label + " butuh jawaban Anda. Buka laporan dan kirim informasi yang diminta agar dapat diproses.",
                    citizenLink, true);
            case "CASE_FORWARDED" -> {
                notifyUser(e.reporterId(), e, "Laporan diteruskan ke dinas terkait",
                        "Laporan " + label + " telah diteruskan ke dinas terkait dan menunggu tanggapan.", citizenLink, true);
                notifyUser(e.institutionId(), e, "Laporan baru diteruskan kepada Anda",
                        "Laporan " + label + " menunggu tanggapan dinas.", institutionLink, true);
            }
            case "INSTITUTION_RESPONDED" -> {
                notifyRole(Role.REVIEWER, e, "Dinas menyampaikan tanggapan",
                        "Dinas menanggapi laporan " + label + ". Silakan tinjau tanggapan tersebut.", reviewerLink, true);
                notifyUser(e.reporterId(), e, "Dinas menanggapi laporan Anda",
                        "Dinas telah menyampaikan tanggapan untuk laporan " + label + ".", citizenLink, false);
            }
            case "CORRECTION_REQUESTED" -> {
                notifyUser(e.institutionId(), e, "Reviewer meminta tindakan korektif",
                        "Laporan " + label + " memerlukan tindakan korektif dan bukti tindak lanjut.", institutionLink, true);
                notifyUser(e.reporterId(), e, "Dinas diminta melakukan perbaikan",
                        "Reviewer meminta dinas memperbaiki laporan " + label + ".", citizenLink, false);
            }
            case "CORRECTIVE_ACTION_SUBMITTED" -> {
                notifyRole(Role.REVIEWER, e, "Dinas melaporkan perbaikan selesai",
                        "Dinas mengonfirmasi perbaikan untuk laporan " + label + ". Silakan tinjau buktinya.", reviewerLink, true);
                notifyUser(e.reporterId(), e, "Dinas melaporkan perbaikan",
                        "Dinas melaporkan perbaikan untuk laporan " + label + ". Menunggu peninjauan reviewer.", citizenLink, false);
            }
            case "CASE_CLOSED" -> {
                notifyUser(e.reporterId(), e, "Laporan Anda telah selesai",
                        "Laporan " + label + " telah ditutup. Lihat hasil dan alasan penutupannya.", citizenLink, true);
                notifyUser(e.institutionId(), e, "Kasus ditutup",
                        "Laporan " + label + " telah ditutup oleh reviewer.", institutionLink, false);
            }
            default -> {
                // peristiwa lain tidak menghasilkan notifikasi
            }
        }
    }

    private void notifyRole(Role role, CaseEventNotification e, String title, String message, String link, boolean email) {
        userRepository.findAll().stream()
                .filter(u -> u.getRole() == role && u.isActive())
                .map(User::getId)
                .forEach(id -> notifyUser(id, e, title, message, link, email));
    }

    private void notifyUser(UUID userId, CaseEventNotification e, String title, String message, String link, boolean email) {
        if (userId == null) {
            return;
        }
        jdbc.update("""
                INSERT INTO notifications (id, user_id, type, title, message, link, case_id)
                VALUES (?, ?, ?, ?, ?, ?, CAST(? AS uuid))
                """,
                UUID.randomUUID(), userId, e.eventType(), title, message, link, e.caseId().toString());

        if (!email) {
            return;
        }
        userRepository.findById(userId).filter(User::isActive).ifPresent(user -> {
            String url = frontendOrigin + link;
            String text = title + "\n\n" + message + "\n\nBuka: " + url;
            String html = EmailTemplates.layout(
                    title, user.getName(), message, "Buka di Pantau Publik", url,
                    "Email ini dikirim otomatis oleh Pantau Publik karena ada pembaruan pada laporan yang terkait dengan Anda.");
            emailService.send(user.getEmail(), "[Pantau Publik] " + title, text, html);
        });
    }
}
