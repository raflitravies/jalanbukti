"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/brand";
import { Icon } from "@/components/ui";
import { usePublicStats, percent } from "@/lib/use-public-stats";

// Ilustrasi lokal (di-bundle langsung, bukan tautan ke pihak ketiga). Sebelumnya
// gambar ini dimuat dari URL sementara lh3.googleusercontent.com/aida/... (tautan
// berbagi gambar AI Google yang bisa kedaluwarsa kapan saja) dengan SafeImage sebagai
// fallback ke SVG lokal ini. Karena SVG lokal ini sudah cukup bagus untuk dipakai
// langsung, dan tautan eksternalnya cuma menambah satu request pihak ketiga yang
// gagal lalu jatuh ke fallback, SafeImage dan URL eksternalnya dilepas sepenuhnya.

export function AuthLayout({ children }: { children: ReactNode }) {
  const stats = usePublicStats();
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-light-background">
      {/* Right: clean white auth panel */}
      <main className="flex flex-col justify-between bg-light-surface-container px-4 md:px-page-margin py-gutter-xl lg:order-2 lg:col-span-6 lg:px-section">
        <header className="flex items-center justify-between gap-gutter-md">
          <BrandMark href="/" subtitle="Akuntabilitas Publik" />
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container px-4 py-2 font-label text-label-lg text-light-primary transition-colors duration-state-change hover:bg-accent-soft"
          >
            <Icon name="arrow_back" className="text-title-md text-accent" />
            <span>Kembali ke Home</span>
          </Link>
        </header>

        <div className="mx-auto flex w-full max-w-md flex-col gap-gutter-lg py-gutter-xl">{children}</div>

        <footer className="flex items-center justify-between text-light-on-surface-variant">
          <span className="font-body text-body-sm">© 2026 JalanBukti</span>
          <span className="flex items-center gap-gutter-md font-body text-body-sm">
            <Link href="/privasi" className="hover:text-light-primary">Privasi</Link>
            <Link href="/syarat" className="hover:text-light-primary">Syarat</Link>
          </span>
        </footer>
      </main>

      {/* Left: deep civic blue showcase */}
      <aside className="hidden lg:order-1 lg:flex flex-col justify-between bg-brand-navy p-section text-on-brand-navy lg:col-span-6">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-primary-container px-3.5 py-1.5 font-label text-label-sm text-light-on-primary-container">
            <Icon name="visibility" className="text-title-md" />
            Pemantauan Terbuka
          </span>
          <span className="font-mono text-mono-sm text-light-inverse-primary">{stats ? `${stats.projectCount} Ruas Aktif` : "Ruas Aktif"}</span>
        </div>

        <div className="flex flex-col gap-gutter-xl">
          <div className="overflow-hidden rounded-xl border border-light-primary-container bg-light-primary shadow-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero-road.svg"
              alt="Ilustrasi ruas jalan yang dipantau JalanBukti"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-brand-navy text-balance">
              Setiap Laporan Warga Tercatat Hingga Tuntas.
            </h2>
            <p className="font-body text-body-md text-light-inverse-on-surface max-w-prose text-pretty">
              Hubungkan bukti lapangan dari masyarakat langsung ke pemeriksa teknis dan dinas terkait
              dalam satu alur kerja yang dapat diaudit publik.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-gutter-lg border-t border-light-primary-container pt-gutter-lg">
          <div className="flex flex-col">
            <span className="font-headline text-title-lg text-on-brand-navy tabular-nums">
              {stats ? stats.totalCases.toLocaleString("id-ID") : "–"}
            </span>
            <span className="font-body text-body-sm text-light-inverse-primary">Laporan Masuk</span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-lg text-on-brand-navy tabular-nums">
              {stats ? percent(stats.screenedCases, stats.totalCases) : "–"}
            </span>
            <span className="font-body text-body-sm text-light-inverse-primary">Lolos Screening</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
