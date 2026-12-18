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
    pillClass: "border-[#0B2A4A]/15 bg-white/85 text-[#0B2A4A]",
    dotClass: "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.55)]",
    beamColor: "rgba(11, 42, 74, 0.08)",
  },
  RED: {
    code: "GATE-02 // HALT",
    label: "Akses Ditolak",
    sublabel: "Gerbang tertutup — kendaraan tertahan di garis batas",
    pillClass: "border-red-300/80 bg-red-50/90 text-red-800",
    dotClass: "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.55)]",
    beamColor: "rgba(239, 68, 68, 0.12)",
  },
  GREEN: {
    code: "GATE-02 // CLEAR",
    label: "Jalur Terbuka",
    sublabel: "Identitas terverifikasi — kendaraan melintas",
    pillClass: "border-emerald-300/80 bg-emerald-50/90 text-emerald-800",
    dotClass: "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.55)]",
    beamColor: "rgba(16, 185, 129, 0.12)",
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

        <aside className="hidden lg:flex lg:col-span-6 lg:sticky lg:top-0 lg:h-screen flex-col justify-between bg-gradient-to-br from-[#EEF4FA] via-[#E1EBF5] to-[#CEDCEB] text-[#0B2A4A] relative overflow-hidden select-none border-r border-[#C5D4E4]">
          {/* Architectural grid aligned with brand navy */}
          <div
              className="pointer-events-none absolute inset-0 opacity-[0.08]"
              style={{
                backgroundImage:
                    "linear-gradient(to right, #0B2A4A 1px, transparent 1px), linear-gradient(to bottom, #0B2A4A 1px, transparent 1px)",
                backgroundSize: "44px 44px",
              }}
          />
          {/* Soft vignette so edges feel grounded */}
          <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                    "radial-gradient(circle at 50% 45%, rgba(255,255,255,0.55) 0%, rgba(206,220,235,0) 68%)",
              }}
          />
          {/* Subtle state-reactive halo */}
          <div
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[380px] w-[380px] rounded-full blur-3xl transition-colors duration-500"
              style={{ background: cfg.beamColor }}
          />

          {/* Top bar */}
          <div className="relative z-10 flex items-center justify-between px-10 pt-9 xl:px-14 xl:pt-11">
            <Link href="/" className="inline-flex items-center gap-3 group">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#C5D4E4] shadow-sm p-1 transition-transform group-hover:scale-105">
              <img
                  src="/images/pantau-publik-logo.png"
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full object-contain"
              />
            </span>
              <div className="flex flex-col">
              <span className="font-headline text-base font-bold tracking-tight text-[#0B2A4A]">
                Pantau Publik
              </span>
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#4A6583]">
                Public Infrastructure Ledger
              </span>
              </div>
            </Link>

            <div
                className={`inline-flex items-center gap-2.5 rounded-full border backdrop-blur-sm px-3.5 py-1.5 font-mono text-xs transition-all duration-300 shadow-sm ${cfg.pillClass}`}
            >
              <span className={`h-2 w-2 rounded-full transition-all duration-300 ${cfg.dotClass}`} />
              <span>{cfg.code}</span>
            </div>
          </div>

          {/* Center isometric road & gantry */}
          <div className="relative z-10 my-auto w-full flex items-center justify-center">
            <svg
                viewBox="0 0 640 360"
                className="w-full h-auto block overflow-visible"
                role="img"
                aria-label="Visualisasi gerbang lalu lintas Pantau Publik"
            >
              <defs>
                {/* Aspal solid penuh sampai ujung tanpa pudar */}
                <linearGradient id="jbRoadSurface" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0%" stopColor="#122B4A" />
                  <stop offset="50%" stopColor="#1E3F66" />
                  <stop offset="100%" stopColor="#264B78" />
                </linearGradient>

                {/* Sisi ketebalan jalan */}
                <linearGradient id="jbRoadBase" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#0B1E34" />
                  <stop offset="100%" stopColor="#1A3554" />
                </linearGradient>

                {/* Bayangan lembut di bawah jalan */}
                <linearGradient id="jbRoadShadow" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0%" stopColor="#0B2A4A" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#0B2A4A" stopOpacity="0.08" />
                </linearGradient>

                {/* Subtle daytime headlight */}
                <linearGradient id="jbHeadlightCone" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0" />
                </linearGradient>

                {/* Brake glow */}
                <linearGradient id="jbBrakeGlow" x1="1" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EF4444" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
                </linearGradient>

                <linearGradient id="jbCarRoofGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#E2EBF4" />
                </linearGradient>

                <linearGradient id="jbCarSideGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#DCE6F1" />
                  <stop offset="100%" stopColor="#94A9BF" />
                </linearGradient>

                <linearGradient id="jbGlassGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="50%" stopColor="#1E3A8A" />
                  <stop offset="100%" stopColor="#0B2A4A" />
                </linearGradient>

                <radialGradient id="jbSignalPool" cx="50%" cy="50%" r="50%">
                  <stop
                      offset="0%"
                      stopColor={signal === "RED" ? "#EF4444" : signal === "GREEN" ? "#10B981" : "#F59E0B"}
                      stopOpacity="0.2"
                  />
                  <stop
                      offset="100%"
                      stopColor={signal === "RED" ? "#EF4444" : signal === "GREEN" ? "#10B981" : "#F59E0B"}
                      stopOpacity="0"
                  />
                </radialGradient>

                <filter id="jbLensBloom" x="-80%" y="-80%" width="260%" height="260%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Bayangan jalan penuh dari kiri ke kanan */}
              <polygon points="-280,420 880,-112 880,18 -280,550" fill="url(#jbRoadShadow)" />

              {/* Ketebalan sisi bawah jalan penuh */}
              <polygon points="-280,534 880,2 880,11 -280,543" fill="url(#jbRoadBase)" />

              {/* Permukaan aspal penuh sampai ke luar tepi */}
              <polygon points="-280,405 880,-127 880,2 -280,534" fill="url(#jbRoadSurface)" />

              {/* Subtle light pool from signal */}
              <ellipse cx="370" cy="195" rx="135" ry="48" fill="url(#jbSignalPool)" />

              {/* Garis tepi putih penuh */}
              <line x1="-280" y1="405" x2="880" y2="-127" stroke="#E2EBF4" strokeOpacity="0.85" strokeWidth="2.5" />
              <line x1="-280" y1="534" x2="880" y2="2" stroke="#E2EBF4" strokeOpacity="0.85" strokeWidth="2.5" />

              {/* Garis tengah putus-putus penuh */}
              <line
                  x1="-280"
                  y1="469"
                  x2="880"
                  y2="-62"
                  stroke="#FFFFFF"
                  strokeOpacity="0.75"
                  strokeWidth="3"
                  strokeDasharray="18 18"
              />

              {/* Stop line */}
              <line
                  x1="305"
                  y1="156"
                  x2="412"
                  y2="206"
                  stroke={signal === "RED" ? "#FCA5A5" : "#FFFFFF"}
                  strokeOpacity={signal === "RED" ? "0.95" : "0.9"}
                  strokeWidth="3.5"
                  strokeLinecap="round"
              />

              {/* KM 02 marker */}
              <g transform="translate(155, 178)">
                <line x1="0" y1="0" x2="0" y2="22" stroke="#4A6583" strokeWidth="2" />
                <rect
                    x="-19"
                    y="-15"
                    width="38"
                    height="16"
                    rx="3.5"
                    fill="#FFFFFF"
                    stroke="#0B2A4A"
                    strokeOpacity="0.35"
                    strokeWidth="1"
                />
                <text
                    x="0"
                    y="-4.5"
                    textAnchor="middle"
                    fill="#0B2A4A"
                    fontSize="8"
                    fontFamily="monospace"
                    fontWeight="700"
                >
                  KM 02
                </text>
              </g>

              {/* Car group */}
              <g
                  className={
                    signal === "GREEN" ? "jb-car-pass" : signal === "RED" ? "jb-car-stop" : "jb-car-hidden"
                  }
              >
                <polygon points="302,179 442,110 474,144 338,196" fill="url(#jbHeadlightCone)" />

                {signal === "RED" && (
                    <polygon points="184,230 112,265 144,288 224,250" fill="url(#jbBrakeGlow)" />
                )}

                <polygon points="179,241 299,186 347,208 227,263" fill="#071628" opacity="0.4" />

                <polygon points="227,240 311,201 340,190 343,202 227,255" fill="url(#jbCarSideGrad)" />

                <polygon points="227,252 343,199 343,203 227,256" fill="#1E3552" />

                <polygon points="300,172 340,190 341,201 301,183" fill="#122B4A" />

                <line
                    x1="312"
                    y1="181"
                    x2="328"
                    y2="189"
                    stroke="#38BDF8"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                />

                <polygon points="183,220 227,240 227,255 183,235" fill="#4A6583" />

                <polygon points="183,231 227,251 227,255 183,235" fill="#122B4A" />

                <polygon points="267,181 311,201 340,190 300,172" fill="url(#jbCarRoofGrad)" />

                <line x1="278" y1="185" x2="311" y2="177" stroke="#C5D4E4" strokeWidth="0.9" />
                <line x1="298" y1="194" x2="329" y2="186" stroke="#C5D4E4" strokeWidth="0.9" />

                <polygon points="183,220 227,240 244,231 202,212" fill="url(#jbCarRoofGrad)" />

                <line
                    x1="234"
                    y1="243"
                    x2="316"
                    y2="205"
                    stroke="#0B2A4A"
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

                <polygon
                    points="202,212 219,193 255,176 289,192 310,200 244,231"
                    fill="#F8FAFC"
                    stroke="#94A9BF"
                    strokeWidth="0.8"
                />

                <polygon points="219,193 255,176 289,192 253,209" fill="#FFFFFF" />

                <polygon points="256,178 287,192 306,199 269,182" fill="url(#jbGlassGrad)" />

                <line
                    x1="262"
                    y1="181"
                    x2="283"
                    y2="191"
                    stroke="#BFDBFE"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    opacity="0.7"
                />

                <polygon points="204,213 220,195 250,209 241,230" fill="url(#jbGlassGrad)" />

                <polygon points="246,229 254,211 270,203 267,219" fill="url(#jbGlassGrad)" />
                <polygon points="271,217 274,201 288,194 305,200" fill="url(#jbGlassGrad)" />

                <polygon points="291,196 297,199 295,202 289,199" fill="#122B4A" />
                <polygon points="262,178 267,175 269,178 264,181" fill="#122B4A" />

                <g transform="translate(254, 192) rotate(25)">
                  <rect x="-9" y="-2.2" width="18" height="4.2" rx="1.6" fill="#0B2A4A" />
                  <rect x="-7.5" y="-1.2" width="6.5" height="2.2" rx="0.9" fill="#38BDF8" />
                  <rect x="1" y="-1.2" width="6.5" height="2.2" rx="0.9" fill="#F8FAFC" />
                </g>

                <g transform="translate(251, 243) rotate(-25)">
                  <ellipse cx="0" cy="0" rx="11" ry="8" fill="#071628" stroke="#1E3552" strokeWidth="1.2" />
                  <ellipse cx="0" cy="0" rx="6" ry="4.2" fill="#DCE6F1" />
                  <ellipse cx="0" cy="0" rx="2.4" ry="1.8" fill="#0B2A4A" />
                </g>

                <g transform="translate(320, 211) rotate(-25)">
                  <ellipse cx="0" cy="0" rx="11" ry="8" fill="#071628" stroke="#1E3552" strokeWidth="1.2" />
                  <ellipse cx="0" cy="0" rx="6" ry="4.2" fill="#DCE6F1" />
                  <ellipse cx="0" cy="0" rx="2.4" ry="1.8" fill="#0B2A4A" />
                </g>

                <polygon points="302,175 310,179 309,182 301,178" fill="#FFFFFF" />
                <polygon points="331,189 339,193 338,196 330,192" fill="#FFFFFF" />

                <polygon
                    points="185,223 193,227 192,231 184,227"
                    fill={signal === "RED" ? "#EF4444" : "#DC2626"}
                    filter={signal === "RED" ? "url(#jbLensBloom)" : undefined}
                />
                <polygon
                    points="217,238 225,242 224,246 216,242"
                    fill={signal === "RED" ? "#EF4444" : "#DC2626"}
                    filter={signal === "RED" ? "url(#jbLensBloom)" : undefined}
                />
              </g>

              {/* Traffic light gantry matched to brand navy */}
              <g transform="translate(360, 74)">
                <rect x="68" y="24" width="6" height="122" rx="3" fill="#0B2A4A" />
                <rect x="69" y="24" width="2" height="122" fill="#4A6583" opacity="0.65" />
                <ellipse cx="71" cy="146" rx="14" ry="4.5" fill="#122B4A" stroke="#335276" strokeWidth="1" />

                <path
                    d="M-36 32 L68 32 Q74 32 74 38"
                    fill="none"
                    stroke="#0B2A4A"
                    strokeWidth="5"
                    strokeLinecap="round"
                />
                <line x1="-34" y1="30.5" x2="66" y2="30.5" stroke="#6483A4" strokeWidth="1" opacity="0.7" />

                <rect
                    x="-30"
                    y="18"
                    width="74"
                    height="26"
                    rx="8"
                    fill="#071B32"
                    stroke="#2B4C72"
                    strokeWidth="1.5"
                />

                <circle
                    cx="-13"
                    cy="31"
                    r="6"
                    fill={signal === "RED" ? "#EF4444" : "#3E1B20"}
                    filter={signal === "RED" ? "url(#jbLensBloom)" : undefined}
                />

                <circle
                    cx="7"
                    cy="31"
                    r="6"
                    fill={signal === "YELLOW" ? "#F59E0B" : "#443417"}
                    filter={signal === "YELLOW" ? "url(#jbLensBloom)" : undefined}
                />

                <circle
                    cx="27"
                    cy="31"
                    r="6"
                    fill={signal === "GREEN" ? "#10B981" : "#12342C"}
                    filter={signal === "GREEN" ? "url(#jbLensBloom)" : undefined}
                />
              </g>
            </svg>
          </div>

          {/* Bottom status bar */}
          <div className="relative z-10 flex items-center justify-between border-t border-[#C5D4E4] bg-white/70 backdrop-blur-md px-10 py-4 xl:px-14 text-xs">
            <div className="flex items-center gap-2.5">
              <span className={`h-2 w-2 rounded-full ${cfg.dotClass}`} />
              <span className="font-label text-[#0B2A4A]">{cfg.label}</span>
              <span className="hidden xl:inline text-[#4A6583]">— {cfg.sublabel}</span>
            </div>
            <span className="font-mono text-[11px] text-[#4A6583]">RUAS 02–04</span>
          </div>
        </aside>

        <main className="lg:col-span-6 flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
          <header className="enter-down mx-auto flex w-full max-w-[420px] items-center justify-between">
            <Link href="/" className="flex lg:invisible items-center gap-2.5 group">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-light-outline-variant p-1">
              <img
                  src="/images/pantau-publik-logo.png"
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full object-contain"
              />
            </span>
              <span className="font-headline text-base font-bold text-light-on-surface">Pantau Publik</span>
            </Link>

            <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container px-4 py-2 font-label text-label-md text-light-on-surface transition-colors hover:border-accent hover:text-accent"
            >
              <Icon name="arrow_back" className="text-base" />
              <span>Kembali ke Home</span>
            </Link>
          </header>

          <div className="stagger mx-auto my-auto w-full max-w-[420px] py-8 flex flex-col gap-6">
            {children}
          </div>

          <footer className="mx-auto w-full max-w-[420px] text-center lg:text-left text-xs text-light-on-surface-variant">
            © 2026 Pantau Publik · Sistem Akuntabilitas Infrastruktur Publik
          </footer>
        </main>
      </div>
  );
}
