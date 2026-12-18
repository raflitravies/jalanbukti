# PantauPublik - Public Infrastructure Evidence & Accountability Platform

Platform transparansi dan keterlacakan bukti pemeliharaan infrastruktur publik yang menghubungkan **Proyek → Item Pekerjaan → Klaim Warga → Bukti Lapangan → Tanggapan Institusi → Pemeriksaan → Tindakan Korektif → Public Accountability Timeline**.

> **Disclaimer Demonstrasi:** Seluruh data proyek (`JB-SIM-001`), kasus (`JB-001`–`JB-005`), akun pengguna, dan tanggapan institusi dalam repositori dan aplikasi demo ini adalah **data simulasi** untuk demonstrasi kompetisi TECHCOMFEST 2027, bukan catatan audit atau dokumen resmi pemerintah.

## Arsitektur & Tech Stack

- **Arsitektur:** Modular Monolith (`identity`, `project`, `evidence`, `casework`, `review`, `resolution`, `disclosure`, `admin`, `shared`)
- **Backend:** Java 25, Spring Boot 3.5.8, Spring Security (JWT HttpOnly Cookie + CSRF), Spring Data JPA, Flyway
- **Database & Object Storage:** PostgreSQL 17 / Supabase PostgreSQL + Supabase Storage
- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, API Rewrite Proxy

## Menjalankan Secara Lokal

1. **Jalankan PostgreSQL (Docker):**
   ```powershell
   cd infrastructure
   docker compose up -d
