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
    private UUID budiId;
    private UUID sitiId;
    private UUID projectId;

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

    private static final java.util.Map<String, String[]> DEMO_LOCATIONS = java.util.Map.of(
            "JB-001", new String[]{"-6.9858", "110.3731", "KM 02+100, Jl. Lingkar Barat Segmen 2, Kota Semarang"},
            "JB-002", new String[]{"-7.0040", "110.3855", "KM 04+350, Jl. Lingkar Barat Segmen 2, Kota Semarang"},
            "JB-003", new String[]{"-6.9932", "110.3568", "KM 03+100 sisi kiri, Jl. Lingkar Barat Segmen 2, Kota Semarang"},
            "JB-004", new String[]{"-7.0171", "110.3994", "Simpang KM 01+500, Jl. Lingkar Barat Segmen 2, Kota Semarang"},
            "JB-005", new String[]{"-6.9786", "110.3680", "Bahu jalan KM 04+800, Jl. Lingkar Barat Segmen 2, Kota Semarang"},
            "JB-006", new String[]{"-7.0068", "110.3902", "KM 04+620, Jl. Lingkar Barat Segmen 2, Kota Semarang"},
            "JB-007", new String[]{"-6.9987", "110.3619", "KM 02+450 sisi kiri, Jl. Lingkar Barat Segmen 2, Kota Semarang"},
            "JB-008", new String[]{"-6.9902", "110.3801", "KM 03+300, Jl. Lingkar Barat Segmen 2, Kota Semarang"},
            "JB-009", new String[]{"-7.0015", "110.3712", "KM 03+750, Jl. Lingkar Barat Segmen 2, Kota Semarang"},
            "JB-010", new String[]{"-6.9821", "110.3845", "Dekat jembatan KM 04+050, Jl. Lingkar Barat Segmen 2, Kota Semarang"}
    );

    private static Instant plusH(Instant t, long hours) {
        return t.plus(Duration.ofHours(hours));
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            return;
        }

        String passwordHash = passwordEncoder.encode("Demo1234!");
        citizenId = UUID.fromString("11111111-1111-1111-1111-111111111101");
        reviewerId = UUID.fromString("11111111-1111-1111-1111-111111111102");
        institutionId = UUID.fromString("11111111-1111-1111-1111-111111111103");
        UUID adminId = UUID.fromString("11111111-1111-1111-1111-111111111104");
        budiId = UUID.fromString("11111111-1111-1111-1111-111111111105");
        sitiId = UUID.fromString("11111111-1111-1111-1111-111111111106");

        userRepository.save(new User(citizenId, "Rina Marlina", "citizen@jalanbukti.demo", passwordHash, Role.CITIZEN));
        userRepository.save(new User(reviewerId, "Dimas Prakoso", "reviewer@jalanbukti.demo", passwordHash, Role.REVIEWER));
        userRepository.save(new User(institutionId, "Perwakilan Dinas PU Kota Semarang", "institution@jalanbukti.demo", passwordHash, Role.INSTITUTION));
        userRepository.save(new User(adminId, "Administrator JalanBukti", "admin@jalanbukti.demo", passwordHash, Role.ADMIN));
        userRepository.save(new User(budiId, "Budi Santoso", "budi.santoso@jalanbukti.demo", passwordHash, Role.CITIZEN));
        userRepository.save(new User(sitiId, "Siti Aminah", "siti.aminah@jalanbukti.demo", passwordHash, Role.CITIZEN));
        userRepository.flush();
        jdbc.update("UPDATE users SET email_verified = TRUE WHERE email LIKE '%@jalanbukti.demo'");

        projectId = UUID.fromString("22222222-2222-2222-2222-222222222201");
        jdbc.update("""
            INSERT INTO projects (
                id, project_code, name, description, location, funding_source,
                budget, contract_value, start_date, end_date,
                publication_status, data_origin, source_reference, verification_note, budget_locked
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'APPROVED', 'SIMULATED_DATA', ?, ?, TRUE)
            """,
                projectId,
                "JB-2026-001",
                "Pemeliharaan Berkala Jalan Lingkar Barat, Segmen 2",
                "Pekerjaan pemeliharaan berkala yang meliputi pelapisan ulang permukaan, penanganan kerusakan lokal, dan perbaikan drainase tepi jalan sepanjang Segmen 2.",
                "Jalan Lingkar Barat Segmen 2, Kota Semarang, Provinsi Jawa Tengah",
                "APBD Kota Semarang TA 2026",
                new BigDecimal("4500000000.00"),
                new BigDecimal("4320000000.00"),
                Date.valueOf(LocalDate.of(2026, 8, 1)),
                Date.valueOf(LocalDate.of(2026, 12, 15)),
                "Dokumen perencanaan pemeliharaan jalan (data contoh untuk demonstrasi).",
                "Data proyek pada versi demonstrasi ini bersifat simulasi dan bukan catatan kontrak pemerintah yang sebenarnya."
        );

        UUID wi1 = UUID.fromString("33333333-3333-3333-3333-333333333301");
        UUID wi2 = UUID.fromString("33333333-3333-3333-3333-333333333302");
        UUID wi3 = UUID.fromString("33333333-3333-3333-3333-333333333303");
        UUID wiOther = UUID.fromString("33333333-3333-3333-3333-333333333399");

        workItem(wi1, projectId, "WI-001", "Pelapisan Ulang Permukaan Jalan",
                "Pelapisan ulang aspal pada badan jalan utama.",
                "KM 01+200 s.d. KM 03+500",
                "Pelapisan ulang permukaan jalan sepanjang 2,3 km", 1);
        workItem(wi2, projectId, "WI-002", "Penambalan Lubang dan Kerusakan Lokal",
                "Penanganan lubang, amblas, dan titik-titik rusak pada badan jalan.",
                "KM 04+100 s.d. KM 05+000",
                "Penambalan struktural pada 18 titik kerusakan lokal", 2);
        workItem(wi3, projectId, "WI-003", "Perbaikan Saluran Drainase Tepi Jalan",
                "Pembersihan dan perbaikan saluran air di sisi kiri jalan.",
                "KM 02+000 s.d. KM 04+000 sisi kiri",
                "Normalisasi saluran dan perbaikan pasangan batu sepanjang 600 m", 3);
        workItem(wiOther, projectId, "WI-099", "Lainnya / Belum Diketahui",
                "Pilih ini jika Anda tidak yakin bagian pekerjaannya. Reviewer akan mengarahkannya ke bagian yang tepat.",
                "Seluruh ruas",
                "Ditentukan reviewer setelah laporan diperiksa", 99);

        // ---------- Proyek ke-2: Pemeliharaan Infrastruktur Berkala (lintas wilayah) ----------
        UUID maintenanceProjectId = UUID.fromString("22222222-2222-2222-2222-222222222202");
        jdbc.update("""
            INSERT INTO projects (
                id, project_code, name, description, location, funding_source,
                budget, contract_value, start_date, end_date,
                publication_status, data_origin, source_reference, verification_note, budget_locked
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'APPROVED', 'SIMULATED_DATA', ?, ?, TRUE)
            """,
                maintenanceProjectId,
                "JB-2026-002",
                "Pemeliharaan Infrastruktur Berkala",
                "Kegiatan pemeliharaan rutin lintas wilayah untuk infrastruktur publik di luar ruas proyek "
                        + "besar yang sedang berjalan, meliputi jalan, drainase, trotoar, penerangan jalan umum, "
                        + "serta rambu dan marka jalan.",
                "Wilayah Kerja Dinas PU Kota Semarang (Multi-Lokasi)",
                "APBD Rutin Pemeliharaan Infrastruktur TA 2026",
                new BigDecimal("2000000000.00"),
                new BigDecimal("1900000000.00"),
                Date.valueOf(LocalDate.of(2026, 1, 1)),
                Date.valueOf(LocalDate.of(2026, 12, 31)),
                "Dokumen anggaran pemeliharaan rutin (data contoh untuk demonstrasi).",
                "Data proyek pada versi demonstrasi ini bersifat simulasi dan bukan catatan kontrak pemerintah yang sebenarnya."
        );

        UUID wiMaintJalan = UUID.fromString("33333333-3333-3333-3333-333333333401");
        UUID wiMaintDrainase = UUID.fromString("33333333-3333-3333-3333-333333333402");
        UUID wiMaintTrotoar = UUID.fromString("33333333-3333-3333-3333-333333333403");
        UUID wiMaintPju = UUID.fromString("33333333-3333-3333-3333-333333333404");
        UUID wiMaintRambu = UUID.fromString("33333333-3333-3333-3333-333333333405");

        workItem(wiMaintJalan, maintenanceProjectId, "WI-201", "Pemeliharaan Jalan",
                "Penanganan kerusakan ringan hingga sedang pada badan jalan di luar lingkup proyek besar "
                        + "yang sedang berjalan, seperti lubang kecil, retak, atau permukaan aus.",
                "Seluruh ruas jalan kabupaten/provinsi dalam wilayah kerja",
                "Penambalan dan perawatan permukaan jalan secara rutin", 1);
        workItem(wiMaintDrainase, maintenanceProjectId, "WI-202", "Pemeliharaan Drainase / Saluran Air",
                "Pembersihan, normalisasi, dan perbaikan ringan saluran drainase tepi jalan.",
                "Seluruh saluran drainase dalam wilayah kerja",
                "Pembersihan endapan dan perbaikan pasangan saluran", 2);
        workItem(wiMaintTrotoar, maintenanceProjectId, "WI-203", "Pemeliharaan Trotoar & Fasilitas Pejalan Kaki",
                "Perbaikan paving, guiding block, dan fasilitas pejalan kaki yang rusak.",
                "Seluruh trotoar dalam wilayah kerja",
                "Perbaikan paving blok dan fasilitas pejalan kaki", 3);
        workItem(wiMaintPju, maintenanceProjectId, "WI-204", "Pemeliharaan Penerangan Jalan Umum (PJU)",
                "Perbaikan atau penggantian lampu penerangan jalan umum yang padam atau rusak.",
                "Seluruh titik PJU dalam wilayah kerja",
                "Penggantian lampu dan perbaikan jaringan PJU", 4);
        workItem(wiMaintRambu, maintenanceProjectId, "WI-205", "Pemeliharaan Rambu & Marka Jalan",
                "Perbaikan rambu lalu lintas yang rusak/roboh serta pengecatan ulang marka jalan yang pudar.",
                "Seluruh ruas dalam wilayah kerja",
                "Perbaikan rambu dan pengecatan ulang marka", 5);

        // ---------- Proyek ke-3: Pemeliharaan Drainase Wilayah Timur ----------
        UUID drainaseProjectId = UUID.fromString("22222222-2222-2222-2222-222222222203");
        jdbc.update("""
            INSERT INTO projects (
                id, project_code, name, description, location, funding_source,
                budget, contract_value, start_date, end_date,
                publication_status, data_origin, source_reference, verification_note, budget_locked
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'APPROVED', 'SIMULATED_DATA', ?, ?, TRUE)
            """,
                drainaseProjectId,
                "JB-2026-003",
                "Pemeliharaan Drainase dan Saluran Air Wilayah Timur",
                "Normalisasi dan perbaikan saluran drainase di wilayah timur kota untuk mengurangi genangan "
                        + "pada musim hujan, meliputi pembersihan sedimen, perbaikan dinding saluran, dan "
                        + "penggantian tutup saluran yang rusak.",
                "Wilayah Timur Kota Semarang (Multi-Lokasi)",
                "APBD Pemeliharaan Drainase TA 2026",
                new BigDecimal("350000000.00"),
                new BigDecimal("335000000.00"),
                Date.valueOf(LocalDate.of(2026, 2, 1)),
                Date.valueOf(LocalDate.of(2026, 11, 30)),
                "Dokumen anggaran pemeliharaan drainase (data contoh untuk demonstrasi).",
                "Data proyek pada versi demonstrasi ini bersifat simulasi dan bukan catatan kontrak pemerintah yang sebenarnya."
        );
        UUID wiDrainaseA = UUID.fromString("33333333-3333-3333-3333-333333333501");
        UUID wiDrainaseB = UUID.fromString("33333333-3333-3333-3333-333333333502");
        UUID wiDrainaseOther = UUID.fromString("33333333-3333-3333-3333-333333333599");
        workItem(wiDrainaseA, drainaseProjectId, "WI-301", "Normalisasi Saluran Tersumbat",
                "Pembersihan sedimen dan sampah pada saluran drainase utama.",
                "Jalan Arteri Timur, beberapa titik",
                "Normalisasi saluran sepanjang 1,8 km", 1);
        workItem(wiDrainaseB, drainaseProjectId, "WI-302", "Perbaikan Dinding dan Tutup Saluran",
                "Perbaikan struktur dinding saluran serta penggantian tutup saluran yang rusak atau hilang.",
                "Wilayah Timur, beberapa titik",
                "Perbaikan struktural pada 12 titik", 2);
        workItem(wiDrainaseOther, drainaseProjectId, "WI-399", "Lainnya / Belum Diketahui",
                "Pilih ini jika Anda tidak yakin bagian pekerjaannya. Reviewer akan mengarahkannya ke bagian yang tepat.",
                "Seluruh wilayah kerja",
                "Ditentukan reviewer setelah laporan diperiksa", 99);

        // ---------- Proyek ke-4: Pemeliharaan Trotoar Wilayah Selatan ----------
        UUID trotoarProjectId = UUID.fromString("22222222-2222-2222-2222-222222222204");
        jdbc.update("""
            INSERT INTO projects (
                id, project_code, name, description, location, funding_source,
                budget, contract_value, start_date, end_date,
                publication_status, data_origin, source_reference, verification_note, budget_locked
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'APPROVED', 'SIMULATED_DATA', ?, ?, TRUE)
            """,
                trotoarProjectId,
                "JB-2026-004",
                "Pemeliharaan Trotoar dan Fasilitas Pejalan Kaki Wilayah Selatan",
                "Perbaikan ubin trotoar yang rusak, ramp difabel, dan fasilitas pendukung pejalan kaki lainnya "
                        + "di wilayah selatan kota untuk meningkatkan kenyamanan dan aksesibilitas pejalan kaki.",
                "Wilayah Selatan Kota Semarang (Multi-Lokasi)",
                "APBD Pemeliharaan Trotoar TA 2026",
                new BigDecimal("300000000.00"),
                new BigDecimal("285000000.00"),
                Date.valueOf(LocalDate.of(2026, 3, 1)),
                Date.valueOf(LocalDate.of(2026, 10, 31)),
                "Dokumen anggaran pemeliharaan trotoar (data contoh untuk demonstrasi).",
                "Data proyek pada versi demonstrasi ini bersifat simulasi dan bukan catatan kontrak pemerintah yang sebenarnya."
        );
        UUID wiTrotoarA = UUID.fromString("33333333-3333-3333-3333-333333333601");
        UUID wiTrotoarB = UUID.fromString("33333333-3333-3333-3333-333333333602");
        UUID wiTrotoarOther = UUID.fromString("33333333-3333-3333-3333-333333333699");
        workItem(wiTrotoarA, trotoarProjectId, "WI-401", "Perbaikan Ubin Trotoar Rusak",
                "Penggantian ubin trotoar yang pecah, terangkat, atau tidak rata.",
                "Jalan Protokol Selatan, beberapa titik",
                "Penggantian ubin sepanjang 950 m", 1);
        workItem(wiTrotoarB, trotoarProjectId, "WI-402", "Perbaikan Ramp Difabel",
                "Perbaikan ramp akses difabel yang rusak atau tidak sesuai standar.",
                "Wilayah Selatan, beberapa titik",
                "Perbaikan ramp pada 8 titik", 2);
        workItem(wiTrotoarOther, trotoarProjectId, "WI-499", "Lainnya / Belum Diketahui",
                "Pilih ini jika Anda tidak yakin bagian pekerjaannya. Reviewer akan mengarahkannya ke bagian yang tepat.",
                "Seluruh wilayah kerja",
                "Ditentukan reviewer setelah laporan diperiksa", 99);

        // ---------- Proyek ke-5: Pemeliharaan PJU Wilayah Utara ----------
        UUID pjuProjectId = UUID.fromString("22222222-2222-2222-2222-222222222205");
        jdbc.update("""
            INSERT INTO projects (
                id, project_code, name, description, location, funding_source,
                budget, contract_value, start_date, end_date,
                publication_status, data_origin, source_reference, verification_note, budget_locked
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'APPROVED', 'SIMULATED_DATA', ?, ?, TRUE)
            """,
                pjuProjectId,
                "JB-2026-005",
                "Pemeliharaan Penerangan Jalan Umum (PJU) Wilayah Utara",
                "Perbaikan dan penggantian lampu penerangan jalan umum yang mati atau rusak, serta perbaikan "
                        + "tiang PJU di wilayah utara kota untuk meningkatkan keselamatan berkendara pada malam hari.",
                "Wilayah Utara Kota Semarang (Multi-Lokasi)",
                "APBD Pemeliharaan PJU TA 2026",
                new BigDecimal("450000000.00"),
                new BigDecimal("430000000.00"),
                Date.valueOf(LocalDate.of(2026, 1, 15)),
                Date.valueOf(LocalDate.of(2026, 12, 20)),
                "Dokumen anggaran pemeliharaan PJU (data contoh untuk demonstrasi).",
                "Data proyek pada versi demonstrasi ini bersifat simulasi dan bukan catatan kontrak pemerintah yang sebenarnya."
        );
        UUID wiPjuA = UUID.fromString("33333333-3333-3333-3333-333333333701");
        UUID wiPjuB = UUID.fromString("33333333-3333-3333-3333-333333333702");
        UUID wiPjuOther = UUID.fromString("33333333-3333-3333-3333-333333333799");
        workItem(wiPjuA, pjuProjectId, "WI-501", "Perbaikan Lampu Jalan Mati/Rusak",
                "Penggantian unit lampu PJU yang mati atau mengalami kerusakan komponen.",
                "Jalan Arteri Utara, beberapa titik",
                "Penggantian 45 unit lampu PJU", 1);
        workItem(wiPjuB, pjuProjectId, "WI-502", "Perbaikan Tiang PJU",
                "Perbaikan tiang PJU yang miring, keropos, atau rusak.",
                "Wilayah Utara, beberapa titik",
                "Perbaikan tiang pada 10 titik", 2);
        workItem(wiPjuOther, pjuProjectId, "WI-599", "Lainnya / Belum Diketahui",
                "Pilih ini jika Anda tidak yakin bagian pekerjaannya. Reviewer akan mengarahkannya ke bagian yang tepat.",
                "Seluruh wilayah kerja",
                "Ditentukan reviewer setelah laporan diperiksa", 99);

        // ---------- Proyek ke-6: Pemeliharaan Rambu & Marka Jalan Wilayah Pusat ----------
        UUID rambuProjectId = UUID.fromString("22222222-2222-2222-2222-222222222206");
        jdbc.update("""
            INSERT INTO projects (
                id, project_code, name, description, location, funding_source,
                budget, contract_value, start_date, end_date,
                publication_status, data_origin, source_reference, verification_note, budget_locked
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'APPROVED', 'SIMULATED_DATA', ?, ?, TRUE)
            """,
                rambuProjectId,
                "JB-2026-006",
                "Pemeliharaan Rambu dan Marka Jalan Wilayah Pusat",
                "Perbaikan dan penggantian rambu lalu lintas yang rusak atau hilang, serta pengecatan ulang "
                        + "marka jalan yang pudar di wilayah pusat kota untuk menjaga keselamatan dan "
                        + "ketertiban lalu lintas.",
                "Wilayah Pusat Kota Semarang (Multi-Lokasi)",
                "APBD Pemeliharaan Rambu & Marka TA 2026",
                new BigDecimal("250000000.00"),
                new BigDecimal("240000000.00"),
                Date.valueOf(LocalDate.of(2026, 4, 1)),
                Date.valueOf(LocalDate.of(2026, 10, 15)),
                "Dokumen anggaran pemeliharaan rambu dan marka (data contoh untuk demonstrasi).",
                "Data proyek pada versi demonstrasi ini bersifat simulasi dan bukan catatan kontrak pemerintah yang sebenarnya."
        );
        UUID wiRambuA = UUID.fromString("33333333-3333-3333-3333-333333333801");
        UUID wiRambuB = UUID.fromString("33333333-3333-3333-3333-333333333802");
        UUID wiRambuOther = UUID.fromString("33333333-3333-3333-3333-333333333899");
        workItem(wiRambuA, rambuProjectId, "WI-601", "Perbaikan Rambu Rusak/Hilang",
                "Perbaikan atau penggantian rambu lalu lintas yang rusak, tidak terbaca, atau hilang.",
                "Jalan Protokol Pusat, beberapa titik",
                "Penggantian 20 unit rambu lalu lintas", 1);
        workItem(wiRambuB, rambuProjectId, "WI-602", "Pengecatan Ulang Marka Jalan",
                "Pengecatan ulang marka jalan yang mulai memudar atau tidak terlihat jelas.",
                "Wilayah Pusat, beberapa titik",
                "Pengecatan ulang marka sepanjang 3 km", 2);
        workItem(wiRambuOther, rambuProjectId, "WI-699", "Lainnya / Belum Diketahui",
                "Pilih ini jika Anda tidak yakin bagian pekerjaannya. Reviewer akan mengarahkannya ke bagian yang tepat.",
                "Seluruh wilayah kerja",
                "Ditentukan reviewer setelah laporan diperiksa", 99);

        // ---------- Dana tahunan institusi (tahun anggaran 2026) ----------
        // Dibuat di sini (bukan di migrasi V8) karena baris user institusi baru
        // ada setelah DemoDataSeeder berjalan, bukan pada saat migrasi dieksekusi.
        jdbc.update("""
            INSERT INTO institution_funds (id, institution_id, fiscal_year, total_amount)
            VALUES (?, ?, ?, ?)
            """,
                UUID.fromString("55555555-5555-5555-5555-555555555501"),
                institutionId,
                2026,
                new BigDecimal("8000000000.00")
        );

        Instant now = Instant.now();
        Instant t;

        // ---------- JB-001: selesai, perbaikan terbukti ----------
        UUID c1 = UUID.fromString("44444444-4444-4444-4444-444444444401");
        t = now.minus(Duration.ofDays(9));
        submitted(c1, "JB-001", wi1, citizenId,
                "Lapisan aspal mengelupas di KM 02+100 dan membahayakan pengendara motor",
                "Permukaan aspal di KM 02+100 mulai mengelupas dan batu-batu kecil lepas setelah hujan deras dua hari lalu. Beberapa pengendara motor sempat tergelincir karena kerikil di badan jalan.",
                "CLOSED", "APPROVED", true, "RESOLVED_WITH_EVIDENCE",
                "Berdasarkan foto kondisi setelah perbaikan dan berita acara dari dinas, penambalan serta pemadatan ulang pada KM 02+100 sudah dilaksanakan dan sesuai dengan titik yang dilaporkan.",
                t, plusH(t, 120), 0, "foto-km02-100-sebelum.png",
                "Kondisi permukaan aspal yang mengelupas sebelum diperbaiki.", true);
        screen(c1, plusH(t, 6), "Laporan relevan dengan pekerjaan pelapisan ulang dan dilengkapi foto lokasi.");
        forward(c1, plusH(t, 7));
        respond(c1, plusH(t, 30),
                "Tim lapangan sudah meninjau KM 02+100. Penambalan dan pemadatan ulang dijadwalkan dalam dua hari ke depan.", true);
        requestCorrection(c1, plusH(t, 53),
                "Tanggapan konsisten dengan lokasi yang dilaporkan, tetapi belum disertai bukti perbaikan.",
                "Mohon dokumentasi foto sebelum dan sesudah perbaikan pada titik KM 02+100.");
        corrective(c1, plusH(t, 100),
                "Penambalan ulang dan pemadatan permukaan pada KM 02+100 telah selesai dikerjakan. Ruas sudah dibuka kembali untuk lalu lintas.",
                5, "foto-km02-100-setelah.png", "Kondisi setelah penambalan dan pemadatan.", true, plusH(t, 118),
                new BigDecimal("45000000.00"));
        close(c1, plusH(t, 120), "RESOLVED_WITH_EVIDENCE",
                "Foto sebelum dan sesudah perbaikan menunjukkan penanganan pada titik yang dilaporkan.");

        // ---------- JB-002: menunggu tindakan korektif ----------
        UUID c2 = UUID.fromString("44444444-4444-4444-4444-444444444402");
        t = now.minus(Duration.ofDays(6));
        submitted(c2, "JB-002", wi2, budiId,
                "Lubang dan genangan air di KM 04+350 belum tertangani merata",
                "Lubang di badan jalan sudah ditambal sebagian, tetapi sisi kiri masih amblas sekitar 10 cm dan air menggenang setiap hujan. Mohon dicek kembali karena sangat berbahaya bagi pengendara motor di malam hari.",
                "CORRECTION", "APPROVED", true, null, null,
                t, null, 1, "foto-lubang-km04-350.png",
                "Lubang dengan genangan air di sisi kiri badan jalan.", true);
        screen(c2, plusH(t, 5), "Laporan relevan dengan pekerjaan penambalan lubang.");
        forward(c2, plusH(t, 6));
        respond(c2, plusH(t, 28),
                "Titik KM 04+350 sudah masuk daftar penanganan. Penambalan dijadwalkan pekan depan setelah material aspal tersedia.", false);
        requestCorrection(c2, plusH(t, 50),
                "Tanggapan masih berupa rencana kerja dan belum ada bukti pelaksanaan pada titik yang dilaporkan.",
                "Mohon dokumentasi pelaksanaan perbaikan di KM 04+350, termasuk penanganan genangan di sisi kiri.");

        // ---------- JB-003: menunggu tanggapan dinas ----------
        UUID c3 = UUID.fromString("44444444-4444-4444-4444-444444444403");
        t = now.minus(Duration.ofDays(4));
        submitted(c3, "JB-003", wi3, sitiId,
                "Saluran drainase di KM 03+100 dangkal dan tersumbat lumpur",
                "Saluran di sisi kiri jalan penuh lumpur dan sampah sehingga air hujan meluap ke badan jalan. Aspal di dekatnya cepat rusak karena terus tergenang.",
                "WAITING_INSTITUTION", "APPROVED", true, null, null,
                t, null, 2, "foto-drainase-km03-100.png",
                "Saluran drainase yang dangkal dan penuh endapan.", true);
        screen(c3, plusH(t, 4), "Laporan relevan dengan pekerjaan perbaikan drainase.");
        forward(c3, plusH(t, 5));

        // ---------- JB-004: reviewer meminta informasi tambahan ----------
        UUID c4 = UUID.fromString("44444444-4444-4444-4444-444444444404");
        t = now.minus(Duration.ofDays(3));
        submitted(c4, "JB-004", wi1, citizenId,
                "Batas pelapisan ulang di sekitar simpang KM 01+500 tidak rata",
                "Pelapisan ulang berhenti sebelum simpang sehingga ada beda tinggi sekitar 3 cm yang membuat motor oleng saat melintas. Saya belum yakin apakah ini bagian dari pekerjaan yang sedang berjalan.",
                "NEEDS_INFO", "PENDING", false, null, null,
                t, null, 3, "foto-simpang-km01-500.png",
                "Foto simpang dari jarak dekat.", false);
        jdbc.update("""
            INSERT INTO information_requests (id, case_id, requested_by, request_text, status, requested_at)
            VALUES (?, ?, ?, ?, 'PENDING', ?)
            """, UUID.randomUUID(), c4, reviewerId,
                "Mohon unggah foto dari sudut yang lebih lebar yang memperlihatkan patok kilometer atau bangunan di sekitar simpang, supaya titik pastinya bisa dipastikan.",
                ts(plusH(t, 8)));
        event(c4, reviewerId, "INFORMATION_REQUESTED", "Reviewer meminta informasi tambahan kepada pelapor.", "SCREENING", "NEEDS_INFO", "PUBLIC", plusH(t, 8));

        // ---------- JB-005: baru masuk ----------
        UUID c5 = UUID.fromString("44444444-4444-4444-4444-444444444405");
        t = now.minus(Duration.ofDays(1));
        submitted(c5, "JB-005", wi2, budiId,
                "Retak rambut memanjang di bahu jalan KM 04+800",
                "Retakan halus memanjang di tepi perkerasan sekitar 30 meter. Belum berlubang, tetapi dikhawatirkan melebar saat musim hujan.",
                "SCREENING", "PENDING", false, null, null,
                t, null, 4, "foto-retak-km04-800.png",
                "Retak rambut di tepi perkerasan.", false);

        // ---------- JB-006: dinas melaporkan perbaikan selesai, menunggu reviewer ----------
        UUID c6 = UUID.fromString("44444444-4444-4444-4444-444444444406");
        t = now.minus(Duration.ofDays(7));
        submitted(c6, "JB-006", wi2, sitiId,
                "Jalan amblas di KM 04+620 membuat kendaraan terguncang",
                "Ada bagian jalan yang amblas sekitar 8 cm sepanjang kurang lebih 6 meter. Kendaraan roda dua sering oleng saat melewatinya, terutama pada malam hari.",
                "IN_REVIEW", "APPROVED", true, null, null,
                t, null, 1, "foto-amblas-km04-620.png",
                "Bagian jalan yang amblas di KM 04+620.", true);
        screen(c6, plusH(t, 5), "Laporan relevan dan lokasi sesuai dengan segmen pekerjaan.");
        forward(c6, plusH(t, 6));
        respond(c6, plusH(t, 26),
                "Tim lapangan sudah memeriksa KM 04+620 dan menemukan penurunan akibat tanah dasar yang jenuh air. Perbaikan dimulai dengan penggantian lapisan dasar.", true);
        requestCorrection(c6, plusH(t, 48),
                "Tanggapan menjelaskan penyebab, namun pelaksanaan perbaikan belum terdokumentasi.",
                "Mohon bukti foto pelaksanaan penggantian lapisan dasar dan pelapisan ulang di KM 04+620.");
        corrective(c6, plusH(t, 120),
                "Perbaikan KM 04+620 selesai. Lapisan dasar diganti, dipadatkan, lalu permukaan dilapis ulang. Ruas sudah dapat dilalui.",
                5, "foto-km04-620-setelah-perbaikan.png",
                "Kondisi setelah penggantian lapisan dasar dan pelapisan ulang.", false, null);

        // ---------- JB-007: selesai dengan keterbatasan ----------
        UUID c7 = UUID.fromString("44444444-4444-4444-4444-444444444407");
        t = now.minus(Duration.ofDays(13));
        submitted(c7, "JB-007", wi3, budiId,
                "Penutup saluran beton di KM 02+450 pecah dan membahayakan pejalan kaki",
                "Dua panel penutup saluran di tepi jalan retak dan salah satunya amblas. Pejalan kaki dan anak sekolah melewati jalur ini setiap hari.",
                "CLOSED", "APPROVED", true, "RESOLVED_WITH_LIMITATIONS",
                "Dua panel penutup saluran telah diganti. Penggantian panel pada segmen berikutnya dijadwalkan pada tahap pekerjaan selanjutnya sesuai keterangan dinas.",
                t, plusH(t, 140), 2, "foto-penutup-saluran-km02-450.png",
                "Penutup saluran yang pecah dan amblas.", true);
        screen(c7, plusH(t, 4), "Laporan relevan dengan pekerjaan perbaikan drainase.");
        forward(c7, plusH(t, 5));
        respond(c7, plusH(t, 29),
                "Kerusakan penutup saluran di KM 02+450 sudah kami cek. Panel yang amblas akan diganti lebih dulu.", true);
        requestCorrection(c7, plusH(t, 60),
                "Tanggapan menyebut penggantian, tetapi belum ada bukti pelaksanaan.",
                "Mohon bukti foto penggantian panel penutup saluran di KM 02+450.");
        corrective(c7, plusH(t, 120),
                "Dua panel penutup saluran di KM 02+450 sudah diganti dengan panel beton baru. Panel di segmen berikutnya menunggu tahap pekerjaan selanjutnya.",
                5, "foto-penutup-saluran-baru.png", "Penutup saluran yang sudah diganti.", true, plusH(t, 138),
                new BigDecimal("18500000.00"));
        close(c7, plusH(t, 140), "RESOLVED_WITH_LIMITATIONS",
                "Penggantian dua panel terbukti, namun masih ada segmen lain yang belum ditangani.");

        // ---------- JB-008: sedang diperiksa reviewer (belum diteruskan) ----------
        UUID c8 = UUID.fromString("44444444-4444-4444-4444-444444444408");
        t = now.minus(Duration.ofDays(2));
        submitted(c8, "JB-008", wi1, budiId,
                "Marka jalan memudar dan hampir tidak terlihat pada malam hari (KM 03+300)",
                "Marka tengah dan marka tepi di sekitar KM 03+300 sudah sangat pudar. Saat hujan malam hari, pengendara sulit melihat batas jalur.",
                "IN_REVIEW", "PENDING", false, null, null,
                t, null, 3, "foto-marka-km03-300.png",
                "Marka jalan yang memudar.", false);
        review(c8, "Pemeriksaan awal kelengkapan dan relevansi laporan.",
                "Laporan relevan; sedang dicocokkan dengan lingkup pekerjaan pelapisan ulang sebelum diteruskan ke dinas.",
                "Cocokkan dengan lingkup pekerjaan", plusH(t, 7));
        event(c8, reviewerId, "CASE_SCREENED", "Reviewer memeriksa laporan lebih lanjut.", "SCREENING", "IN_REVIEW", "PUBLIC", plusH(t, 7));

        // ---------- JB-009: ditutup, bukti tidak memadai ----------
        UUID c9 = UUID.fromString("44444444-4444-4444-4444-444444444409");
        t = now.minus(Duration.ofDays(11));
        submitted(c9, "JB-009", wiOther, sitiId,
                "Rambu peringatan di KM 03+750 roboh dan menutupi sebagian bahu jalan",
                "Tiang rambu peringatan tikungan roboh entah sejak kapan dan sekarang melintang sebagian di bahu jalan. Saya tidak yakin ini termasuk pekerjaan jalan, drainase, atau bukan keduanya, jadi saya laporkan saja.",
                "CLOSED", "APPROVED", true, "INSUFFICIENT_EVIDENCE",
                "Foto yang tersedia terlalu jauh dan buram sehingga posisi rambu serta tingkat bahayanya tidak bisa dipastikan. Pelapor tidak merespons permintaan foto tambahan.",
                t, plusH(t, 96), 2, "foto-rambu-km03-750.png",
                "Foto rambu roboh diambil dari kejauhan, kurang jelas.", true);
        screen(c9, plusH(t, 6), "Laporan relevan untuk ditindaklanjuti walau kategori pekerjaannya belum jelas.");
        forward(c9, plusH(t, 7));
        respond(c9, plusH(t, 30),
                "Tim belum menemukan titik persis yang dimaksud karena foto yang tersedia kurang jelas. Mohon koordinat atau foto tambahan dari pelapor.", false);
        requestCorrection(c9, plusH(t, 52),
                "Tanggapan dinas menyebut lokasi belum bisa dipastikan dan foto pelapor tidak cukup detail.",
                "Mohon dinas tetap melakukan peninjauan lapangan di sekitar KM 03+750 walau foto terbatas, dan laporkan hasilnya.");
        corrective(c9, plusH(t, 90),
                "Tim sudah menyisir KM 03+740 sampai KM 03+760 tetapi tidak menemukan rambu roboh yang sesuai deskripsi. Perlu konfirmasi ulang dari pelapor sebelum bisa ditindaklanjuti lebih jauh.",
                4, "foto-km03-750-peninjauan.png", "Kondisi bahu jalan saat peninjauan, tidak ditemukan rambu roboh.", true, plusH(t, 94),
                new BigDecimal("3200000.00"));
        close(c9, plusH(t, 96), "INSUFFICIENT_EVIDENCE",
                "Foto yang tersedia terlalu jauh dan buram sehingga posisi rambu serta tingkat bahayanya tidak bisa dipastikan. Pelapor tidak merespons permintaan foto tambahan.");

        // ---------- JB-010: baru masuk, menunggu screening ----------
        UUID c10 = UUID.fromString("44444444-4444-4444-4444-444444444410");
        t = now.minus(Duration.ofHours(12));
        submitted(c10, "JB-010", wi3, citizenId,
                "Air menggenang di dekat jembatan KM 04+050 setiap hujan deras",
                "Saluran di dekat jembatan tidak mampu menampung air saat hujan deras, sehingga genangan naik sampai ke badan jalan dan sempat membuat motor mogok. Sudah terjadi tiga kali dalam sebulan terakhir.",
                "SCREENING", "PENDING", false, null, null,
                t, null, 0, "foto-genangan-km04-050.png",
                "Genangan air di badan jalan dekat jembatan.", false);
    }

    // -------------------------------------------------------------- alur kasus

    private void submitted(UUID c, String number, UUID workItemId, UUID reporter, String title, String description,
                           String status, String publication, boolean forwarded, String outcome, String closure,
                           Instant t, Instant closedAt, int photoType, String photoName, String photoDescription,
                           boolean photoPublic) throws Exception {
        insertCase(c, number, workItemId, reporter, forwarded, title, description, status, publication,
                outcome, closure, t, closedAt);
        event(c, reporter, "CASE_SUBMITTED", "Laporan warga dikirimkan.", null, "SCREENING", "PUBLIC", t);
        evidence(c, reporter, "CITIZEN_SUBMITTED", photoName, "image/png", roadPhoto(photoType, number.hashCode()),
                photoDescription, photoPublic, plusH(t, 0).plus(Duration.ofMinutes(5)));
    }

    private void screen(UUID c, Instant at, String finding) {
        review(c, "Pemeriksaan awal kelengkapan dan relevansi laporan.", finding, "Teruskan ke dinas terkait", at);
        event(c, reviewerId, "CASE_SCREENED", "Reviewer menyelesaikan pemeriksaan awal laporan.", "SCREENING", "SCREENING", "PUBLIC", at);
    }

    private void forward(UUID c, Instant at) {
        review(c, "Penerusan laporan ke dinas penanggung jawab.", "Dokumentasi memadai untuk diteruskan.",
                "Menunggu tanggapan dinas", at);
        event(c, reviewerId, "CASE_FORWARDED", "Laporan lolos pemeriksaan awal dan diteruskan ke dinas terkait.",
                "SCREENING", "WAITING_INSTITUTION", "PUBLIC", at);
    }

    private void respond(UUID c, Instant at, String text, boolean withDocument) throws Exception {
        if (withDocument) {
            evidence(c, institutionId, "INSTITUTION_SUBMITTED", "berita-acara-peninjauan.pdf", "application/pdf", DEMO_PDF,
                    "Berita acara peninjauan lapangan.", true, plusH(at, -1));
        }
        response(c, text, true, at);
        event(c, institutionId, "INSTITUTION_RESPONDED", "Dinas menyampaikan tanggapan atas laporan.",
                "WAITING_INSTITUTION", "IN_REVIEW", "PUBLIC", at);
    }

    private void requestCorrection(UUID c, Instant at, String findings, String request) {
        review(c, "Pemeriksaan tanggapan dinas.", findings, "Minta tindakan korektif", at);
        event(c, reviewerId, "REVIEW_RECORDED", "Reviewer mencatat hasil pemeriksaan tanggapan dinas.",
                "IN_REVIEW", "IN_REVIEW", "PRIVATE", at);
        review(c, "Permintaan tindakan korektif kepada dinas.", request,
                "Menunggu tindakan korektif dan bukti dari dinas", plusH(at, 1));
        event(c, reviewerId, "CORRECTION_REQUESTED", "Reviewer meminta tindakan korektif dan bukti tindak lanjut dari dinas.",
                "IN_REVIEW", "CORRECTION", "PUBLIC", plusH(at, 1));
    }

    private void corrective(UUID c, Instant at, String text, int photoType, String photoName, String photoDescription,
                            boolean published, Instant reviewedAt) throws Exception {
        corrective(c, at, text, photoType, photoName, photoDescription, published, reviewedAt, null);
    }

    private void corrective(UUID c, Instant at, String text, int photoType, String photoName, String photoDescription,
                            boolean published, Instant reviewedAt, BigDecimal actualCost) throws Exception {
        UUID followUp = evidence(c, institutionId, "INSTITUTION_SUBMITTED", photoName, "image/png",
                roadPhoto(photoType, photoName.hashCode()), photoDescription, published, plusH(at, -1));
        resolution(c, text, followUp, published, at, reviewedAt, actualCost);
        event(c, institutionId, "CORRECTIVE_ACTION_SUBMITTED", "Dinas menyampaikan laporan tindakan korektif dan bukti tindak lanjut.",
                "CORRECTION", "IN_REVIEW", "PUBLIC", at);
    }

    private void close(UUID c, Instant at, String outcome, String finding) {
        String outcomeLabel = com.jalanbukti.casework.domain.ClosureOutcome.valueOf(outcome).label();
        review(c, "Pemeriksaan tanggapan dan bukti tindak lanjut dinas.", finding,
                "Kasus dapat ditutup dengan hasil " + outcomeLabel + ".", plusH(at, -1));
        event(c, reviewerId, "CASE_CLOSED", "Kasus ditutup dengan hasil: " + outcomeLabel + ".",
                "IN_REVIEW", "CLOSED", "PUBLIC", at);
    }

    // ------------------------------------------------------------------ helpers

    private void workItem(UUID id, UUID projectId, String code, String name, String description,
                          String location, String scope, int order) {
        jdbc.update("""
            INSERT INTO work_items (id, project_id, code, name, description, location_description, planned_scope, display_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, id, projectId, code, name, description, location, scope, order);
    }

    private void insertCase(UUID id, String number, UUID workItemId, UUID reporterId, boolean forwarded,
                            String title, String description, String status, String publication,
                            String outcome, String closureReason, Instant createdAt, Instant closedAt) {
        jdbc.update("""
            INSERT INTO cases (id, case_number, project_id, work_item_id, reporter_id, institution_id,
                               title, description, status, publication_status, outcome, closure_reason,
                               created_at, updated_at, closed_at)
            VALUES (?, ?, ?, ?, ?, CAST(? AS uuid), ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
                id, number, projectId, workItemId, reporterId, institutionId.toString(),
                title, description, status, publication, outcome, closureReason,
                ts(createdAt), ts(closedAt != null ? closedAt : createdAt), closedAt != null ? ts(closedAt) : null);

        String[] location = DEMO_LOCATIONS.get(number);
        if (location != null) {
            jdbc.update(
                    "UPDATE cases SET latitude = ?, longitude = ?, location_text = ? WHERE id = ?",
                    Double.parseDouble(location[0]), Double.parseDouble(location[1]), location[2], id);
        }

        if ("APPROVED".equals(publication)) {
            decision("CASE", id, createdAt.plus(Duration.ofHours(1)), "Laporan memenuhi syarat untuk dipublikasikan.");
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
            decision("INSTITUTION_RESPONSE", id, at.plus(Duration.ofMinutes(30)), "Tanggapan layak dipublikasikan.");
        }
        return id;
    }

    private UUID resolution(UUID caseId, String description, UUID followUpEvidenceId,
                            boolean published, Instant at, Instant reviewedAt, BigDecimal actualCost) {
        UUID id = UUID.randomUUID();
        jdbc.update("""
            INSERT INTO resolutions (id, case_id, institution_user_id, description, follow_up_evidence_id,
                                     visibility, publication_status, submitted_at, reviewed_at, actual_cost)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, id, caseId, institutionId, description, followUpEvidenceId,
                published ? "PUBLIC" : "PRIVATE", published ? "APPROVED" : "PENDING",
                ts(at), reviewedAt != null ? ts(reviewedAt) : null, actualCost);
        if (published) {
            decision("RESOLUTION", id, at.plus(Duration.ofMinutes(30)), "Tindak lanjut layak dipublikasikan.");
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
            decision("EVIDENCE", id, at.plus(Duration.ofMinutes(30)), "Bukti relevan dan aman untuk dipublikasikan.");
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

    /** Foto ilustrasi kondisi jalan buatan sendiri (tanpa teks/font). tipe: 0=aspal mengelupas, 1=lubang+genangan, 2=drainase tersumbat, 3=pandangan lebar+batas segmen,
     -  4=retak rambut di bahu, 5=hasil perbaikan (tambalan baru) */
    private static byte[] roadPhoto(int type, long seed) throws IOException {
        final int w = 800;
        final int h = 520;
        final double horizon = h * 0.36;
        final double slope = 1.55;
        final double cx = w * 0.5 + (noise(1, 1, seed) - 0.5) * 40;
        double[][][] px = new double[h][w][3];

        // retakan digambar ke mask lebih dulu
        boolean[][] crack = new boolean[h][w];
        if (type == 4) {
            java.util.Random r = new java.util.Random(seed);
            for (int k = 0; k < 3; k++) {
                double off = 0.05 + 0.05 * k;
                double wob = 0;
                for (int y = (int) horizon + 30; y < h; y++) {
                    double dy = y - horizon;
                    wob += (r.nextDouble() - 0.5) * 1.6;
                    wob *= 0.96;
                    int x = (int) (cx + dy * slope * (1 - off) + wob * (1 + dy / 120.0));
                    for (int t = 0; t < 2; t++) {
                        if (x + t >= 0 && x + t < w) crack[y][x + t] = true;
                    }
                    if (r.nextDouble() < 0.016) {
                        int bx = x;
                        int len = 6 + r.nextInt(14);
                        int dir = r.nextBoolean() ? -1 : 1;
                        for (int s = 0; s < len; s++) {
                            bx += dir;
                            int by = y + (int) (s * 0.4);
                            if (bx >= 0 && bx < w && by < h) crack[by][bx] = true;
                        }
                    }
                }
            }
        }

        for (int y = 0; y < h; y++) {
            for (int x = 0; x < w; x++) {
                double r, g, b;
                if (y < horizon) {
                    double t = y / horizon;
                    double cloud = smooth(x / 90.0, y / 40.0, seed + 7);
                    r = 150 + 70 * t + cloud * 35;
                    g = 188 + 45 * t + cloud * 28;
                    b = 228 + 20 * t + cloud * 18;
                    if (y > horizon - 16) {
                        double tree = smooth(x / 14.0, 0, seed + 3);
                        double mix = Math.min(1.0, (y - (horizon - 16 - tree * 10)) / 10.0);
                        if (mix > 0) {
                            r = r * (1 - mix) + 52 * mix;
                            g = g * (1 - mix) + 86 * mix;
                            b = b * (1 - mix) + 46 * mix;
                        }
                    }
                } else {
                    double dy = y - horizon;
                    double hw = dy * slope;
                    double eL = cx - hw;
                    double eR = cx + hw;
                    double n = noise(x, y, seed);
                    double blot = smooth(x / 35.0, y / 22.0, seed + 11);
                    if (x < eL - 2 || x > eR + 2) {
                        // bahu: rumput + tanah
                        double gm = smooth(x / 24.0, y / 16.0, seed + 5);
                        double dist = Math.min(Math.abs(x - eL), Math.abs(x - eR));
                        double gravel = Math.max(0, 1 - dist / (28 + dy * 0.12));
                        r = 74 + gm * 40 + n * 18 + gravel * 70;
                        g = 112 + gm * 34 + n * 16 + gravel * 40;
                        b = 54 + gm * 20 + n * 12 + gravel * 20;
                    } else {
                        double base = 76 + blot * 14 + n * 22 - 14 * Math.min(1, dy / 80.0) * 0 + (1 - Math.min(1, dy / 260.0)) * 18;
                        r = base;
                        g = base;
                        b = base + 3;
                        // marka tepi
                        double edgeW = 2 + dy * 0.012;
                        if (Math.abs(x - eL - 10 - dy * 0.03) < edgeW || Math.abs(x - eR + 10 + dy * 0.03) < edgeW) {
                            double s = 200 + n * 40;
                            if (type == 3) s -= 70;
                            r = s; g = s; b = s - 6;
                        }
                        // marka tengah putus-putus
                        double u = 380.0 / (dy + 8);
                        if (Math.abs(x - cx) < 1.5 + dy * 0.009 && ((int) u) % 2 == 0) {
                            double s = 215 + n * 30;
                            if (type == 3) s -= 60;
                            r = s; g = s - 6; b = s - 70;
                        }
                    }
                    px[y][x][0] = r; px[y][x][1] = g; px[y][x][2] = b;
                    applyDefect(px[y][x], type, x, y, dy, hw, cx, eL, eR, h, w, seed, crack);
                    continue;
                }
                px[y][x][0] = r; px[y][x][1] = g; px[y][x][2] = b;
            }
        }

        // blur ringan 3x3 supaya tidak terlalu tajam
        BufferedImage img = new BufferedImage(w, h, BufferedImage.TYPE_INT_RGB);
        for (int y = 0; y < h; y++) {
            for (int x = 0; x < w; x++) {
                double sr = 0, sg = 0, sb = 0, c = 0;
                for (int dy2 = -1; dy2 <= 1; dy2++) {
                    for (int dx2 = -1; dx2 <= 1; dx2++) {
                        int yy = Math.min(h - 1, Math.max(0, y + dy2));
                        int xx = Math.min(w - 1, Math.max(0, x + dx2));
                        double wgt = (dx2 == 0 && dy2 == 0) ? 3 : 1;
                        sr += px[yy][xx][0] * wgt; sg += px[yy][xx][1] * wgt; sb += px[yy][xx][2] * wgt; c += wgt;
                    }
                }
                // vinyet halus
                double vx = (x - w / 2.0) / (w / 2.0), vy = (y - h / 2.0) / (h / 2.0);
                double vig = 1 - 0.18 * (vx * vx + vy * vy) / 2;
                img.setRGB(x, y, rgb(sr / c * vig, sg / c * vig, sb / c * vig));
            }
        }
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(img, "png", out);
        return out.toByteArray();
    }

    private static void applyDefect(double[] p, int type, int x, int y, double dy, double hw, double cx,
                                    double eL, double eR, int h, int w, long seed, boolean[][] crack) {
        double n = noise(x + 31, y + 17, seed);
        switch (type) {
            case 0 -> {
                double ex = (x - (cx - 70)) / 230.0, ey = (y - h * 0.80) / 95.0;
                double d = ex * ex + ey * ey;
                if (d < 1) {
                    double prob = 0.55 * (1 - d);
                    if (n > 1 - prob) { double s = 150 + noise(x, y + 5, seed) * 50; p[0] = s; p[1] = s; p[2] = s - 4; }
                    else if (n < prob * 0.35) { p[0] *= 0.55; p[1] *= 0.55; p[2] *= 0.55; }
                }
            }
            case 1 -> {
                pothole(p, x, y, cx - 55, h * 0.80, 135, 52, seed, true);
                pothole(p, x, y, cx + 170, h * 0.66, 48, 17, seed + 9, false);
            }
            case 2 -> {
                double chL = eL - 0.30 * dy - 6;
                double chR = eL - 2;
                if (dy > 30 && x > chL && x < chR) {
                    double rel = (x - chL) / Math.max(1, chR - chL);
                    double concrete = 150 + n * 26;
                    if (rel > 0.12 && rel < 0.88) {
                        double silt = smooth(x / 18.0, y / 10.0, seed + 21);
                        double s = 0.55 + silt * 0.45;
                        p[0] = 92 * s + n * 20; p[1] = 74 * s + n * 16; p[2] = 48 * s + n * 10;
                        if (n > 0.965) { p[0] = 190; p[1] = 190; p[2] = 185; } // sampah
                        if (n < 0.02) { p[0] = 70; p[1] = 120; p[2] = 60; }    // rumput liar
                    } else {
                        p[0] = concrete; p[1] = concrete; p[2] = concrete - 4;
                    }
                }
                // genangan di tepi aspal
                if (dy > 90 && x > eL && x < eL + 0.12 * dy && noise(x / 6, y / 6, seed) > 0.35) {
                    p[0] = p[0] * 0.55 + 100 * 0.45; p[1] = p[1] * 0.55 + 112 * 0.45; p[2] = p[2] * 0.55 + 120 * 0.45;
                }
            }
            case 3 -> {
                // batas segmen: bagian bawah aspal baru (lebih gelap), atas aspal lama
                double yb = h * 0.60;
                if (x > eL && x < eR) {
                    if (y > yb) { p[0] *= 0.78; p[1] *= 0.78; p[2] *= 0.78; }
                    else if (y > yb - 5 && y <= yb) { p[0] = 128; p[1] = 128; p[2] = 126; }
                }
                // patok kilometer
                double postX = cx + (h * 0.55 - h * 0.36) * 1.55 + 55;
                if (y > h * 0.46 && y < h * 0.46 + 78 && x > postX && x < postX + 15) {
                    p[0] = 238; p[1] = 238; p[2] = 232;
                    if (y < h * 0.46 + 24) { p[0] = 205; p[1] = 42; p[2] = 42; }
                }
            }
            case 4 -> {
                if (crack[y][x]) { p[0] = 22; p[1] = 22; p[2] = 24; }
                else if (x > 0 && crack[y][x - 1]) { p[0] *= 0.7; p[1] *= 0.7; p[2] *= 0.7; }
            }
            case 5 -> {
                double y0 = h * 0.66, y1 = h * 0.90;
                double l = cx - 0.55 * (y0 - 160) - 40 - (y - y0) * 0.35;
                double rgt = cx + 150 + (y - y0) * 0.45;
                if (y > y0 && y < y1 && x > l && x < rgt) {
                    double s = 34 + n * 14;
                    p[0] = s; p[1] = s; p[2] = s + 3;
                    if (Math.abs(y - y0) < 3 || Math.abs(y - y1) < 3 || Math.abs(x - l) < 3 || Math.abs(x - rgt) < 3) {
                        p[0] = 95; p[1] = 95; p[2] = 95;
                    }
                }
            }
            default -> { }
        }
    }

    private static void pothole(double[] p, int x, int y, double cx, double cy, double rx, double ry, long seed, boolean water) {
        double ex = (x - cx) / rx, ey = (y - cy) / ry;
        double wob = 1 + (smooth(x / 12.0, y / 9.0, seed) - 0.5) * 0.35;
        double d = Math.sqrt(ex * ex + ey * ey) * wob;
        if (d < 1.0) {
            double depth = 1 - d;
            double s = 30 + depth * -8 + noise(x, y, seed) * 14;
            p[0] = s + 8; p[1] = s + 4; p[2] = s;
            if (water && ey < 0.1) {
                double mix = 0.75 * (1 - Math.abs(ey) * 1.2);
                p[0] = p[0] * (1 - mix) + 138 * mix;
                p[1] = p[1] * (1 - mix) + 156 * mix;
                p[2] = p[2] * (1 - mix) + 172 * mix;
            }
        } else if (d < 1.22) {
            double t = (d - 1.0) / 0.22;
            double s = 120 - t * 45 + noise(x, y + 3, seed) * 40;
            double mix = 1 - t;
            p[0] = p[0] * (1 - mix) + s * mix;
            p[1] = p[1] * (1 - mix) + s * mix;
            p[2] = p[2] * (1 - mix) + (s - 6) * mix;
        }
    }

    private static int rgb(double r, double g, double b) {
        int ri = (int) Math.max(0, Math.min(255, r));
        int gi = (int) Math.max(0, Math.min(255, g));
        int bi = (int) Math.max(0, Math.min(255, b));
        return (ri << 16) | (gi << 8) | bi;
    }

    private static double noise(int x, int y, long seed) {
        long h = x * 374761393L + y * 668265263L + seed * 1442695041L;
        h = (h ^ (h >>> 13)) * 1274126177L;
        h = h ^ (h >>> 16);
        return (h & 0xFFFF) / 65536.0;
    }

    private static double smooth(double x, double y, long seed) {
        int x0 = (int) Math.floor(x), y0 = (int) Math.floor(y);
        double fx = x - x0, fy = y - y0;
        fx = fx * fx * (3 - 2 * fx);
        fy = fy * fy * (3 - 2 * fy);
        double a = noise(x0, y0, seed), b = noise(x0 + 1, y0, seed);
        double c = noise(x0, y0 + 1, seed), d = noise(x0 + 1, y0 + 1, seed);
        return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
    }

}