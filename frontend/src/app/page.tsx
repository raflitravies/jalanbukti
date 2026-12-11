"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { publicApi } from "@/lib/api";
import type { ProjectSummary } from "@/types/api";
import { Icon } from "@/components/ui";
import { useAuth, roleHome } from "@/lib/auth-context";

const LAYERS = [
  {
    id: 0,
    step: "01",
    badge: "Warga Pelapor",
    title: "Unggah Bukti Lapangan",
    subtitle: "Foto kondisi dan titik ruas jalan dikirim langsung dari lokasi.",
    icon: "photo_camera",
    accentBorder: "border-amber/60",
    accentGlow: "shadow-[0_20px_50px_rgba(231,166,91,0.22)]",
    iconBg: "bg-amber/20 text-amber",
    pillBg: "bg-amber/15 text-amber",
  },
  {
    id: 1,
    step: "02",
    badge: "Pemeriksa & Institusi",
    title: "Verifikasi & Perbaikan",
    subtitle: "Pemeriksa memvalidasi laporan lalu dinas terkait menindaklanjuti.",
    icon: "verified",
    accentBorder: "border-teal-bright/60",
    accentGlow: "shadow-[0_20px_50px_rgba(45,212,191,0.22)]",
    iconBg: "bg-teal-bright/20 text-teal-bright",
    pillBg: "bg-teal-bright/15 text-teal-bright",
  },
  {
    id: 2,
    step: "03",
    badge: "Transparansi Publik",
    title: "Pantau Hasil Terbuka",
    subtitle: "Seluruh riwayat dan bukti penyelesaian terbuka untuk publik.",
    icon: "public",
    accentBorder: "border-emerald-400/60",
    accentGlow: "shadow-[0_20px_50px_rgba(52,211,153,0.22)]",
    iconBg: "bg-emerald-400/20 text-emerald-300",
    pillBg: "bg-emerald-400/15 text-emerald-300",
  },
];

