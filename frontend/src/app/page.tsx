import Link from "next/link";
import { Icon } from "@/components/ui";

const STEPS = [
  {
    n: 1,
    bg: "bg-status-amber-bg",
    text: "text-status-amber-text",
    title: "Laporkan",
    body: "Pilih proyek, unggah bukti foto kondisi lapangan.",
  },
  {
    n: 2,
    bg: "bg-status-teal-bg",
    text: "text-status-teal-text",
    title: "Diperiksa & Ditindaklanjuti",
    body: "Reviewer menyaring, institusi menanggapi dan memperbaiki.",
  },
  {
    n: 3,
    bg: "bg-status-green-bg",
    text: "text-status-green-text",
    title: "Dipantau Publik",
    body: "Seluruh jejak proses tersedia di linimasa akuntabilitas.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-light-surface flex flex-col">
      <header className="relative overflow-hidden bg-deep-navy px-5 pt-8 pb-10 md:px-10 md:pb-16">
        <svg
          className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
          viewBox="0 0 390 300"
          fill="none"
          aria-hidden="true"
        >
          <path d="M-20 40 C 80 10, 180 90, 410 30" stroke="#2DD4BF" strokeWidth="1" />
          <path d="M-20 90 C 100 60, 200 140, 410 80" stroke="#2DD4BF" strokeWidth="1" />
          <path d="M-20 140 C 120 110, 220 190, 410 130" stroke="#2DD4BF" strokeWidth="0.75" />
        </svg>

        <div className="relative z-10 max-w-6xl mx-auto flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/jalanbukti-logo.png" alt="JalanBukti" className="w-8 h-8 rounded-md shrink-0" />
              <span className="font-headline text-headline-sm text-dark-on-surface">
                JalanBukti
              </span>
            </div>
            <Link
              href="/login"
              className="rounded-full bg-teal text-light-on-secondary px-4 py-2 font-label text-label-md"
            >
              Masuk
            </Link>
          </div>

          <h1 className="font-headline text-display-lg-mobile md:text-display-lg max-w-2xl">
            <span className="text-dark-on-surface">Ketemu</span>
            <br />
            <span className="bg-gradient-to-r from-teal-bright to-white bg-clip-text text-transparent">
              Ketidaksesuaian.
            </span>
            <br />
            <span className="text-dark-on-surface">Sampaikan Bukti.</span>
            <br />
            <span className="bg-gradient-to-r from-teal-bright to-white bg-clip-text text-transparent">
              Pantau Tindak Lanjut.
            </span>
          </h1>

          <p className="font-body text-body-md text-dark-on-surface-variant max-w-[360px]">
            JalanBukti adalah platform transparansi infrastruktur publik yang menghubungkan
            warga, pemeriksa, dan institusi dalam satu proses akuntabilitas yang terbuka.
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1 sm:max-w-md">
            <Link
              href="/login"
              className="w-full min-h-12 rounded-full bg-amber text-on-amber px-6 py-3 font-label text-label-lg shadow-sm flex items-center justify-center"
            >
              Buat Laporan
            </Link>
            <Link
              href="/projects"
              className="w-full min-h-12 rounded-full border border-dark-outline text-dark-on-surface px-6 py-3 font-label text-label-lg flex items-center justify-center"
            >
              Jelajahi Proyek
            </Link>
          </div>

          <Link
            href="/tentang-kami"
            className="inline-flex items-center gap-1 font-label text-label-md text-teal-bright pt-1"
          >
            <Icon name="play_circle" className="text-title-md" />
            Lihat bagaimana cara kerjanya
          </Link>
        </div>

        <span
          className="absolute bottom-4 right-5 material-symbols-outlined text-headline-md text-amber/70"
          aria-hidden="true"
        >
          fingerprint
        </span>
      </header>

      <main className="flex-1 px-5 md:px-10 pt-6 pb-16 flex flex-col gap-6 max-w-6xl mx-auto w-full">
        <section aria-label="Cara kerja" className="flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm text-navy">Cara Kerja</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {STEPS.map((s) => (
              <div
                key={s.n}
                className="rounded-xl bg-light-surface-container border border-soft-gray p-4 flex items-start gap-3"
              >
                <span
                  className={`w-8 h-8 rounded-full ${s.bg} ${s.text} flex items-center justify-center shrink-0 font-label text-label-md`}
                >
                  {s.n}
                </span>
                <div>
                  <p className="font-title text-title-md text-navy">{s.title}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="rounded-xl bg-status-amber-bg border border-amber p-4 flex items-center gap-3">
          <Icon name="info" className="text-title-md text-status-amber-text" />
          <p className="font-body text-body-sm text-status-amber-text">
            Seluruh data proyek dan kasus pada platform ini adalah simulasi demonstrasi untuk
            TECHCOMFEST 2027.
          </p>
        </div>
      </main>

      <nav
        aria-label="Navigasi publik"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container border-t border-soft-gray px-3 py-2 flex items-center justify-around"
      >
        <Link
          href="/"
          className="flex flex-col items-center justify-center gap-0.5 min-h-12 px-3 text-teal"
        >
          <Icon name="home" className="text-headline-sm" />
          <span className="font-label text-label-md">Beranda</span>
        </Link>
        <Link
          href="/projects"
          className="flex flex-col items-center justify-center gap-0.5 min-h-12 px-3 text-light-on-surface-variant"
        >
          <Icon name="folder_open" className="text-headline-sm" />
          <span className="font-label text-label-md">Proyek</span>
        </Link>
        <Link
          href="/login"
          aria-label="Buat Laporan"
          className="-mt-7 w-14 h-14 rounded-full bg-amber text-on-amber shadow-lg flex items-center justify-center border-4 border-light-surface-container"
        >
          <Icon name="add" className="text-headline-md" />
        </Link>
        <Link
          href="/login"
          className="flex flex-col items-center justify-center gap-0.5 min-h-12 px-3 text-light-on-surface-variant"
        >
          <Icon name="person" className="text-headline-sm" />
          <span className="font-label text-label-md">Masuk</span>
        </Link>
      </nav>
    </div>
  );
}
