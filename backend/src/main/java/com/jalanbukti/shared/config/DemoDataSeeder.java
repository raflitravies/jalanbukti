package com.jalanbukti.shared.config;

import com.jalanbukti.evidence.infrastructure.EvidenceStorageService;
import com.jalanbukti.identity.domain.Role;
import com.jalanbukti.identity.domain.User;
import com.jalanbukti.identity.domain.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.sql.Date;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.HexFormat;
import java.util.UUID;

@Component
public class DemoDataSeeder implements CommandLineRunner {

    private static final byte[] DEMO_PDF = (
            "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n"
                    + "2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n"
                    + "3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]>>endobj\n"
                    + "trailer<</Root 1 0 R>>\n%%EOF"
    ).getBytes(StandardCharsets.US_ASCII);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbc;
    private final EvidenceStorageService storage;

    private UUID citizenId;
    private UUID reviewerId;
    private UUID institutionId;

    public DemoDataSeeder(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JdbcTemplate jdbc,
            EvidenceStorageService storage) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbc = jdbc;
        this.storage = storage;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            return;
        }

        String hash = passwordEncoder.encode("Demo1234!");
        citizenId = UUID.fromString("11111111-1111-1111-1111-111111111101");
        reviewerId = UUID.fromString("11111111-1111-1111-1111-111111111102");
        institutionId = UUID.fromString("11111111-1111-1111-1111-111111111103");
        UUID adminId = UUID.fromString("11111111-1111-1111-1111-111111111104");

        userRepository.save(new User(citizenId, "Warga Pelapor (Simulasi)", "citizen@jalanbukti.demo", hash, Role.CITIZEN));
        userRepository.save(new User(reviewerId, "Reviewer Internal JalanBukti (Simulasi)", "reviewer@jalanbukti.demo", hash, Role.REVIEWER));
        userRepository.save(new User(institutionId, "Perwakilan Dinas PU Simulasi Lampung", "institution@jalanbukti.demo", hash, Role.INSTITUTION));
        userRepository.save(new User(adminId, "Administrator Sistem (Simulasi)", "admin@jalanbukti.demo", hash, Role.ADMIN));
        userRepository.flush();

        UUID projectId = UUID.fromString("22222222-2222-2222-2222-222222222201");
        jdbc.update("""
            INSERT INTO projects (
                id, project_code, name, description, location, funding_source,
                budget, contract_value, start_date, end_date,
                publication_status, data_origin, source_reference, verification_note
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'APPROVED', 'SIMULATED_DATA', ?, ?)
            """,
                projectId,
                "JB-SIM-001",
                "Pemeliharaan Jalan — Proyek Demonstrasi JalanBukti",
                "Proyek demonstrasi untuk memperlihatkan hubungan antara item pekerjaan, laporan warga, bukti lapangan, tanggapan institusi, pemeriksaan, dan tindak lanjut.",
                "Ruas Simulasi JB-01, Provinsi Lampung",
                "APBD Provinsi Lampung (Data Simulasi)",
                new BigDecimal("4500000000.00"),
                new BigDecimal("4320000000.00"),
                Date.valueOf(LocalDate.of(2026, 8, 1)),
                Date.valueOf(LocalDate.of(2026, 12, 15)),
                "Konteks publik Provinsi Lampung; nilai dan entitas proyek merupakan simulasi demonstrasi.",
                "SIMULATED PROJECT DATA — Bukan catatan kontrak pemerintah aktual."
        );

        UUID wi1 = UUID.fromString("33333333-3333-3333-3333-333333333301");
        UUID wi2 = UUID.fromString("33333333-3333-3333-3333-333333333302");
        UUID wi3 = UUID.fromString("33333333-3333-3333-3333-333333333303");

        workItem(wi1, projectId, "WI-001", "Perbaikan Permukaan Jalan",
                "Simulasi penanganan kerusakan permukaan jalan aspal.",
                "KM 01+200 s.d. KM 03+500 Ruas Simulasi JB-01",
                "Pelapisan ulang permukaan jalan sepanjang 2,3 km (Simulasi)", 1);
        workItem(wi2, projectId, "WI-002", "Penanganan Kerusakan Lokal",
                "Simulasi penanganan titik kerusakan lokal dan lubang badan jalan.",
                "KM 04+100 s.d. KM 05+000 Ruas Simulasi JB-01",
                "Penambalan struktural pada 18 titik kerusakan lokal (Simulasi)", 2);
        workItem(wi3, projectId, "WI-003", "Perbaikan Drainase Jalan",
                "Simulasi pembersihan dan perbaikan saluran drainase tepi jalan.",
                "KM 02+000 s.d. KM 04+000 Sisi Kiri Ruas Simulasi JB-01",
                "Normalisasi saluran dan perbaikan pasangan batu 600 m (Simulasi)", 3);

        Instant now = Instant.now();

        // ---------- JB-001: CLOSED (alur lengkap) ----------
        UUID c1 = UUID.fromString("44444444-4444-4444-4444-444444444401");
        Instant t = now.minus(Duration.ofDays(9));
        insertCase(c1, "JB-001", projectId, wi1,
                "[SIMULASI] Indikasi pengelupasan lapisan permukaan pada KM 02+100",
                "Laporan simulasi warga mengenai permukaan aspal yang mulai terkelupas setelah hujan pada segmen WI-001.",
                "CLOSED", "APPROVED", "RESOLVED_WITH_EVIDENCE",
                "Berdasarkan dokumentasi tindak lanjut dan foto lapangan yang disampaikan institusi, perbaikan lokal telah dilaksanakan pada segmen terkait.",
                t, t.plus(Duration.ofHours(120)));
        event(c1, citizenId, "CASE_SUBMITTED", "Laporan warga dikirimkan untuk item pekerjaan WI-001 (Simulasi).", null, "SCREENING", "PUBLIC", t);
        evidence(c1, citizenId, "CITIZEN_SUBMITTED", "simulasi-foto-km02-100.png", "image/png", placeholderPng(0),
                "[SIMULASI] Foto kondisi permukaan sebelum perbaikan.", true, t.plus(Duration.ofMinutes(5)));
        review(c1, "Screening awal kelengkapan dan relevansi laporan.",
                "Laporan relevan dengan WI-001 dan dilengkapi foto lokasi.", "Menunggu penerusan ke institusi", t.plus(Duration.ofHours(6)));
        event(c1, reviewerId, "CASE_SCREENED", "Reviewer menyelesaikan screening dokumentasi awal.", "SCREENING", "SCREENING", "PUBLIC", t.plus(Duration.ofHours(6)));
        review(c1, "Penerusan laporan ke institusi penanggung jawab.",
                "Dokumentasi memadai untuk diteruskan.", "Menunggu tanggapan institusi", t.plus(Duration.ofHours(7)));
        event(c1, reviewerId, "CASE_FORWARDED", "Laporan lolos screening dokumentasi dan diteruskan ke institusi terkait.", "SCREENING", "WAITING_INSTITUTION", "PUBLIC", t.plus(Duration.ofHours(7)));
        evidence(c1, institutionId, "INSTITUTION_SUBMITTED", "simulasi-dokumen-peninjauan.pdf", "application/pdf", DEMO_PDF,
                "[SIMULASI] Berita acara peninjauan lapangan.", true, t.plus(Duration.ofHours(29)));
        response(c1, "[SIMULATED INSTITUTION RESPONSE] Tim lapangan telah melakukan peninjauan lokasi KM 02+100 dan menjadwalkan pemadatan ulang lapisan permukaan.",
                true, t.plus(Duration.ofHours(30)));
        event(c1, institutionId, "INSTITUTION_RESPONDED", "Institusi menyampaikan tanggapan resmi (simulasi) atas laporan.", "WAITING_INSTITUTION", "IN_REVIEW", "PUBLIC", t.plus(Duration.ofHours(30)));
        review(c1, "Pemeriksaan dokumen tanggapan institusi.",
                "Tanggapan konsisten dengan lokasi yang dilaporkan, namun belum disertai bukti perbaikan.",
                "Minta tindakan korektif dan bukti tindak lanjut", t.plus(Duration.ofHours(53)));
        event(c1, reviewerId, "REVIEW_RECORDED", "Reviewer mencatat hasil pemeriksaan dokumentasi.", "IN_REVIEW", "IN_REVIEW", "PRIVATE", t.plus(Duration.ofHours(53)));
        review(c1, "Permintaan tindak lanjut korektif kepada institusi.",
                "Diperlukan dokumentasi perbaikan lapangan pada titik yang dilaporkan.",
                "Menunggu tindakan korektif dan bukti tindak lanjut dari institusi", t.plus(Duration.ofHours(54)));
        event(c1, reviewerId, "CORRECTION_REQUESTED", "Reviewer meminta tindakan korektif dan bukti tindak lanjut dari institusi.", "IN_REVIEW", "CORRECTION", "PUBLIC", t.plus(Duration.ofHours(54)));
        UUID followUp1 = evidence(c1, institutionId, "INSTITUTION_SUBMITTED", "simulasi-foto-setelah-perbaikan.png", "image/png", placeholderPng(35),
                "[SIMULASI] Foto kondisi setelah penambalan dan pemadatan.", true, t.plus(Duration.ofHours(99)));
        resolution(c1, "[SIMULATED RESOLUTION] Pelaksanaan penambalan ulang dan pemadatan permukaan pada KM 02+100 telah diselesaikan.",
                followUp1, true, t.plus(Duration.ofHours(100)), t.plus(Duration.ofHours(118)));
        event(c1, institutionId, "CORRECTIVE_ACTION_SUBMITTED", "Institusi menyampaikan laporan tindakan korektif dan bukti tindak lanjut.", "CORRECTION", "IN_REVIEW", "PUBLIC", t.plus(Duration.ofHours(100)));
        review(c1, "Pemeriksaan dokumen tanggapan institusi dan bukti tindak lanjut.",
                "Foto sebelum dan sesudah perbaikan menunjukkan penanganan pada titik yang dilaporkan.",
                "Kasus dapat ditutup dengan hasil RESOLVED_WITH_EVIDENCE.", t.plus(Duration.ofHours(119)));
        event(c1, reviewerId, "CASE_CLOSED", "Kasus ditutup dengan hasil: RESOLVED_WITH_EVIDENCE.", "IN_REVIEW", "CLOSED", "PUBLIC", t.plus(Duration.ofHours(120)));

        // ---------- JB-002: CORRECTION ----------
        UUID c2 = UUID.fromString("44444444-4444-4444-4444-444444444402");
        t = now.minus(Duration.ofDays(6));
        insertCase(c2, "JB-002", projectId, wi2,
                "[SIMULASI] Genangan dan lubang pada titik KM 04+350 belum tertangani merata",
                "Laporan simulasi warga terkait titik kerusakan lokal yang masih menyisakan penurunan permukaan pada segmen WI-002.",
                "CORRECTION", "APPROVED", null, null, t, null);
        event(c2, citizenId, "CASE_SUBMITTED", "Laporan warga dikirimkan untuk item pekerjaan WI-002 (Simulasi).", null, "SCREENING", "PUBLIC", t);
        evidence(c2, citizenId, "CITIZEN_SUBMITTED", "simulasi-foto-km04-350.png", "image/png", placeholderPng(15),
                "[SIMULASI] Foto genangan dan penurunan permukaan.", true, t.plus(Duration.ofMinutes(5)));
        review(c2, "Screening awal kelengkapan dan relevansi laporan.",
                "Laporan relevan dengan WI-002.", "Menunggu penerusan ke institusi", t.plus(Duration.ofHours(5)));
        event(c2, reviewerId, "CASE_SCREENED", "Reviewer menyelesaikan screening dokumentasi awal.", "SCREENING", "SCREENING", "PUBLIC", t.plus(Duration.ofHours(5)));
        review(c2, "Penerusan laporan ke institusi penanggung jawab.",
                "Dokumentasi memadai untuk diteruskan.", "Menunggu tanggapan institusi", t.plus(Duration.ofHours(6)));
        event(c2, reviewerId, "CASE_FORWARDED", "Laporan lolos screening dokumentasi dan diteruskan ke institusi terkait.", "SCREENING", "WAITING_INSTITUTION", "PUBLIC", t.plus(Duration.ofHours(6)));
        response(c2, "[SIMULATED INSTITUTION RESPONSE] Titik KM 04+350 tercatat dalam daftar penanganan; pengerjaan dijadwalkan pada pekan berikutnya.",
                true, t.plus(Duration.ofHours(28)));
        event(c2, institutionId, "INSTITUTION_RESPONDED", "Institusi menyampaikan tanggapan resmi (simulasi) atas laporan.", "WAITING_INSTITUTION", "IN_REVIEW", "PUBLIC", t.plus(Duration.ofHours(28)));
        review(c2, "Pemeriksaan dokumen tanggapan institusi.",
                "Tanggapan berupa rencana kerja; belum ada bukti pelaksanaan pada titik yang dilaporkan.",
                "Minta tindakan korektif", t.plus(Duration.ofHours(50)));
        event(c2, reviewerId, "REVIEW_RECORDED", "Reviewer mencatat hasil pemeriksaan dokumentasi.", "IN_REVIEW", "IN_REVIEW", "PRIVATE", t.plus(Duration.ofHours(50)));
        review(c2, "Permintaan tindak lanjut korektif kepada institusi.",
                "Diperlukan dokumentasi pelaksanaan perbaikan pada KM 04+350.",
                "Menunggu tindakan korektif dan bukti tindak lanjut dari institusi", t.plus(Duration.ofHours(51)));
        event(c2, reviewerId, "CORRECTION_REQUESTED", "Reviewer meminta tindakan korektif dan bukti tindak lanjut dari institusi.", "IN_REVIEW", "CORRECTION", "PUBLIC", t.plus(Duration.ofHours(51)));

        // ---------- JB-003: WAITING_INSTITUTION ----------
        UUID c3 = UUID.fromString("44444444-4444-4444-4444-444444444403");
        t = now.minus(Duration.ofDays(4));
        insertCase(c3, "JB-003", projectId, wi3,
                "[SIMULASI] Pendangkalan saluran drainase tepi jalan di KM 03+100",
                "Laporan simulasi warga mengenai aliran drainase yang tersumbat sedimen sehingga air meluap ke bahu jalan.",
                "WAITING_INSTITUTION", "APPROVED", null, null, t, null);
        event(c3, citizenId, "CASE_SUBMITTED", "Laporan warga dikirimkan untuk item pekerjaan WI-003 (Simulasi).", null, "SCREENING", "PUBLIC", t);
        evidence(c3, citizenId, "CITIZEN_SUBMITTED", "simulasi-foto-drainase-km03-100.png", "image/png", placeholderPng(25),
                "[SIMULASI] Foto saluran drainase yang dangkal.", true, t.plus(Duration.ofMinutes(5)));
        review(c3, "Screening awal kelengkapan dan relevansi laporan.",
                "Laporan relevan dengan WI-003.", "Menunggu penerusan ke institusi", t.plus(Duration.ofHours(4)));
        event(c3, reviewerId, "CASE_SCREENED", "Reviewer menyelesaikan screening dokumentasi awal.", "SCREENING", "SCREENING", "PUBLIC", t.plus(Duration.ofHours(4)));
        review(c3, "Penerusan laporan ke institusi penanggung jawab.",
                "Dokumentasi memadai untuk diteruskan.", "Menunggu tanggapan institusi", t.plus(Duration.ofHours(5)));
        event(c3, reviewerId, "CASE_FORWARDED", "Laporan lolos screening dokumentasi dan diteruskan ke institusi terkait.", "SCREENING", "WAITING_INSTITUTION", "PUBLIC", t.plus(Duration.ofHours(5)));

        // ---------- JB-004: NEEDS_INFO ----------
        UUID c4 = UUID.fromString("44444444-4444-4444-4444-444444444404");
        t = now.minus(Duration.ofDays(3));
        insertCase(c4, "JB-004", projectId, wi1,
                "[SIMULASI] Ketidaksesuaian batas segmen pelapisan ulang di sekitar simpang KM 01+500",
                "Laporan simulasi awal memerlukan penanda patok kilometer atau foto sudut lebar agar lokasi kerja dapat dipastikan.",
                "NEEDS_INFO", "PENDING", null, null, t, null);
        event(c4, citizenId, "CASE_SUBMITTED", "Laporan warga dikirimkan untuk item pekerjaan WI-001 (Simulasi).", null, "SCREENING", "PUBLIC", t);
        evidence(c4, citizenId, "CITIZEN_SUBMITTED", "simulasi-foto-simpang-km01-500.png", "image/png", placeholderPng(10),
                "[SIMULASI] Foto simpang tanpa penanda lokasi.", false, t.plus(Duration.ofMinutes(5)));
        jdbc.update("""
            INSERT INTO information_requests (id, case_id, requested_by, request_text, status, requested_at)
            VALUES (?, ?, ?, ?, 'PENDING', ?)
            """, UUID.randomUUID(), c4, reviewerId,
                "Mohon unggah foto dengan sudut pandang lebih lebar yang memperlihatkan penanda lokasi atau patok jalan di sekitar KM 01+500.",
                ts(t.plus(Duration.ofHours(8))));
        event(c4, reviewerId, "INFORMATION_REQUESTED", "Reviewer meminta informasi tambahan kepada pelapor.", "SCREENING", "NEEDS_INFO", "PUBLIC", t.plus(Duration.ofHours(8)));

        // ---------- JB-005: SCREENING ----------
        UUID c5 = UUID.fromString("44444444-4444-4444-4444-444444444405");
        t = now.minus(Duration.ofDays(1));
        insertCase(c5, "JB-005", projectId, wi2,
                "[SIMULASI] Retak rambut memanjang pada bahu dan tepi perkerasan KM 04+800",
                "Laporan simulasi baru dari warga menunggu pemeriksaan kelengkapan dan relevansi item pekerjaan.",
                "SCREENING", "PENDING", null, null, t, null);
        event(c5, citizenId, "CASE_SUBMITTED", "Laporan warga dikirimkan untuk item pekerjaan WI-002 (Simulasi).", null, "SCREENING", "PUBLIC", t);
        evidence(c5, citizenId, "CITIZEN_SUBMITTED", "simulasi-foto-retak-km04-800.png", "image/png", placeholderPng(20),
                "[SIMULASI] Foto retak rambut pada bahu jalan.", false, t.plus(Duration.ofMinutes(5)));
    }

    // ------------------------------------------------------------------ helpers

    private void workItem(UUID id, UUID projectId, String code, String name, String description,
                          String location, String scope, int order) {
        jdbc.update("""
            INSERT INTO work_items (id, project_id, code, name, description, location_description, planned_scope, display_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, id, projectId, code, name, description, location, scope, order);
    }

    private void insertCase(UUID id, String number, UUID projectId, UUID workItemId, String title, String description,
                            String status, String publication, String outcome, String closureReason,
                            Instant createdAt, Instant closedAt) {
        jdbc.update("""
            INSERT INTO cases (id, case_number, project_id, work_item_id, reporter_id, institution_id,
                               title, description, status, publication_status, outcome, closure_reason,
                               created_at, updated_at, closed_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
                id, number, projectId, workItemId, citizenId, institutionId,
                title, description, status, publication, outcome, closureReason,
                ts(createdAt), ts(closedAt != null ? closedAt : createdAt), closedAt != null ? ts(closedAt) : null);

        if ("APPROVED".equals(publication)) {
            decision("CASE", id, createdAt.plus(Duration.ofHours(1)), "Laporan simulasi layak dipublikasikan.");
        }
    }

    private void event(UUID caseId, UUID actorId, String type, String description,
                       String previous, String next, String visibility, Instant at) {
        jdbc.update("""
            INSERT INTO case_events (id, case_id, actor_id, event_type, description, previous_status, new_status, visibility, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, UUID.randomUUID(), caseId, actorId, type, description, previous, next, visibility, ts(at));
    }

    private void review(UUID caseId, String assessment, String findings, String recommendation, Instant at) {
        jdbc.update("""
            INSERT INTO reviews (id, case_id, reviewer_id, assessment, findings, recommendation, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """, UUID.randomUUID(), caseId, reviewerId, assessment, findings, recommendation, ts(at));
    }

    private UUID response(UUID caseId, String text, boolean published, Instant at) {
        UUID id = UUID.randomUUID();
        jdbc.update("""
            INSERT INTO institution_responses (id, case_id, institution_user_id, response_text, visibility, publication_status, submitted_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """, id, caseId, institutionId, text,
                published ? "PUBLIC" : "PRIVATE", published ? "APPROVED" : "PENDING", ts(at));
        if (published) {
            decision("INSTITUTION_RESPONSE", id, at.plus(Duration.ofMinutes(30)), "Tanggapan simulasi layak dipublikasikan.");
        }
        return id;
    }

    private UUID resolution(UUID caseId, String description, UUID followUpEvidenceId,
                            boolean published, Instant at, Instant reviewedAt) {
        UUID id = UUID.randomUUID();
        jdbc.update("""
            INSERT INTO resolutions (id, case_id, institution_user_id, description, follow_up_evidence_id,
                                     visibility, publication_status, submitted_at, reviewed_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, id, caseId, institutionId, description, followUpEvidenceId,
                published ? "PUBLIC" : "PRIVATE", published ? "APPROVED" : "PENDING",
                ts(at), reviewedAt != null ? ts(reviewedAt) : null);
        if (published) {
            decision("RESOLUTION", id, at.plus(Duration.ofMinutes(30)), "Tindak lanjut simulasi layak dipublikasikan.");
        }
        return id;
    }

    private UUID evidence(UUID caseId, UUID submittedBy, String source, String fileName, String contentType,
                          byte[] bytes, String description, boolean published, Instant at) throws Exception {
        UUID id = UUID.randomUUID();
        String stored = id + (contentType.equals("application/pdf") ? ".pdf" : ".png");
        String path = "cases/" + caseId + "/" + stored;
        storage.upload(path, bytes, contentType);

        String checksum = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        jdbc.update("""
            INSERT INTO evidences (id, case_id, submitted_by, file_name, stored_file_name, file_type, file_size,
                                   storage_bucket, storage_path, checksum, evidence_source,
                                   review_status, visibility, publication_status, description, submitted_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
                id, caseId, submittedBy, fileName, stored, contentType, bytes.length,
                storage.getBucket(), path, checksum, source,
                published ? "APPROVED" : "PENDING",
                published ? "PUBLIC" : "PRIVATE",
                published ? "APPROVED" : "PENDING",
                description, ts(at));
        if (published) {
            decision("EVIDENCE", id, at.plus(Duration.ofMinutes(30)), "Bukti simulasi relevan dan aman untuk publik.");
        }
        return id;
    }

    private void decision(String targetType, UUID targetId, Instant at, String reason) {
        jdbc.update("""
            INSERT INTO publication_decisions (id, reviewer_id, target_type, target_id, decision, reason, created_at)
            VALUES (?, ?, ?, ?, 'APPROVED', ?, ?)
            """, UUID.randomUUID(), reviewerId, targetType, targetId, reason, ts(at));
    }

    private static Timestamp ts(Instant instant) {
        return Timestamp.from(instant);
    }

    /** Gambar ilustrasi netral (tanpa teks/font) agar aman di container tanpa fontconfig. */
    private static byte[] placeholderPng(int shade) throws IOException {
        int w = 640;
        int h = 360;
        BufferedImage img = new BufferedImage(w, h, BufferedImage.TYPE_INT_RGB);
        int sky = rgb(130 + shade, 150 + shade, 170 + shade);
        int asphalt = rgb(70, 70, 75);
        int marking = rgb(235, 200, 60);

        for (int y = 0; y < h; y++) {
            for (int x = 0; x < w; x++) {
                int color = sky;
                if (y >= 140 && y < 280) color = asphalt;
                if (y >= 205 && y < 213 && (x % 80) >= 20 && (x % 80) < 60) color = marking;
                img.setRGB(x, y, color);
            }
        }

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(img, "png", out);
        return out.toByteArray();
    }

    private static int rgb(int r, int g, int b) {
        return (r << 16) | (g << 8) | b;
    }
}