function formatCompactRupiah(amount: number) {
  if (amount >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(1).replace(".0", "")} M`;
  }
  if (amount >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(0)} Jt`;
  }
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export default function LandingPage() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [tilt, setTilt] = useState({ rotateX: 12, rotateY: -14 });
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const { user } = useAuth();

  const reportHref = user
      ? user.role === "CITIZEN"
          ? "/cases/new"
          : roleHome(user.role)
      : "/login";
  const workspaceHref = user ? roleHome(user.role) : "/login";

  useEffect(() => {
    publicApi.listProjects().then(setProjects).catch(() => setProjects([]));
  }, []);

  function handleHeroMouseMove(e: MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: 12 - normY * 12,
      rotateY: -14 + normX * 16,
    });
  }

  function handleHeroMouseLeave() {
    setTilt({ rotateX: 12, rotateY: -14 });
  }

  return (
      <div className="min-h-screen bg-light-surface flex flex-col">
        <header
            onMouseMove={handleHeroMouseMove}
            onMouseLeave={handleHeroMouseLeave}
            className="relative overflow-hidden bg-deep-navy px-5 pt-8 pb-16 md:px-10 md:pb-20"
        >
          {/* Subtle ambient radial glow */}
          <div
              className="pointer-events-none absolute -top-24 right-0 w-[520px] h-[520px] rounded-full opacity-25 blur-3xl"
              style={{
                background:
                    "radial-gradient(circle, rgba(45,212,191,0.45) 0%, rgba(23,59,87,0.1) 60%, transparent 100%)",
              }}
              aria-hidden="true"
          />

          <div className="relative z-10 max-w-6xl mx-auto flex flex-col gap-10">
            {/* Top Navbar */}
            <div className="flex items-center justify-between">
              <Link href={workspaceHref} className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/jalanbukti-logo.png" alt="JalanBukti" className="w-8 h-8 rounded-md shrink-0" />
                <span className="font-headline text-headline-sm text-dark-on-surface">
                JalanBukti
              </span>
              </Link>
              <div className="flex items-center gap-4">
                <Link
                    href="/projects"
                    className="hidden sm:inline-flex font-label text-label-md text-dark-on-surface-variant hover:text-teal-bright transition-colors"
                >
                  Jelajahi Proyek
                </Link>
                <Link
                    href={workspaceHref}
                    className="rounded-full bg-teal hover:bg-teal/90 text-light-on-secondary px-4 py-2 font-label text-label-md transition-colors"
                >
                  {user ? "Dasbor Saya" : "Masuk"}
                </Link>
              </div>
            </div>

            {/* 2-Column Hero Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left Copy */}
              <div className="lg:col-span-6 flex flex-col gap-5">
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

                <p className="font-body text-body-md text-dark-on-surface-variant max-w-md">
                  Platform transparansi infrastruktur publik yang menghubungkan warga, pemeriksa,
                  dan institusi dalam satu alur akuntabilitas terbuka.
                </p>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1 sm:max-w-md">
                  <Link
                      href={reportHref}
                      className="w-full min-h-12 rounded-full bg-amber hover:brightness-105 text-on-amber px-6 py-3 font-label text-label-lg shadow-sm flex items-center justify-center transition-all"
                  >
                    Buat Laporan
                  </Link>
                  <Link
                      href="/projects"
                      className="w-full min-h-12 rounded-full border border-dark-outline hover:border-teal-bright/60 text-dark-on-surface px-6 py-3 font-label text-label-lg flex items-center justify-center transition-colors"
                  >
                    Jelajahi Proyek
                  </Link>
                </div>

                <Link
                    href="/tentang-kami"
                    className="inline-flex items-center gap-1.5 font-label text-label-md text-teal-bright hover:underline pt-1 w-fit"
                >
                  <Icon name="play_circle" className="text-title-md" />
                  Lihat bagaimana cara kerjanya
                </Link>
              </div>

              {/* Right Interactive 3D Isometric Stack */}
              <div className="lg:col-span-6 flex items-center justify-center py-4">
                <div className="w-full max-w-md" style={{ perspective: "1100px" }}>
                  <div
                      className="relative flex flex-col gap-3 transition-transform duration-200 ease-out"
                      style={{
                        transformStyle: "preserve-3d",
                        transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) rotateZ(1.5deg)`,
                      }}
                  >
                    {LAYERS.map((layer, idx) => {
                      const isActive = idx === activeIdx;
                      return (
                          <button
                              key={layer.id}
                              type="button"
                              onClick={() => setActiveIdx(idx)}
                              onMouseEnter={() => setActiveIdx(idx)}
                              style={{
                                transform: isActive
                                    ? "translateZ(26px) scale(1.02)"
                                    : `translateZ(${(2 - idx) * 4}px) scale(0.98)`,
                              }}
                              className={`text-left rounded-xl p-4 backdrop-blur-md border transition-all duration-300 cursor-pointer flex items-center gap-3.5 ${
                                  isActive
                                      ? `bg-[#15314B]/95 ${layer.accentBorder} ${layer.accentGlow}`
                                      : "bg-[#102336]/75 border-dark-outline/80 opacity-75 hover:opacity-95"
                              }`}
                          >
                            <div
                                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${layer.iconBg}`}
                            >
                              <Icon name={layer.icon} className="text-headline-sm" />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                            <span
                                className={`rounded-full px-2.5 py-0.5 font-label text-label-sm ${layer.pillBg}`}
                            >
                              {layer.badge}
                            </span>
                                <span className="font-mono text-label-sm text-dark-on-surface-variant">
                              {layer.step}
                            </span>
                              </div>
                              <p className="font-headline text-title-md text-white mt-1">
                                {layer.title}
                              </p>
                              <p className="font-body text-body-sm text-dark-on-surface-variant mt-0.5">
                                {layer.subtitle}
                              </p>
                            </div>
                          </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content — Visual Live Projects Snapshot (No Redundant Long Text) */}
        <main className="flex-1 px-5 md:px-10 pt-8 pb-24 md:pb-16 flex flex-col gap-6 max-w-6xl mx-auto w-full">
          <section aria-label="Proyek dipantau" className="flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-sm text-navy">Proyek Dipantau</h2>
              <Link
                  href="/projects"
                  className="inline-flex items-center gap-1 font-label text-label-md text-teal hover:underline"
              >
                <span>Lihat semua</span>
                <Icon name="arrow_forward" className="text-body-md" />
              </Link>
            </div>

            {projects.length > 0 ? (
                <div className="grid gap-3 md:grid-cols-3">
                  {projects.slice(0, 3).map((p) => (
                      <Link
                          key={p.id}
                          href={`/projects/${p.id}`}
                          className="group rounded-xl bg-light-surface-container border border-soft-gray hover:border-teal p-4 flex flex-col justify-between gap-4 transition-all hover:-translate-y-0.5 card-shadow-sm"
                      >
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-mono-sm text-teal font-semibold">
                        {p.projectCode}
                      </span>
                            <span className="rounded-full bg-status-teal-bg text-status-teal-text px-2.5 py-0.5 font-label text-label-sm">
                        Aktif
                      </span>
                          </div>
                          <p className="font-title text-title-md text-navy group-hover:text-teal transition-colors line-clamp-2">
                            {p.name}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2 text-body-sm">
                    <span className="inline-flex items-center gap-1 text-light-on-surface-variant truncate">
                      <Icon name="location_on" className="text-body-md text-teal shrink-0" />
                      <span className="truncate">{p.location}</span>
                    </span>
                          <span className="font-mono text-mono-sm font-semibold text-navy shrink-0">
                      {formatCompactRupiah(p.contractValue)}
                    </span>
                        </div>
                      </Link>
                  ))}
                </div>
            ) : (
                <div className="grid gap-3 md:grid-cols-3">
                  {[
                    { icon: "verified_user", label: "Verifikasi Berlapis", value: "3 Peran Terpisah" },
                    { icon: "history", label: "Jejak Akuntabilitas", value: "Linimasa Permanen" },
                    { icon: "visibility", label: "Keterbukaan Data", value: "Akses Publik" },
                  ].map((stat) => (
                      <div
                          key={stat.label}
                          className="rounded-xl bg-light-surface-container border border-soft-gray p-4 flex items-center gap-3.5"
                      >
                        <div className="w-10 h-10 rounded-xl bg-status-teal-bg text-status-teal-text flex items-center justify-center shrink-0">
                          <Icon name={stat.icon} className="text-title-md" />
                        </div>
                        <div>
                          <p className="font-label text-label-sm text-light-on-surface-variant">
                            {stat.label}
                          </p>
                          <p className="font-headline text-title-md text-navy">{stat.value}</p>
                        </div>
                      </div>
                  ))}
                </div>
            )}
          </section>

          <div className="rounded-xl bg-status-amber-bg border border-amber px-4 py-3 flex items-center gap-2.5">
            <Icon name="info" className="text-title-md text-status-amber-text shrink-0" />
            <p className="font-body text-body-sm text-status-amber-text">
              Simulasi demo.
            </p>
          </div>
        </main>

        <nav
            aria-label="Navigasi publik"
            className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container border-t border-soft-gray px-3 py-2 flex items-center justify-around"
        >
          <Link
              href={workspaceHref}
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
              href={reportHref}
              aria-label="Buat Laporan"
              className="-mt-7 w-14 h-14 rounded-full bg-amber text-on-amber shadow-lg flex items-center justify-center border-4 border-light-surface-container"
          >
            <Icon name="add" className="text-headline-md" />
          </Link>
          <Link
              href={workspaceHref}
              className="flex flex-col items-center justify-center gap-0.5 min-h-12 px-3 text-light-on-surface-variant"
          >
            <Icon name="person" className="text-headline-sm" />
            <span className="font-label text-label-md">
            {user ? "Dasbor" : "Masuk"}
          </span>
          </Link>
        </nav>
      </div>
  );
}