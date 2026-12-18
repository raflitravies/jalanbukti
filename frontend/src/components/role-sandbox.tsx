"use client";

import { useState } from "react";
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

const ROLE_TABS: RoleTab[] = ["CITIZEN", "REVIEWER", "INSTITUTION"];

export function RoleSandbox() {
  const [activeRole, setActiveRole] = useState<RoleTab>("CITIZEN");
  const [triggeredRoles, setTriggeredRoles] = useState<Record<RoleTab, boolean>>({
    CITIZEN: false,
    REVIEWER: false,
    INSTITUTION: false,
  });

  function triggerSandboxAction(role: RoleTab) {
    setTriggeredRoles((prev) => ({ ...prev, [role]: !prev[role] }));
  }

  const currentSandbox = ROLE_SANDBOX[activeRole];
  const isTriggered = triggeredRoles[activeRole];

  return (
    <section
      aria-label="Simulasi interaksi peran"
      className="lg:col-span-5 rounded-xl bg-deep-navy text-dark-on-surface p-5 md:p-6 flex flex-col justify-between gap-5"
    >
      <div className="flex flex-col gap-4">
        <div>
          <h2 className="font-headline text-headline-sm text-white mt-0.5">Cara Tiap Peran Bekerja</h2>
        </div>

        <div className="grid grid-cols-3 gap-1.5 rounded-full bg-navy p-1 border border-dark-outline">
          {ROLE_TABS.map((tab) => {
            const meta = ROLE_SANDBOX[tab];
            const selected = activeRole === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveRole(tab)}
                className={`rounded-full py-2 px-2.5 font-label text-label-sm transition-all cursor-pointer truncate ${
                  selected ? "bg-teal text-white shadow-sm" : "text-dark-on-surface-variant hover:text-white"
                }`}
              >
                {meta.label.split(" ")[0]}
              </button>
            );
          })}
        </div>

        <div className="rounded-xl bg-navy/85 border border-dark-outline p-4 flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-mono-sm text-teal-bright">{currentSandbox.handle}</span>
            <span
              className={`rounded-full px-2.5 py-0.5 font-label text-[11px] ${currentSandbox.accentPill}`}
            >
              {currentSandbox.label}
            </span>
          </div>

          <div>
            <h3 className="font-title text-title-md text-white">{currentSandbox.headline}</h3>
            <p className="font-body text-body-sm text-dark-on-surface-variant mt-1">
              {currentSandbox.caption}
            </p>
          </div>

          <button
            type="button"
            onClick={() => triggerSandboxAction(activeRole)}
            className={`w-full rounded-full py-2.5 px-4 font-label text-label-md flex items-center justify-center gap-2 transition-all cursor-pointer ${
              isTriggered
                ? "bg-teal/25 border border-teal-bright text-teal-bright"
                : "bg-light-primary hover:bg-light-primary-container text-light-on-primary shadow-sm"
            }`}
          >
            <Icon name={isTriggered ? "check_circle" : currentSandbox.icon} className="text-body-md" />
            <span>{isTriggered ? currentSandbox.doneLabel : currentSandbox.actionLabel}</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-brand-navy border border-dark-outline p-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-dark-on-surface-variant uppercase">
            Jejak Audit Langsung
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 font-label text-[11px] transition-all ${
              isTriggered ? currentSandbox.resultingBadge : "bg-white/10 text-dark-on-surface-variant"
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
  );
}
