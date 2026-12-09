package com.jalanbukti.shared.config;

import com.jalanbukti.identity.domain.Role;
import com.jalanbukti.identity.domain.User;
import com.jalanbukti.identity.domain.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.Date;
import java.time.LocalDate;
import java.util.UUID;

@Component
public class DemoDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbc;

    public DemoDataSeeder(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JdbcTemplate jdbc) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbc = jdbc;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        String defaultHash = passwordEncoder.encode("Demo1234!");

        UUID citizenId = UUID.fromString("11111111-1111-1111-1111-111111111101");
        UUID reviewerId = UUID.fromString("11111111-1111-1111-1111-111111111102");
        UUID institutionId = UUID.fromString("11111111-1111-1111-1111-111111111103");
        UUID adminId = UUID.fromString("11111111-1111-1111-1111-111111111104");

        userRepository.save(new User(citizenId, "Warga Pelapor (Simulasi)", "citizen@jalanbukti.demo", defaultHash, Role.CITIZEN));
        userRepository.save(new User(reviewerId, "Reviewer Internal JalanBukti (Simulasi)", "reviewer@jalanbukti.demo", defaultHash, Role.REVIEWER));
        userRepository.save(new User(institutionId, "Perwakilan Dinas PU Simulasi Lampung", "institution@jalanbukti.demo", defaultHash, Role.INSTITUTION));
        userRepository.save(new User(adminId, "Administrator Sistem (Simulasi)", "admin@jalanbukti.demo", defaultHash, Role.ADMIN));
        userRepository.flush();

        // 1 Simulated Project (Lampung Case Study)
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

        // 3 Work Items
        UUID wi1 = UUID.fromString("33333333-3333-3333-3333-333333333301");
        UUID wi2 = UUID.fromString("33333333-3333-3333-3333-333333333302");
        UUID wi3 = UUID.fromString("33333333-3333-3333-3333-333333333303");

        jdbc.update("""
            INSERT INTO work_items (id, project_id, code, name, description, location_description, planned_scope, display_order)
            VALUES (?, ?, 'WI-001', 'Perbaikan Permukaan Jalan', 'Simulasi penanganan kerusakan permukaan jalan aspal.', 'KM 01+200 s.d. KM 03+500 Ruas Simulasi JB-01', 'Pelapisan ulang permukaan jalan sepanjang 2,3 km (Simulasi)', 1)
            """, wi1, projectId);

        jdbc.update("""
            INSERT INTO work_items (id, project_id, code, name, description, location_description, planned_scope, display_order)
            VALUES (?, ?, 'WI-002', 'Penanganan Kerusakan Lokal', 'Simulasi penanganan titik kerusakan lokal dan lubang badan jalan.', 'KM 04+100 s.d. KM 05+000 Ruas Simulasi JB-01', 'Penambalan struktural pada 18 titik kerusakan lokal (Simulasi)', 2)
            """, wi2, projectId);

        jdbc.update("""
            INSERT INTO work_items (id, project_id, code, name, description, location_description, planned_scope, display_order)
            VALUES (?, ?, 'WI-003', 'Perbaikan Drainase Jalan', 'Simulasi pembersihan dan perbaikan saluran drainase tepi jalan.', 'KM 02+000 s.d. KM 04+000 Sisi Kiri Ruas Simulasi JB-01', 'Normalisasi saluran dan perbaikan pasangan batu 600 m (Simulasi)', 3)
            """, wi3, projectId);

        // 5 Simulated Cases across different workflow states
        UUID c1 = UUID.fromString("44444444-4444-4444-4444-444444444401");
        UUID c2 = UUID.fromString("44444444-4444-4444-4444-444444444402");
        UUID c3 = UUID.fromString("44444444-4444-4444-4444-444444444403");
        UUID c4 = UUID.fromString("44444444-4444-4444-4444-444444444404");
        UUID c5 = UUID.fromString("44444444-4444-4444-4444-444444444405");

        // JB-001: CLOSED
        jdbc.update("""
            INSERT INTO cases (id, case_number, project_id, work_item_id, reporter_id, institution_id, title, description, status, publication_status, outcome, closure_reason, closed_at)
            VALUES (?, 'JB-001', ?, ?, ?, ?, '[SIMULASI] Indikasi pengelupasan lapisan permukaan pada KM 02+100',
                    'Laporan simulasi warga mengenai permukaan aspal yang mulai terkelupas setelah hujan pada segmen WI-001.',
                    'CLOSED', 'APPROVED', 'RESOLVED_WITH_EVIDENCE',
                    'Berdasarkan dokumentasi tindak lanjut dan foto lapangan yang disampaikan institusi, perbaikan lokal telah dilaksanakan pada segmen terkait.', NOW())
            """, c1, projectId, wi1, citizenId, institutionId);

        // JB-002: CORRECTION
        jdbc.update("""
            INSERT INTO cases (id, case_number, project_id, work_item_id, reporter_id, institution_id, title, description, status, publication_status)
            VALUES (?, 'JB-002', ?, ?, ?, ?, '[SIMULASI] Genangan dan lubang pada titik KM 04+350 belum tertangani merata',
                    'Laporan simulasi warga terkait titik kerusakan lokal yang masih menyisakan penurunan permukaan pada segmen WI-002.',
                    'CORRECTION', 'APPROVED')
            """, c2, projectId, wi2, citizenId, institutionId);

        // JB-003: WAITING_INSTITUTION
        jdbc.update("""
            INSERT INTO cases (id, case_number, project_id, work_item_id, reporter_id, institution_id, title, description, status, publication_status)
            VALUES (?, 'JB-003', ?, ?, ?, ?, '[SIMULASI] Pendangkalan saluran drainase tepi jalan di KM 03+100',
                    'Laporan simulasi warga mengenai aliran drainase yang tersumbat sedimen sehingga air meluap ke bahu jalan.',
                    'WAITING_INSTITUTION', 'APPROVED')
            """, c3, projectId, wi3, citizenId, institutionId);

        // JB-004: NEEDS_INFO
        jdbc.update("""
            INSERT INTO cases (id, case_number, project_id, work_item_id, reporter_id, institution_id, title, description, status, publication_status)
            VALUES (?, 'JB-004', ?, ?, ?, ?, '[SIMULASI] Ketidaksesuaian batas segmen pelapisan ulang di sekitar simpang KM 01+500',
                    'Laporan simulasi awal memerlukan penanda patok kilometer atau foto sudut lebar agar lokasi kerja dapat dipastikan.',
                    'NEEDS_INFO', 'PENDING')
            """, c4, projectId, wi1, citizenId, institutionId);

        // JB-005: SCREENING
        jdbc.update("""
            INSERT INTO cases (id, case_number, project_id, work_item_id, reporter_id, institution_id, title, description, status, publication_status)
            VALUES (?, 'JB-005', ?, ?, ?, ?, '[SIMULASI] Retak rambut memanjang pada bahu dan tepi perkerasan KM 04+800',
                    'Laporan simulasi baru dari warga menunggu pemeriksaan kelengkapan dan relevansi item pekerjaan.',
                    'SCREENING', 'PENDING')
            """, c5, projectId, wi2, citizenId, institutionId);

        // Seed supporting records for JB-001 (Complete closed workflow)
        jdbc.update("""
            INSERT INTO institution_responses (id, case_id, institution_user_id, response_text, visibility, publication_status)
            VALUES (?, ?, ?, '[SIMULATED INSTITUTION RESPONSE] Tim lapangan telah melakukan peninjauan lokasi KM 02+100 dan menjadwalkan pemadatan ulang lapisan permukaan.', 'PUBLIC', 'APPROVED')
            """, UUID.randomUUID(), c1, institutionId);

        jdbc.update("""
            INSERT INTO reviews (id, case_id, reviewer_id, assessment, findings, recommendation)
            VALUES (?, ?, ?, 'Pemeriksaan dokumen tanggapan institusi dan bukti tindak lanjut.',
                    'Dokumentasi foto sebelum dan sesudah perbaikan menunjukkan penanganan pada titik yang dilaporkan.',
                    'Kasus dapat ditutup dengan status RESOLVED_WITH_EVIDENCE.')
            """, UUID.randomUUID(), c1, reviewerId);

        jdbc.update("""
            INSERT INTO resolutions (id, case_id, institution_user_id, description, reviewed_at)
            VALUES (?, ?, ?, '[SIMULATED RESOLUTION] Pelaksanaan penambalan ulang dan pemadatan permukaan pada KM 02+100 telah diselesaikan.', NOW())
            """, UUID.randomUUID(), c1, institutionId);

        // Seed public timeline events for JB-001
        jdbc.update("""
            INSERT INTO case_events (id, case_id, actor_id, event_type, description, previous_status, new_status, visibility)
            VALUES (?, ?, ?, 'CASE_SUBMITTED', 'Laporan warga dikirimkan untuk item pekerjaan WI-001 (Simulasi).', NULL, 'SCREENING', 'PUBLIC')
            """, UUID.randomUUID(), c1, citizenId);

        jdbc.update("""
            INSERT INTO case_events (id, case_id, actor_id, event_type, description, previous_status, new_status, visibility)
            VALUES (?, ?, ?, 'CASE_FORWARDED', 'Laporan lolos screening dokumentasi dan diteruskan ke institusi terkait.', 'SCREENING', 'WAITING_INSTITUTION', 'PUBLIC')
            """, UUID.randomUUID(), c1, reviewerId);

        jdbc.update("""
            INSERT INTO case_events (id, case_id, actor_id, event_type, description, previous_status, new_status, visibility)
            VALUES (?, ?, ?, 'INSTITUTION_RESPONDED', 'Institusi menyampaikan tanggapan resmi (simulasi) atas laporan.', 'WAITING_INSTITUTION', 'IN_REVIEW', 'PUBLIC')
            """, UUID.randomUUID(), c1, institutionId);

        jdbc.update("""
            INSERT INTO case_events (id, case_id, actor_id, event_type, description, previous_status, new_status, visibility)
            VALUES (?, ?, ?, 'CORRECTION_REQUESTED', 'Reviewer meminta tindakan korektif dan bukti perbaikan lapangan.', 'IN_REVIEW', 'CORRECTION', 'PUBLIC')
            """, UUID.randomUUID(), c1, reviewerId);

        jdbc.update("""
            INSERT INTO case_events (id, case_id, actor_id, event_type, description, previous_status, new_status, visibility)
            VALUES (?, ?, ?, 'CORRECTIVE_ACTION_SUBMITTED', 'Institusi menyampaikan laporan tindak lanjut korektif.', 'CORRECTION', 'IN_REVIEW', 'PUBLIC')
            """, UUID.randomUUID(), c1, institutionId);

        jdbc.update("""
            INSERT INTO case_events (id, case_id, actor_id, event_type, description, previous_status, new_status, visibility)
            VALUES (?, ?, ?, 'CASE_CLOSED', 'Kasus ditutup dengan hasil: RESOLVED_WITH_EVIDENCE.', 'IN_REVIEW', 'CLOSED', 'PUBLIC')
            """, UUID.randomUUID(), c1, reviewerId);

        // Seed InformationRequest for JB-004
        jdbc.update("""
            INSERT INTO information_requests (id, case_id, requested_by, request_text, status)
            VALUES (?, ?, ?, 'Mohon unggah foto dengan sudut pandang lebih lebar yang memperlihatkan penanda lokasi atau patok jalan di sekitar KM 01+500.', 'PENDING')
            """, UUID.randomUUID(), c4, reviewerId);
    }
}