import { PublicNav } from "@/components/public-nav";
import { Card, Icon } from "@/components/ui";

const FLOW = [
  "Laporan Warga",
  "Screening",
  "Tanggapan Institusi",
  "Review",
  "Tindakan Korektif",
  "Resolusi",
  "Pengungkapan Publik",
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-light-surface">
      <PublicNav />
      <main className="max-w-3xl mx-auto px-5 md:px-0 py-10 flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md text-teal uppercase tracking-wide">
            Tentang Kami
          </span>
          <h1 className="font-headline text-headline-lg text-navy">Apa itu JalanBukti?</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            JalanBukti adalah platform transparansi dan akuntabilitas infrastruktur publik yang
            menghubungkan klaim pekerjaan, item pekerjaan, bukti lapangan, tanggapan institusi,
            hasil pemeriksaan, dan bukti tindak lanjut dalam satu jejak informasi yang dapat
            ditelusuri.
          </p>
        </div>

        <Card className="flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-navy">Alur Akuntabilitas</h2>
          <div className="flex flex-wrap items-center gap-2">
            {FLOW.map((step, i) => (
              <span key={step} className="flex items-center gap-2">
                <span className="rounded-full bg-status-teal-bg text-status-teal-text px-3 py-1.5 font-label text-label-md">
                  {step}
                </span>
                {i < FLOW.length - 1 && (
                  <Icon name="arrow_forward" className="text-body-md text-light-on-surface-variant" />
                )}
              </span>
            ))}
          </div>
        </Card>

        <div className="rounded-xl bg-status-amber-bg border border-amber p-4 flex items-start gap-3">
          <Icon name="science" className="text-title-md text-status-amber-text shrink-0" />
          <p className="font-body text-body-sm text-status-amber-text">
            TECHCOMFEST 2027 — proyek ini dikembangkan sebagai Competition MVP untuk studi kasus
            pemeliharaan jalan di Lampung. Seluruh akun, kasus, dan tanggapan bersifat simulasi
            demonstrasi, bukan data produksi.
          </p>
        </div>
      </main>
    </div>
  );
}
