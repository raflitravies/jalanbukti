import Link from "next/link";

export default function HomePage() {
  return (
      <div className="space-y-10">
        <section className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900">
            Civic Tech • Evidence-to-Claim Traceability
          </div>
          <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Menghubungkan Klaim Pekerjaan Jalan, Bukti Lapangan, dan Tindak Lanjut dalam Satu Jejak Terbuka
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            JalanBukti mendokumentasikan hubungan antara proyek, item pekerjaan, bukti warga,
            tanggapan institusi, pemeriksaan proses, serta bukti tindak lanjut korektif agar
            publik dapat menelusuri status penyelesaian secara objektif.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
                href="/projects"
                className="rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Lihat Proyek Pemeliharaan Jalan
            </Link>
            <Link
                href="/login"
                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Jalankan Simulasi Workflow (Akun Demo)
            </Link>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
            <span className="rounded bg-blue-900 px-2 py-0.5 text-[11px] font-bold text-white">
              REAL PUBLIC SOURCE — KONTEKS LAMPUNG
            </span>
              <span className="text-[11px] text-slate-500">Ref. Publik 2024–2026</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Latar Belakang Tata Kelola Infrastruktur Jalan di Lampung
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Berdasarkan publikasi Kementerian PUPR / BPS dan laporan pengawasan layanan publik
              Ombudsman RI Perwakilan Provinsi Lampung, kemantapan jalan provinsi serta tindak lanjut
              pengaduan pemeliharaan jalan menjadi isu strategis daerah. Kanal pengaduan konvensional
              umumnya berhenti pada jawaban administratif tanpa menautkan bukti lapangan ke item
              pekerjaan spesifik dan bukti perbaikan pasca-tanggapan.
            </p>
            <p className="text-[11px] text-slate-500">
              Catatan: Statistik dan konteks wilayah bersumber dari publikasi resmi terkait Provinsi Lampung,
              sedangkan seluruh proyek, nilai kontrak, dan kasus pada demo ini berlabel SIMULATED DATA.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
            GOVERNANCE & PRODUCT BOUNDARY
          </span>
            <h2 className="text-lg font-bold text-slate-900">
              Bukan Lembaga Audit atau Penegak Hukum
            </h2>
            <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
              <li>Tidak menetapkan kesalahan hukum atau menyatakan korupsi.</li>
              <li>Tidak menyertifikasi mutu teknis konstruksi hanya dari foto.</li>
              <li>Memisahkan tanggapan institusi dari hasil pemeriksaan reviewer.</li>
              <li>Tanggapan institusi tidak otomatis menutup kasus tanpa pemeriksaan.</li>
              <li>Checksum SHA-256 menjamin integritas file pasca-unggah, bukan keaslian lokasi/waktu pengambilan foto.</li>
            </ul>
          </div>
        </section>
      </div>
  );
}