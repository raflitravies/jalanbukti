-- Dana tahunan institusi (1 pool aktif per institusi per tahun anggaran) dan
-- penguncian alokasi anggaran per proyek, serta pencatatan biaya realisasi
-- perbaikan (actual_cost) pada setiap resolusi/konfirmasi penyelesaian.

CREATE TABLE institution_funds (
    id              UUID PRIMARY KEY,
    institution_id  UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    fiscal_year     INTEGER NOT NULL,
    total_amount    NUMERIC(18, 2) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (institution_id, fiscal_year)
);

ALTER TABLE projects
    ADD COLUMN budget_locked BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE resolutions
    ADD COLUMN actual_cost NUMERIC(18, 2);

-- Catatan: tidak ada seed data di migrasi ini. Migrasi berjalan sebelum
-- DemoDataSeeder mengisi data runtime (users, projects, dll.), jadi insert
-- institution_funds dengan FK ke users(id) tidak bisa dilakukan di sini —
-- dilakukan langsung di DemoDataSeeder bersamaan dengan pembuatan user
-- institusi demo dan penguncian budget_locked kedua proyek demo.
