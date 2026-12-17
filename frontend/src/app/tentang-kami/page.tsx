"use client";

import { useRef, useState, type PointerEvent } from "react";
import { useAuth } from "@/lib/auth-context";
import { AppShell } from "@/components/app-shell";
import { PublicNav } from "@/components/public-nav";
import { Icon } from "@/components/ui";

type RoleTab = "CITIZEN" | "REVIEWER" | "INSTITUTION";

const ROLE_SANDBOX: Record<
    RoleTab,
    {
      label: string;
      icon: string;
      handle: string;
      headline: string;
      caption: string;
      actionLabel: string;
      doneLabel: string;
      accentPill: string;
      auditMessage: string;
      resultingStatus: string;
      resultingBadge: string;
    }
> = {
  CITIZEN: {
    label: "Warga Pelapor",
    icon: "photo_camera",
    handle: "@warga.semarang",
    headline: "Kirim bukti langsung dari titik kerusakan",
    caption: "Foto kondisi jalan terikat otomatis ke komponen proyek sehingga tidak bisa dialihkan.",
    actionLabel: "Simulasikan Kirim Foto Bukti",
    doneLabel: "Bukti Terkirim ke Antrian",
    accentPill: "bg-status-amber-bg text-status-amber-text",
    auditMessage: "Warga mengunggah 2 foto retak bahu jalan pada item Perbaikan Permukaan Jalan.",
    resultingStatus: "Screening",
    resultingBadge: "bg-status-gray-bg text-status-gray-text",
  },
  REVIEWER: {
    label: "Pemeriksa",
    icon: "verified_user",
    handle: "@pemeriksa.independen",
    headline: "Saring kelayakan & buka akses publik",
    caption: "Memastikan laporan valid sebelum diteruskan ke dinas dan ditayangkan ke masyarakat.",
    actionLabel: "Simulasikan Lolos & Publikasikan",
    doneLabel: "Dipublikasikan ke Katalog",
    accentPill: "bg-status-teal-bg text-status-teal-text",
    auditMessage: "Pemeriksa memvalidasi titik lokasi dan membuka kasus ke publik.",
    resultingStatus: "Menunggu Institusi",
    resultingBadge: "bg-status-blue-bg text-status-blue-text",
  },
  INSTITUTION: {
    label: "Institusi / Dinas",
    icon: "construction",
    handle: "@dinas.pu",
    headline: "Tanggapi resmi & buktikan perbaikan",
    caption: "Setiap perbaikan fisik wajib disertai foto hasil lapangan sebelum kasus dapat ditutup.",
    actionLabel: "Simulasikan Unggah Bukti Perbaikan",
    doneLabel: "Bukti Perbaikan Terlampir",
    accentPill: "bg-status-blue-bg text-status-blue-text",
    auditMessage: "Dinas PU mengunggah foto pengaspalan ulang KM 04+800 sebagai tindakan korektif.",
    resultingStatus: "Selesai • Terverifikasi",
    resultingBadge: "bg-status-green-bg text-status-green-text",
  },
};

