"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui";

export type SignalState = "YELLOW" | "RED" | "GREEN";

interface AuthLayoutProps {
  children: ReactNode;
  signal?: SignalState;
}

const SIGNAL_CONFIG: Record<
    SignalState,
    {
      code: string;
      label: string;
      sublabel: string;
      pillClass: string;
      dotClass: string;
      beamColor: string;
    }
> = {
  YELLOW: {
    code: "GATE-02 // STANDBY",
    label: "Siaga Pemeriksaan",
    sublabel: "Menunggu verifikasi kredensial masuk",
    pillClass: "border-amber-400/30 bg-amber-400/10 text-amber-200",
    dotClass: "bg-amber-400 shadow-[0_0_12px_#fbbf24]",
    beamColor: "rgba(251, 191, 36, 0.14)",
  },
  RED: {
    code: "GATE-02 // HALT",
    label: "Akses Ditolak",
    sublabel: "Gerbang tertutup — kendaraan tertahan di garis batas",
    pillClass: "border-red-500/40 bg-red-500/15 text-red-200",
    dotClass: "bg-red-500 shadow-[0_0_12px_#ef4444]",
    beamColor: "rgba(239, 68, 68, 0.18)",
  },
  GREEN: {
    code: "GATE-02 // CLEAR",
    label: "Jalur Terbuka",
    sublabel: "Identitas terverifikasi — kendaraan melintas",
    pillClass: "border-emerald-400/35 bg-emerald-400/15 text-emerald-200",
    dotClass: "bg-emerald-400 shadow-[0_0_12px_#34d399]",
    beamColor: "rgba(52, 211, 153, 0.2)",
  },
};

