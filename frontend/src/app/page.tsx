"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { publicApi } from "@/lib/api";
import type { ProjectSummary } from "@/types/api";
import { Icon } from "@/components/ui";
import { PublicNav } from "@/components/public-nav";
import { usePublicStats, percent } from "@/lib/use-public-stats";
import { SiteFooter } from "@/components/site-footer";
import { useAuth, roleHome } from "@/lib/auth-context";

const HERO_IMG = "/images/hero-road.svg";

const CARD_IMGS = ["/images/project-1.svg", "/images/project-2.svg", "/images/project-3.svg"];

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

  const isCitizen = user?.role === "CITIZEN";
  const reportHref = !user
    ? `/login?next=${encodeURIComponent("/cases/new")}`
    : isCitizen
      ? "/cases/new"
      : roleHome(user.role);
  const primaryCta = user && !isCitizen
    ? { label: "Buka Dasbor", icon: "space_dashboard" }
    : { label: "Buat Laporan", icon: "add_a_photo" };

  useEffect(() => {
    publicApi.listProjects().then(setProjects).catch(() => setProjects([]));
  }, []);

  return (
    <div className="min-h-screen bg-light-background flex flex-col">
      <PublicNav />

      <main className="flex-1">
        {/* Hero */}
        <section id="beranda" className="bg-light-surface-container border-b border-light-outline-variant">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-4 md:px-page-margin py-section lg:grid-cols-12">
            <div className="flex flex-col items-start gap-gutter-lg lg:col-span-6">
              <div className="inline-flex items-center gap-gutter-sm rounded-full bg-accent-soft px-3.5 py-1.5 text-light-primary">
                <span className="inline-block h-2 w-2 rounded-full bg-accent" role="status" aria-label="Pemantauan aktif" />
                <span className="font-label text-label-sm">Platform Akuntabilitas Infrastruktur</span>
              </div>

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
                Ketemu <span className="text-accent">Ketidaksesuaian.</span> Sampaikan Bukti.{" "}
                <span className="text-light-primary">Pantau Tindak Lanjut.</span>
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                Platform transparansi infrastruktur publik yang menghubungkan warga, pemeriksa, dan
                institusi dalam satu alur akuntabilitas terbuka.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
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

              <div className="grid w-full grid-cols-3 gap-gutter-md border-t border-light-outline-variant pt-gutter-lg">
                {[
                  { v: stats ? stats.totalCases.toLocaleString("id-ID") : "–", l: "Laporan Warga" },
                  { v: stats ? percent(stats.screenedCases, stats.totalCases) : "–", l: "Lolos Screening" },
                  { v: stats ? String(stats.projectCount) : "–", l: "Ruas Dipantau" },
                ].map((m) => (
                  <div key={m.l} className="flex flex-col gap-gutter-xs">
                    <span className="font-headline text-headline-md text-light-primary tabular-nums">{m.v}</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">{m.l}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-low shadow-card-hover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={HERO_IMG}
                  alt="Pemeriksa infrastruktur jalan meninjau kualitas aspal menggunakan tablet di lapangan"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="mt-gutter-md flex items-center justify-between gap-gutter-md rounded-lg border border-light-outline-variant bg-light-surface-container p-gutter-md shadow-sm md:absolute md:-bottom-6 md:left-6 md:right-6 md:mt-0">
                <div className="flex items-center gap-gutter-md">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-light-primary text-light-on-primary">
                    <Icon name="verified" className="text-title-lg" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-title text-title-md text-light-on-surface">Contoh: Inspeksi Lapangan Ruas JB-01</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Pembaruan bukti foto &amp; titik koordinat
                    </span>
                  </div>
                </div>
                <span
                  role="status"
                  className="inline-flex shrink-0 items-center rounded-full bg-success-container px-3 py-1 font-label text-label-sm text-on-success-container"
                >
                  Contoh
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Projects */}
        <section id="proyek" className="bg-light-surface-container py-section">
          <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-4 md:px-page-margin">
            <div className="flex flex-wrap items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary">
                  Proyek Dipantau
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Dokumentasi lapangan dan progres anggaran ruas jalan yang sedang diawasi bersama warga.
                </p>
              </div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary transition-colors duration-state-change hover:text-accent"
              >
                <span>Lihat semua</span>
                <Icon name="arrow_forward" className="text-title-md" />
              </Link>
            </div>

            {projects.length > 0 ? (
              <div className="stagger grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
                {projects.slice(0, 3).map((p, i) => (
                  <Link
                    key={p.id}
                    href={`/projects/${p.id}`}
                    className="flex h-full flex-col overflow-hidden rounded-lg border border-light-outline-variant bg-light-surface-container shadow-card card-lift"
                  >
                    <div className="aspect-video w-full overflow-hidden bg-light-surface-container-low">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={CARD_IMGS[i % CARD_IMGS.length]}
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
                        <h3 className="font-title text-title-lg text-light-on-surface line-clamp-2">{p.name}</h3>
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
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
                {[
                  { icon: "verified_user", label: "Verifikasi Berlapis", value: "3 Peran Terpisah" },
                  { icon: "history", label: "Jejak Akuntabilitas", value: "Linimasa Permanen" },
                  { icon: "visibility", label: "Keterbukaan Data", value: "Akses Publik" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="card-lift flex items-center gap-gutter-md rounded-lg border border-light-outline-variant bg-light-surface-container p-gutter-lg shadow-card"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-accent-soft text-light-primary">
                      <Icon name={stat.icon} className="text-headline-md" />
                    </div>
                    <div>
                      <p className="font-label text-label-sm text-light-on-surface-variant">{stat.label}</p>
                      <p className="font-headline text-title-md text-light-primary">{stat.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div
              id="transparansi"
              className="flex items-center gap-gutter-sm rounded-md border border-light-outline-variant bg-accent-soft px-gutter-lg py-gutter-md text-light-primary"
            >
              <Icon name="info" className="text-title-lg text-accent shrink-0" />
              <span className="font-body text-body-md">
                Simulasi demo — data proyek di atas menampilkan alur pelaporan dan verifikasi publik JalanBukti.
              </span>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