export default function TentangKamiPage() {
  const { user, loading } = useAuth();

  // Draggable Before/After Slider state (0 - 100%)
  const [sliderPos, setSliderPos] = useState(52);
  const [isDragging, setIsDragging] = useState(false);
  const [activePin, setActivePin] = useState<"before" | "after" | null>("before");
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Interactive Sandbox state
  const [activeRole, setActiveRole] = useState<RoleTab>("CITIZEN");
  const [triggeredRoles, setTriggeredRoles] = useState<Record<RoleTab, boolean>>({
    CITIZEN: false,
    REVIEWER: false,
    INSTITUTION: false,
  });

  function updateSliderFromClientX(clientX: number) {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(8, Math.min(92, pct)));
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateSliderFromClientX(e.clientX);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    updateSliderFromClientX(e.clientX);
  }

  function handlePointerUp() {
    setIsDragging(false);
  }

  function triggerSandboxAction(role: RoleTab) {
    setTriggeredRoles((prev) => ({ ...prev, [role]: !prev[role] }));
  }

  const currentSandbox = ROLE_SANDBOX[activeRole];
  const isTriggered = triggeredRoles[activeRole];

  const content = (
      <div className="max-w-6xl mx-auto flex flex-col gap-6 pt-1">
        {/* Compact Editorial Title Only — Zero Redundant Buttons */}
        <div className="flex flex-col gap-1">

          <h1 className="font-headline text-headline-lg md:text-display-lg-mobile text-navy">
            Tentang Pantau Publik
          </h1>
        </div>

        {/* Main 12-Column Creative Bento Playground */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT (7 Cols): Draggable Before / After Road Evidence Inspector */}
          <section
              aria-label="Perbandingan bukti sebelum dan sesudah"
              className="lg:col-span-7 rounded-xl bg-light-surface-container border border-soft-gray p-5 md:p-6 flex flex-col justify-between gap-4 card-shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-sm text-navy">
                  Inspektor Bukti Sebelum & Sesudah
                </h2>

              </div>
              <span className="font-mono text-mono-sm text-teal bg-status-teal-bg px-3 py-1 rounded-full">
              RUAS KM 04+800
            </span>
            </div>

            {/* Interactive Draggable Viewport */}
            <div
                ref={trackRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="relative h-72 sm:h-80 w-full rounded-xl overflow-hidden select-none touch-none cursor-ew-resize border border-soft-gray"
            >
              {/* LAYER 1 (Base): AFTER — Repaired Road */}
              <div className="absolute inset-0 bg-gradient-to-b from-[#D7EFEA] via-[#EBF6F4] to-[#263545] flex flex-col justify-between p-4">
                <div className="flex justify-end">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-deep-navy/90 text-teal-bright px-3 py-1 font-label text-label-sm shadow-sm">
                  <Icon name="verified" className="text-[15px]" />
                  Sesudah Perbaikan (Dinas)
                </span>
                </div>

                {/* Clean Asphalt SVG Illustration */}
                <svg
                    viewBox="0 0 600 180"
                    className="w-full h-44 object-cover rounded-xl"
                    preserveAspectRatio="none"
                >
                  <rect width="600" height="180" fill="#2A3B4C" />
                  {/* Smooth shoulder */}
                  <rect y="0" width="600" height="26" fill="#3E6B5C" />
                  <rect y="154" width="600" height="26" fill="#3E6B5C" />
                  {/* Crisp road markings */}
                  <line x1="0" y1="32" x2="600" y2="32" stroke="#F8FAFC" strokeWidth="3" />
                  <line x1="0" y1="148" x2="600" y2="148" stroke="#F8FAFC" strokeWidth="3" />
                  <line
                      x1="0"
                      y1="90"
                      x2="600"
                      y2="90"
                      stroke="#F59E0B"
                      strokeWidth="4"
                      strokeDasharray="34 24"
                  />
                  {/* Freshly paved patch highlight */}
                  <rect
                      x="330"
                      y="36"
                      width="170"
                      height="46"
                      rx="6"
                      fill="#33485C"
                      stroke="#2DD4BF"
                      strokeWidth="1.5"
                      strokeDasharray="6 4"
                  />
                </svg>

                {/* Interactive Hotspot Pin: After */}
                <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => setActivePin("after")}
                    style={{ left: "72%", top: "48%" }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                    aria-label="Detail bukti sesudah"
                >
                  <span className="absolute -inset-2 rounded-full bg-teal-bright/35 animate-ping" />
                  <span className="relative w-8 h-8 rounded-full bg-teal text-white border-2 border-white shadow-md flex items-center justify-center">
                  <Icon name="check" className="text-body-md" />
                </span>
                </button>
              </div>

              {/* LAYER 2 (Clipped Overlay): BEFORE — Damaged Road */}
              <div
                  className="absolute inset-0 bg-gradient-to-b from-[#F9E7D2] via-[#F4EFE6] to-[#3B3A38] flex flex-col justify-between p-4"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              >
                <div className="flex justify-start">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-3 py-1 font-label text-label-sm shadow-sm">
                  <Icon name="warning" className="text-[15px]" />
                  Temuan Warga (Sebelum)
                </span>
                </div>

                {/* Cracked Asphalt SVG Illustration */}
                <svg
                    viewBox="0 0 600 180"
                    className="w-full h-44 object-cover rounded-xl"
                    preserveAspectRatio="none"
                >
                  <rect width="600" height="180" fill="#464543" />
                  <rect y="0" width="600" height="26" fill="#7C6F5B" />
                  <rect y="154" width="600" height="26" fill="#7C6F5B" />
                  <line x1="0" y1="32" x2="600" y2="32" stroke="#D6D3D1" strokeWidth="2.5" strokeDasharray="18 8" />
                  <line x1="0" y1="148" x2="600" y2="148" stroke="#D6D3D1" strokeWidth="2.5" />
                  <line
                      x1="0"
                      y1="90"
                      x2="600"
                      y2="90"
                      stroke="#D97706"
                      strokeWidth="4"
                      strokeDasharray="34 24"
                  />
                  {/* Pothole & longitudinal crack */}
                  <ellipse cx="185" cy="58" rx="46" ry="18" fill="#292524" stroke="#F59E0B" strokeWidth="2" />
                  <path
                      d="M110 46 L150 56 L185 58 L235 49 L275 63"
                      stroke="#FBBF24"
                      strokeWidth="2.5"
                      fill="none"
                  />
                </svg>

                {/* Interactive Hotspot Pin: Before */}
                <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => setActivePin("before")}
                    style={{ left: "31%", top: "48%" }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                    aria-label="Detail temuan sebelum"
                >
                  <span className="absolute -inset-2 rounded-full bg-accent/40 animate-ping" />
                  <span className="relative w-8 h-8 rounded-full bg-light-primary text-light-on-primary border-2 border-white shadow-md flex items-center justify-center">
                  <Icon name="photo_camera" className="text-body-md" />
                </span>
                </button>
              </div>

              {/* Vertical Draggable Handle */}
              <div
                  style={{ left: `${sliderPos}%` }}
                  className="absolute inset-y-0 -translate-x-1/2 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.45)] pointer-events-none flex items-center justify-center"
              >
                <div className="w-10 h-10 rounded-full bg-deep-navy text-teal-bright border-2 border-white shadow-lg flex items-center justify-center">
                  <Icon name="code" className="text-title-md" />
                </div>
              </div>
            </div>

            {/* Active Pin Readout Bar */}
            <div className="rounded-xl bg-light-surface border border-soft-gray px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
              <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      activePin === "after"
                          ? "bg-status-teal-bg text-status-teal-text"
                          : "bg-status-amber-bg text-status-amber-text"
                  }`}
              >
                <Icon
                    name={activePin === "after" ? "verified" : "photo_camera"}
                    className="text-body-md"
                />
              </span>
                <p className="font-body text-body-sm text-navy truncate">
                  {activePin === "after"
                      ? "Bukti Perbaikan Dinas: Pengaspalan ulang selesai & terverifikasi pemeriksa."
                      : "Laporan Warga: Retak memanjang pada bahu jalan terdeteksi di KM 04+800."}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                    type="button"
                    onClick={() => {
                      setActivePin("before");
                      setSliderPos(78);
                    }}
                    className={`rounded-full px-2.5 py-1 font-label text-[11px] cursor-pointer transition-colors ${
                        activePin === "before"
                            ? "bg-light-primary text-light-on-primary"
                            : "bg-light-surface-container text-light-on-surface-variant"
                    }`}
                >
                  Sebelum
                </button>
                <button
                    type="button"
                    onClick={() => {
                      setActivePin("after");
                      setSliderPos(22);
                    }}
                    className={`rounded-full px-2.5 py-1 font-label text-[11px] cursor-pointer transition-colors ${
                        activePin === "after"
                            ? "bg-teal text-white"
                            : "bg-light-surface-container text-light-on-surface-variant"
                    }`}
                >
                  Sesudah
                </button>
              </div>
            </div>
          </section>

          {/* RIGHT (5 Cols): Interactive Role Action Sandbox */}
          <section
              aria-label="Simulasi interaksi peran"
              className="lg:col-span-5 rounded-xl bg-deep-navy text-dark-on-surface p-5 md:p-6 flex flex-col justify-between gap-5"
          >
            <div className="flex flex-col gap-4">
              <div>

                <h2 className="font-headline text-headline-sm text-white mt-0.5">
                  Cara Tiap Peran Bekerja
                </h2>
              </div>

              {/* Segmented Role Switcher */}
              <div className="grid grid-cols-3 gap-1.5 rounded-full bg-navy p-1 border border-dark-outline">
                {(["CITIZEN", "REVIEWER", "INSTITUTION"] as RoleTab[]).map((tab) => {
                  const meta = ROLE_SANDBOX[tab];
                  const selected = activeRole === tab;
                  return (
                      <button
                          key={tab}
                          type="button"
                          onClick={() => setActiveRole(tab)}
                          className={`rounded-full py-2 px-2.5 font-label text-label-sm transition-all cursor-pointer truncate ${
                              selected
                                  ? "bg-teal text-white shadow-sm"
                                  : "text-dark-on-surface-variant hover:text-white"
                          }`}
                      >
                        {meta.label.split(" ")[0]}
                      </button>
                  );
                })}
              </div>

              {/* Active Role Interactive Card */}
              <div className="rounded-xl bg-navy/85 border border-dark-outline p-4 flex flex-col gap-3.5">
                <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-teal-bright">
                  {currentSandbox.handle}
                </span>
                  <span className={`rounded-full px-2.5 py-0.5 font-label text-[11px] ${currentSandbox.accentPill}`}>
                  {currentSandbox.label}
                </span>
                </div>

                <div>
                  <h3 className="font-title text-title-md text-white">
                    {currentSandbox.headline}
                  </h3>
                  <p className="font-body text-body-sm text-dark-on-surface-variant mt-1">
                    {currentSandbox.caption}
                  </p>
                </div>

                {/* Interactive Action Button inside Sandbox */}
                <button
                    type="button"
                    onClick={() => triggerSandboxAction(activeRole)}
                    className={`w-full rounded-full py-2.5 px-4 font-label text-label-md flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        isTriggered
                            ? "bg-teal/25 border border-teal-bright text-teal-bright"
                            : "bg-light-primary hover:bg-light-primary-container text-light-on-primary shadow-sm"
                    }`}
                >
                  <Icon
                      name={isTriggered ? "check_circle" : currentSandbox.icon}
                      className="text-body-md"
                  />
                  <span>{isTriggered ? currentSandbox.doneLabel : currentSandbox.actionLabel}</span>
                </button>
              </div>
            </div>

            {/* Live Resulting Audit Feed */}
            <div className="rounded-xl bg-brand-navy border border-dark-outline p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-dark-on-surface-variant uppercase">
                Jejak Audit Langsung
              </span>
                <span
                    className={`rounded-full px-2.5 py-0.5 font-label text-[11px] transition-all ${
                        isTriggered
                            ? currentSandbox.resultingBadge
                            : "bg-white/10 text-dark-on-surface-variant"
                    }`}
                >
                {isTriggered ? currentSandbox.resultingStatus : "Menunggu Aksi"}
              </span>
              </div>

              <p className="font-body text-body-sm text-white/90">
                {isTriggered
                    ? currentSandbox.auditMessage
                    : "Klik tombol aksi di atas untuk melihat bagaimana perubahan tercatat permanen."}
              </p>
            </div>
          </section>
        </div>
      </div>
  );

  if (!loading && user) {
    return <AppShell>{content}</AppShell>;
  }

  return (
      <div className="min-h-screen bg-light-surface flex flex-col">
        <PublicNav />
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-10 py-8">
          {content}
        </main>
      </div>
  );
}