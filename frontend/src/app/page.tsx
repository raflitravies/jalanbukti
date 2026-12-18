"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { publicApi } from "@/lib/api";
import type { ProjectSummary } from "@/types/api";
import { Icon } from "@/components/ui";
import { PublicNav } from "@/components/public-nav";
import { CountUp, Reveal } from "@/components/motion";
import { usePublicStats } from "@/lib/use-public-stats";
import { SiteFooter } from "@/components/site-footer";
import { useAuth, roleHome } from "@/lib/auth-context";

const HERO_IMG = "/images/semarang-kota-malam.jpg";

const CARD_IMGS = [
  "/images/kategori-jalan.jpg",
  "/images/kategori-drainase.jpg",
  "/images/kategori-trotoar.jpg",
  "/images/kategori-pju.jpg",
  "/images/kategori-rambu-marka.jpg",
];

const PROJECT_IMG: Record<string, string> = {
  "JB-2026-001": "/images/kategori-jalan.jpg",
  "JB-2026-002": "/images/kategori-umum.jpg",
  "JB-2026-003": "/images/kategori-drainase.jpg",
  "JB-2026-004": "/images/kategori-trotoar.jpg",
  "JB-2026-005": "/images/kategori-pju.jpg",
  "JB-2026-006": "/images/kategori-rambu-marka.jpg",
};

const enterDelay = (ms: number) => ({ "--enter-delay": `${ms}ms` }) as CSSProperties;
const formatCount = (n: number) => n.toLocaleString("id-ID");
const formatPercent = (n: number) => `${n}%`;