export function AuthLayout({ children, signal = "YELLOW" }: AuthLayoutProps) {
  const cfg = SIGNAL_CONFIG[signal];

  return (
      <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-light-surface">
        <style>{`
        @keyframes carApproachStop {
          0% {
            transform: translate(-270px, 124px);
            opacity: 0;
          }
          18% {
            opacity: 1;
          }
          100% {
            transform: translate(0px, 0px);
            opacity: 1;
          }
        }
        @keyframes carDriveThrough {
          0% {
            transform: translate(-270px, 124px);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translate(430px, -197px);
            opacity: 0;
          }
        }
        .jb-car-hidden {
          opacity: 0;
          transform: translate(-270px, 124px);
          pointer-events: none;
        }
        .jb-car-stop {
          animation: carApproachStop 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .jb-car-pass {
          animation: carDriveThrough 1.25s cubic-bezier(0.25, 0.1, 0.25, 1) forwards;
        }
      `}</style>

        {/* PANEL KIRI: Sticky Full-Height Corridor */}
        <aside className="hidden lg:flex lg:col-span-6 lg:sticky lg:top-0 lg:h-screen flex-col justify-between bg-[#081426] text-white relative overflow-hidden select-none">
          {/* Architectural Grid & Ambient Glow */}
          <div
              className="pointer-events-none absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                    "linear-gradient(to right, #93C5FD 1px, transparent 1px), linear-gradient(to bottom, #93C5FD 1px, transparent 1px)",
                backgroundSize: "48px 48px",
              }}
          />
          <div
              className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[420px] rounded-full blur-3xl transition-colors duration-500"
              style={{ background: cfg.beamColor }}
          />

          {/* Top Bar: Brand & Live Signal Badge */}
          <div className="relative z-10 flex items-center justify-between px-10 pt-9 xl:px-14 xl:pt-11">
            <Link href="/" className="inline-flex items-center gap-3 group">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 transition-transform group-hover:scale-105">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/pantau-publik-logo.png" alt="" aria-hidden="true" className="h-full w-full object-contain" />
            </span>
              <div className="flex flex-col">
              <span className="font-headline text-base font-bold tracking-tight text-white">
                Pantau Publik
              </span>
                <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
                Public Infrastructure Ledger
              </span>
              </div>
            </Link>

            <div
                className={`inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 font-mono text-xs transition-all duration-300 ${cfg.pillClass}`}
            >
              <span className={`h-2 w-2 rounded-full transition-all duration-300 ${cfg.dotClass}`} />
              <span>{cfg.code}</span>
            </div>
          </div>

          {/* Center Scene: Isometric Road, Gantry Traffic Light & Vehicle */}
          <div className="relative z-10 my-auto w-full flex items-center justify-center">
            <svg
                viewBox="0 0 640 360"
                className="w-full h-auto block overflow-visible"
                role="img"
                aria-label="Visualisasi gerbang lalu lintas Pantau Publik"
            >
              <defs>
                <linearGradient id="jbRoadSurface" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0%" stopColor="#0B192E" />
                  <stop offset="55%" stopColor="#102442" />
                  <stop offset="100%" stopColor="#081426" stopOpacity="0.25" />
                </linearGradient>

                <linearGradient id="jbHeadlightCone" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0" />
                </linearGradient>

                <linearGradient id="jbBrakeGlow" x1="1" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EF4444" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
                </linearGradient>

                <linearGradient id="jbCarRoofGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#E2E8F0" />
                </linearGradient>

                <linearGradient id="jbCarSideGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#CBD5E1" />
                  <stop offset="100%" stopColor="#94A3B8" />
                </linearGradient>

                <linearGradient id="jbGlassGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#1E3A5F" />
                  <stop offset="55%" stopColor="#0F172A" />
                  <stop offset="100%" stopColor="#09111E" />
                </linearGradient>

                <radialGradient id="jbSignalPool" cx="50%" cy="50%" r="50%">
                  <stop
                      offset="0%"
                      stopColor={
                        signal === "RED"
                            ? "#EF4444"
                            : signal === "GREEN"
                                ? "#10B981"
                                : "#F59E0B"
                      }
                      stopOpacity="0.34"
                  />
                  <stop offset="100%" stopColor="#081426" stopOpacity="0" />
                </radialGradient>

                <filter id="jbLensBloom" x="-80%" y="-80%" width="260%" height="260%">
                  <feGaussianBlur stdDeviation="5.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Pantulan Cahaya Lampu di Aspal */}
              <ellipse cx="370" cy="195" rx="135" ry="48" fill="url(#jbSignalPool)" />

              {/* Badan Jalan Perspektif Diagonal */}
              <polygon points="-40,295 560,20 680,75 120,360" fill="url(#jbRoadSurface)" />

              {/* Garis Tepi Jalan */}
              <line
                  x1="-40"
                  y1="295"
                  x2="560"
                  y2="20"
                  stroke="#38BDF8"
                  strokeOpacity="0.3"
                  strokeWidth="2"
              />
              <line
                  x1="120"
                  y1="360"
                  x2="680"
                  y2="75"
                  stroke="#38BDF8"
                  strokeOpacity="0.3"
                  strokeWidth="2"
              />

              {/* Marka Putus-Putus Tengah Jalan */}
              <line
                  x1="35"
                  y1="328"
                  x2="625"
                  y2="46"
                  stroke="#93C5FD"
                  strokeOpacity="0.45"
                  strokeWidth="3"
                  strokeDasharray="18 18"
              />

              {/* Garis Henti (Stop Line) */}
              <line
                  x1="305"
                  y1="156"
                  x2="412"
                  y2="206"
                  stroke={signal === "RED" ? "#FCA5A5" : "#E2E8F0"}
                  strokeOpacity={signal === "RED" ? "0.95" : "0.65"}
                  strokeWidth="3.5"
                  strokeLinecap="round"
              />

              {/* Patok KM 02 */}
              <g transform="translate(155, 178)">
                <line x1="0" y1="0" x2="0" y2="20" stroke="#475569" strokeWidth="2" />
                <rect
                    x="-18"
                    y="-14"
                    width="36"
                    height="15"
                    rx="3"
                    fill="#0F2342"
                    stroke="#334155"
                    strokeWidth="1"
                />
                <text
                    x="0"
                    y="-4"
                    textAnchor="middle"
                    fill="#93C5FD"
                    fontSize="8"
                    fontFamily="monospace"
                    fontWeight="700"
                >
                  KM 02
                </text>
              </g>

              {/* KENDARAAN INSPEKSI SEDAN ISOMETRIK PRESISI */}
              <g
                  className={
                    signal === "GREEN"
                        ? "jb-car-pass"
                        : signal === "RED"
                            ? "jb-car-stop"
                            : "jb-car-hidden"
                  }
              >
                {/* Sorot Lampu Depan */}
                <polygon points="302,179 442,110 474,144 338,196" fill="url(#jbHeadlightCone)" />

                {/* Sorot Lampu Rem Belakang saat Berhenti di Lampu Merah */}
                {signal === "RED" && (
                    <polygon points="184,230 112,265 144,288 224,250" fill="url(#jbBrakeGlow)" />
                )}

                {/* Bayangan Bawah Mobil (Soft Ground Shadow) */}
                <polygon
                    points="179,241 299,186 347,208 227,263"
                    fill="#020617"
                    opacity="0.78"
                />

                {/* Panel Samping Kanan Bodi Bawah */}
                <polygon
                    points="227,240 311,201 340,190 343,202 227,255"
                    fill="url(#jbCarSideGrad)"
                />

                {/* Side Skirt Gelap Bawah */}
                <polygon
                    points="227,252 343,199 343,203 227,256"
                    fill="#334155"
                />

                {/* Fasia Depan / Grille & Bumper */}
                <polygon
                    points="300,172 340,190 341,201 301,183"
                    fill="#1E293B"
                />
                {/* Aksen Grille Biru Muda */}
                <line
                    x1="312"
                    y1="181"
                    x2="328"
                    y2="189"
                    stroke="#38BDF8"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                />

                {/* Bumper & Panel Belakang */}
                <polygon
                    points="183,220 227,240 227,255 183,235"
                    fill="#475569"
                />
                {/* Lis Bumper Bawah Belakang */}
                <polygon
                    points="183,231 227,251 227,255 183,235"
                    fill="#1E293B"
                />

                {/* Kap Mesin (Hood) */}
                <polygon
                    points="267,181 311,201 340,190 300,172"
                    fill="url(#jbCarRoofGrad)"
                />
                {/* Garis Lekuk Kap Mesin */}
                <line
                    x1="278"
                    y1="185"
                    x2="311"
                    y2="177"
                    stroke="#CBD5E1"
                    strokeWidth="0.9"
                />
                <line
                    x1="298"
                    y1="194"
                    x2="329"
                    y2="186"
                    stroke="#CBD5E1"
                    strokeWidth="0.9"
                />

                {/* Bagasi Belakang (Trunk Deck) */}
                <polygon
                    points="183,220 227,240 244,231 202,212"
                    fill="url(#jbCarRoofGrad)"
                />

                {/* Garis Livery Biru Pantau Publik di Samping Pintu */}
                <line
                    x1="234"
                    y1="243"
                    x2="316"
                    y2="205"
                    stroke="#1D4ED8"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                />
                <line
                    x1="238"
                    y1="247"
                    x2="296"
                    y2="220"
                    stroke="#38BDF8"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                />

                {/* Kabin Utama (Pilar A, B, C + Atap) */}
                <polygon
                    points="202,212 219,193 255,176 289,192 310,200 244,231"
                    fill="#F8FAFC"
                    stroke="#CBD5E1"
                    strokeWidth="0.7"
                />

                {/* Panel Atap Atas (Roof) */}
                <polygon
                    points="219,193 255,176 289,192 253,209"
                    fill="#FFFFFF"
                />

                {/* Kaca Depan (Windshield) */}
                <polygon
                    points="256,178 287,192 306,199 269,182"
                    fill="url(#jbGlassGrad)"
                />
                {/* Kilau Kaca Depan */}
                <line
                    x1="262"
                    y1="181"
                    x2="283"
                    y2="191"
                    stroke="#93C5FD"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    opacity="0.55"
                />

                {/* Kaca Belakang (Rear Windshield) */}
                <polygon
                    points="204,213 220,195 250,209 241,230"
                    fill="url(#jbGlassGrad)"
                />

                {/* Kaca Samping Kanan (Jendela Belakang & Depan) */}
                <polygon
                    points="246,229 254,211 270,203 267,219"
                    fill="url(#jbGlassGrad)"
                />
                <polygon
                    points="271,217 274,201 288,194 305,200"
                    fill="url(#jbGlassGrad)"
                />

                {/* Spion Samping Kanan & Kiri */}
                <polygon points="291,196 297,199 295,202 289,199" fill="#1E293B" />
                <polygon points="262,178 267,175 269,178 264,181" fill="#1E293B" />

                {/* Lightbar Tipis di Atap (Identitas Kendaraan Inspeksi) */}
                <g transform="translate(254, 192) rotate(25)">
                  <rect x="-9" y="-2.2" width="18" height="4.2" rx="1.6" fill="#0F172A" />
                  <rect x="-7.5" y="-1.2" width="6.5" height="2.2" rx="0.9" fill="#38BDF8" />
                  <rect x="1" y="-1.2" width="6.5" height="2.2" rx="0.9" fill="#F8FAFC" />
                </g>

                {/* Roda Belakang Kanan + Velg Alloy */}
                <g transform="translate(251, 243) rotate(-25)">
                  <ellipse cx="0" cy="0" rx="11" ry="8" fill="#090D16" stroke="#1E293B" strokeWidth="1.2" />
                  <ellipse cx="0" cy="0" rx="6" ry="4.2" fill="#94A3B8" />
                  <ellipse cx="0" cy="0" rx="2.4" ry="1.8" fill="#0F172A" />
                </g>

                {/* Roda Depan Kanan + Velg Alloy */}
                <g transform="translate(320, 211) rotate(-25)">
                  <ellipse cx="0" cy="0" rx="11" ry="8" fill="#090D16" stroke="#1E293B" strokeWidth="1.2" />
                  <ellipse cx="0" cy="0" rx="6" ry="4.2" fill="#94A3B8" />
                  <ellipse cx="0" cy="0" rx="2.4" ry="1.8" fill="#0F172A" />
                </g>

                {/* Lampu Depan LED */}
                <polygon
                    points="302,175 310,179 309,182 301,178"
                    fill="#FFFFFF"
                    filter="url(#jbLensBloom)"
                />
                <polygon
                    points="331,189 339,193 338,196 330,192"
                    fill="#FFFFFF"
                    filter="url(#jbLensBloom)"
                />

                {/* Lampu Rem LED Belakang */}
                <polygon
                    points="185,223 193,227 192,231 184,227"
                    fill={signal === "RED" ? "#FF3B3B" : "#DC2626"}
                    filter={signal === "RED" ? "url(#jbLensBloom)" : undefined}
                />
                <polygon
                    points="217,238 225,242 224,246 216,242"
                    fill={signal === "RED" ? "#FF3B3B" : "#DC2626"}
                    filter={signal === "RED" ? "url(#jbLensBloom)" : undefined}
                />
              </g>

              {/* TIANG GANTRY LAMPU LALU LINTAS */}
              <g transform="translate(360, 74)">
                {/* Tiang Vertikal */}
                <rect x="68" y="24" width="6" height="122" rx="3" fill="#1E293B" />
                <rect x="69" y="24" width="2" height="122" fill="#475569" opacity="0.6" />
                <ellipse
                    cx="71"
                    cy="146"
                    rx="14"
                    ry="4.5"
                    fill="#0F172A"
                    stroke="#334155"
                    strokeWidth="1"
                />

                {/* Lengan Horizontal */}
                <path
                    d="M-36 32 L68 32 Q74 32 74 38"
                    fill="none"
                    stroke="#1E293B"
                    strokeWidth="5"
                    strokeLinecap="round"
                />
                <line
                    x1="-34"
                    y1="30.5"
                    x2="66"
                    y2="30.5"
                    stroke="#64748B"
                    strokeWidth="1"
                    opacity="0.6"
                />

                {/* Housing 3 Lampu */}
                <rect
                    x="-30"
                    y="18"
                    width="74"
                    height="26"
                    rx="8"
                    fill="#091322"
                    stroke="#334155"
                    strokeWidth="1.5"
                />

                {/* Lensa Merah */}
                <circle
                    cx="-13"
                    cy="31"
                    r="6"
                    fill={signal === "RED" ? "#EF4444" : "#3B181E"}
                    filter={signal === "RED" ? "url(#jbLensBloom)" : undefined}
                />
                {/* Lensa Kuning */}
                <circle
                    cx="7"
                    cy="31"
                    r="6"
                    fill={signal === "YELLOW" ? "#F59E0B" : "#3B2D14"}
                    filter={signal === "YELLOW" ? "url(#jbLensBloom)" : undefined}
                />
                {/* Lensa Hijau */}
                <circle
                    cx="27"
                    cy="31"
                    r="6"
                    fill={signal === "GREEN" ? "#10B981" : "#12352B"}
                    filter={signal === "GREEN" ? "url(#jbLensBloom)" : undefined}
                />
              </g>
            </svg>
          </div>

          {/* Bottom Telemetry Status Strip */}
          <div className="relative z-10 flex items-center justify-between border-t border-white/10 bg-[#050D1A]/80 backdrop-blur-md px-10 py-4 xl:px-14 text-xs">
            <div className="flex items-center gap-2.5">
              <span className={`h-2 w-2 rounded-full ${cfg.dotClass}`} />
              <span className="font-label text-white">{cfg.label}</span>
              <span className="hidden xl:inline text-slate-400">— {cfg.sublabel}</span>
            </div>
            <span className="font-mono text-[11px] text-slate-400">RUAS 02–04</span>
          </div>
        </aside>

        {/* PANEL KANAN: Form Autentikasi */}
        <main className="lg:col-span-6 flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
          <header className="mx-auto flex w-full max-w-[420px] items-center justify-between">
            <Link href="/" className="flex lg:invisible items-center gap-2.5 group">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-light-outline-variant p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/pantau-publik-logo.png" alt="" aria-hidden="true" className="h-full w-full object-contain" />
            </span>
              <span className="font-headline text-base font-bold text-light-on-surface">
              Pantau Publik
            </span>
            </Link>

            <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container px-4 py-2 font-label text-label-md text-light-on-surface transition-colors hover:border-accent hover:text-accent"
            >
              <Icon name="arrow_back" className="text-base" />
              <span>Kembali ke Home</span>
            </Link>
          </header>

          <div className="mx-auto my-auto w-full max-w-[420px] py-8 flex flex-col gap-6">
            {children}
          </div>

          <footer className="mx-auto w-full max-w-[420px] text-center lg:text-left text-xs text-light-on-surface-variant">
            © 2026 Pantau Publik · Sistem Akuntabilitas Infrastruktur Publik
          </footer>
        </main>
      </div>
  );
}