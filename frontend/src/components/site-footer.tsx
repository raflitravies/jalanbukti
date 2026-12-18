import Link from "next/link";
import { BrandMark } from "@/components/brand";
import { Reveal } from "@/components/motion";

export function SiteFooter() {
  return (
    <footer className="bg-brand-navy text-on-brand-navy">
      <div className="mx-auto grid max-w-7xl gap-gutter-xl px-4 md:px-page-margin py-gutter-xl md:grid-cols-3">
        <Reveal className="flex flex-col gap-gutter-sm">
          <BrandMark href="/" tone="dark" subtitle="Transparansi Infrastruktur Publik" />
          <p className="font-body text-body-sm text-light-inverse-primary max-w-xs">
            Menghubungkan warga, pemeriksa, dan institusi dalam satu alur akuntabilitas yang terbuka.
          </p>
        </Reveal>
        <Reveal delay={90}>
          <nav aria-label="Tautan situs" className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-inverse-primary">Jelajahi</span>
            <Link href="/" className="font-body text-body-sm hover:text-light-inverse-primary">
              Home
            </Link>
            <Link href="/projects" className="font-body text-body-sm hover:text-light-inverse-primary">
              Jelajahi Proyek
            </Link>
            <Link href="/statistik" className="font-body text-body-sm hover:text-light-inverse-primary">
              Statistik Publik
            </Link>
            <Link href="/tentang-kami" className="font-body text-body-sm hover:text-light-inverse-primary">
              Tentang Kami
            </Link>
          </nav>
        </Reveal>
        <Reveal delay={180}>
          <nav aria-label="Informasi hukum" className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-inverse-primary">Informasi</span>
            <Link href="/privasi" className="font-body text-body-sm hover:text-light-inverse-primary">
              Kebijakan Privasi
            </Link>
            <Link href="/syarat" className="font-body text-body-sm hover:text-light-inverse-primary">
              Syarat Penggunaan
            </Link>
          </nav>
        </Reveal>
      </div>
      <div className="border-t border-light-primary-container">
        <p className="mx-auto max-w-7xl px-4 md:px-page-margin py-gutter-md font-body text-body-sm text-light-inverse-primary">
          © 2026 Pantau Publik • Kota Semarang, Provinsi Jawa Tengah • Data pada versi demo ini bersifat
          simulasi.
        </p>
      </div>
    </footer>
  );
}