function formatCompactRupiah(amount: number) {
  if (amount >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(1).replace(".", ",").replace(",0", "")} M`;
  }
  if (amount >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(0)} Jt`;
  }
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export default function LandingPage() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const { user } = useAuth();
  const stats = usePublicStats();

  const screenedPct =
    stats && stats.totalCases > 0 ? Math.round((stats.screenedCases * 100) / stats.totalCases) : null;

  const isCitizen = user?.role === "CITIZEN";
  const reportHref = !user
    ? `/login?next=${encodeURIComponent("/cases/new")}`
    : isCitizen
      ? "/cases/new"
      : roleHome(user.role);
  const primaryCta =
    user && !isCitizen
      ? { label: "Buka Dasbor", icon: "space_dashboard" }
      : { label: "Buat Laporan", icon: "add_a_photo" };

  useEffect(() => {
    publicApi
      .listProjects()
      .then(setProjects)
      .catch(() => setProjects([]));
  }, []);

  return (
    <div className="min-h-screen bg-light-background flex flex-col">
      <PublicNav animateIn />

      <main className="flex-1">
        <section
          id="beranda"
          className="relative isolate overflow-hidden border-b border-light-outline-variant"
        >
          <img
            src={HERO_IMG}
            alt="Pemandangan udara kawasan kota pada malam hari, salah satu kawasan yang dipantau Pantau Publik"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-light-surface-container via-light-surface-container/90 to-light-surface-container/25"
          />

          <div className="relative mx-auto flex min-h-[480px] max-w-7xl items-center px-4 md:px-page-margin py-section lg:min-h-[600px]">
            <div className="flex flex-col items-start gap-gutter-lg lg:max-w-3xl">
              <div
                style={enterDelay(120)}
                className="enter-up inline-flex items-center gap-gutter-sm rounded-full bg-accent-soft px-3.5 py-1.5 text-light-primary"
              >
                <span
                  className="inline-block h-2 w-2 rounded-full bg-accent"
                  role="status"
                  aria-label="Pemantauan aktif"
                />
                <span className="font-label text-label-sm">Platform Akuntabilitas Infrastruktur</span>
              </div>

              <h1
                style={enterDelay(220)}
                className="enter-up font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance"
              >
                Temukan <span className="text-accent">Ketidaksesuaian.</span> Sampaikan Bukti.{" "}
                <span className="text-light-primary">Pantau Tindak Lanjut.</span>
              </h1>

              <p
                style={enterDelay(340)}
                className="enter-up font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty"
              >
                Platform transparansi infrastruktur publik yang menghubungkan warga, reviewer, dan institusi
                dalam satu alur akuntabilitas terbuka.
              </p>

              <div
                style={enterDelay(460)}
                className="enter-up flex flex-wrap items-center gap-gutter-md pt-gutter-xs"
              >
                <Link
                  href={reportHref}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-3 text-light-on-primary shadow-sm transition-colors duration-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                  <Icon name={primaryCta.icon} className="text-title-md" />
                  <span className="font-label text-label-lg">{primaryCta.label}</span>
                </Link>
                <Link
                  href="/projects"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container px-6 py-3 text-light-primary transition-colors duration-state-change hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                  <span className="font-label text-label-lg">Jelajahi Proyek</span>
                </Link>
              </div>

              <div
                style={enterDelay(580)}
                className="enter-up grid w-full max-w-lg grid-cols-3 gap-gutter-md border-t border-light-outline-variant pt-gutter-lg"
              >
                {[
                  { value: stats ? stats.totalCases : null, format: formatCount, l: "Laporan Warga" },
                  { value: screenedPct, format: formatPercent, l: "Lolos Screening" },
                  { value: stats ? stats.projectCount : null, format: formatCount, l: "Ruas Dipantau" },
                ].map((m) => (
                  <div key={m.l} className="flex flex-col gap-gutter-xs">
                    <CountUp
                      value={m.value}
                      format={m.format}
                      delay={700}
                      className="font-headline text-headline-md text-light-primary tabular-nums"
                    />
                    <span className="font-body text-body-sm text-light-on-surface-variant">{m.l}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="proyek" className="bg-light-surface-container py-section">
          <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-4 md:px-page-margin">
            <div className="flex flex-wrap items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <Reveal
                  as="h2"
                  className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary"
                >
                  Proyek Dipantau
                </Reveal>
                <Reveal as="p" delay={100} className="font-body text-body-md text-light-on-surface-variant">
                  Dokumentasi lapangan dan progres anggaran ruas jalan yang sedang diawasi bersama warga.
                </Reveal>
              </div>
              <Reveal delay={180}>
                <Link
                  href="/projects"
                  className="inline-flex min-h-11 items-center gap-gutter-xs font-label text-label-lg text-light-primary transition-colors duration-state-change hover:text-accent"
                >
                  <span>Lihat semua</span>
                  <Icon name="arrow_forward" className="text-title-md" />
                </Link>
              </Reveal>
            </div>

            {projects.length > 0 ? (
              <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
                {projects.slice(0, 6).map((p, i) => (
                  <Reveal key={p.id} delay={(i % 3) * 90} className="h-full">
                    <Link
                      href={`/projects/${p.id}`}
                      className="flex h-full flex-col overflow-hidden rounded-lg border border-light-outline-variant bg-light-surface-container shadow-card card-lift"
                    >
                      <div className="aspect-video w-full overflow-hidden bg-light-surface-container-low">
                        <img
                          src={PROJECT_IMG[p.projectCode] ?? CARD_IMGS[i % CARD_IMGS.length]}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between gap-gutter-md p-gutter-lg">
                        <div className="flex flex-col gap-gutter-sm">
                          <header className="flex items-center justify-between gap-gutter-sm">
                            <span className="font-mono text-mono-sm text-accent">{p.projectCode}</span>
                            <span className="inline-flex items-center rounded-full bg-accent-soft px-3 py-1 font-label text-label-sm text-light-primary">
                              Aktif
                            </span>
                          </header>
                          <h3 className="font-title text-title-lg text-light-on-surface line-clamp-2">
                            {p.name}
                          </h3>
                        </div>
                        <div className="flex items-center justify-between gap-gutter-sm border-t border-light-outline-variant pt-gutter-md text-light-on-surface-variant">
                          <div className="flex min-w-0 items-center gap-gutter-xs">
                            <Icon name="location_on" className="text-title-md text-accent shrink-0" />
                            <span className="font-body text-body-sm truncate">{p.location}</span>
                          </div>
                          <span className="font-label text-label-lg text-light-primary tabular-nums shrink-0">
                            {formatCompactRupiah(p.contractValue)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
                {[
                  { icon: "verified_user", label: "Verifikasi Berlapis", value: "3 Peran Terpisah" },
                  { icon: "history", label: "Jejak Akuntabilitas", value: "Linimasa Permanen" },
                  { icon: "visibility", label: "Keterbukaan Data", value: "Akses Publik" },
                ].map((stat, i) => (
                  <Reveal key={stat.label} delay={i * 90} className="h-full">
                    <div className="card-lift flex h-full items-center gap-gutter-md rounded-lg border border-light-outline-variant bg-light-surface-container p-gutter-lg shadow-card">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-accent-soft text-light-primary">
                        <Icon name={stat.icon} className="text-headline-md" />
                      </div>
                      <div>
                        <p className="font-label text-label-sm text-light-on-surface-variant">{stat.label}</p>
                        <p className="font-headline text-title-md text-light-primary">{stat.value}</p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            )}

            <Reveal
              id="transparansi"
              className="flex items-center gap-gutter-sm rounded-md border border-light-outline-variant bg-accent-soft px-gutter-lg py-gutter-md text-light-primary"
            >
              <Icon name="info" className="text-title-lg text-accent shrink-0" />
              <span className="font-body text-body-md">
                Simulasi demo — data proyek di atas menampilkan alur pelaporan dan verifikasi publik Pantau
                Publik.
              </span>
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
