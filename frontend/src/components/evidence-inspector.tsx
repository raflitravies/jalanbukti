"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Icon } from "@/components/ui";
import { SCENE_ART } from "@/components/evidence-scenes";
import { useInView, usePrefersReducedMotion } from "@/components/motion";

interface Pin {
  x: number;
  y: number;
}

interface Scene {
  id: string;
  code: string;
  title: string;
  icon: string;
  photo: string;
  finding: string;
  repair: string;
  pins: { before: Pin; after: Pin } | null;
}

const SCENES: Scene[] = [
  {
    id: "road",
    code: "JB-2026-001",
    title: "Pemeliharaan Berkala Jalan",
    icon: "edit_road",
    photo: "/images/kategori-jalan.jpg",
    finding: "Laporan Warga: lubang dan retak memanjang pada bahu jalan terdeteksi di KM 04+800.",
    repair: "Bukti Perbaikan Dinas: pengaspalan ulang selesai dan terverifikasi pemeriksa.",
    pins: { before: { x: 32, y: 38 }, after: { x: 72, y: 68 } },
  },
  {
    id: "drainage",
    code: "JB-2026-003",
    title: "Pemeliharaan Drainase dan Saluran Air",
    icon: "water_drop",
    photo: "/images/kategori-drainase.jpg",
    finding: "Laporan Warga: saluran tersumbat sampah dan lumpur, air meluap ke badan jalan.",
    repair: "Bukti Perbaikan Dinas: saluran dikeruk, penutup terpasang, air mengalir lancar.",
    pins: { before: { x: 22, y: 52 }, after: { x: 72, y: 52 } },
  },
  {
    id: "sidewalk",
    code: "JB-2026-004",
    title: "Pemeliharaan Trotoar dan Fasilitas Pejalan Kaki",
    icon: "accessible",
    photo: "/images/kategori-trotoar.jpg",
    finding: "Laporan Warga: ubin pecah dan hilang, jalur pemandu pejalan kaki terputus.",
    repair: "Bukti Perbaikan Dinas: ubin diratakan dan jalur pemandu tersambung kembali.",
    pins: { before: { x: 37, y: 48 }, after: { x: 78, y: 48 } },
  },
  {
    id: "lighting",
    code: "JB-2026-005",
    title: "Pemeliharaan Penerangan Jalan Umum (PJU)",
    icon: "lightbulb",
    photo: "/images/kategori-pju.jpg",
    finding: "Laporan Warga: lampu jalan mati sehingga ruas gelap saat malam hari.",
    repair: "Bukti Perbaikan Dinas: lampu PJU diganti dan kembali menyala normal.",
    pins: { before: { x: 30, y: 30 }, after: { x: 74, y: 30 } },
  },
  {
    id: "signage",
    code: "JB-2026-006",
    title: "Pemeliharaan Rambu dan Marka Jalan",
    icon: "signpost",
    photo: "/images/kategori-rambu-marka.jpg",
    finding: "Laporan Warga: marka jalan memudar dan rambu batas kecepatan miring serta berkarat.",
    repair: "Bukti Perbaikan Dinas: marka dicat ulang dan rambu ditegakkan kembali.",
    pins: { before: { x: 39, y: 76 }, after: { x: 84, y: 33 } },
  },
  {
    id: "general",
    code: "JB-2026-002",
    title: "Pemeliharaan Infrastruktur Berkala",
    icon: "domain",
    photo: "/images/kategori-umum.jpg",
    finding: "Laporan Warga: berbagai fasilitas publik di satu wilayah tercatat bermasalah.",
    repair: "Bukti Perbaikan Dinas: seluruh fasilitas ditindaklanjuti dan terverifikasi dalam satu linimasa.",
    pins: null,
  },
];

const SCENE_MS = 7500;
const SWEEP_DELAY_MS = 1600;
const HOLD_MS = 9000;
const POS_MIN = 8;
const POS_MAX = 92;
const POS_START = 88;
const POS_END = 14;
const POS_FOCUS_BEFORE = 80;
const POS_FOCUS_AFTER = 20;

const clamp = (value: number) => Math.max(POS_MIN, Math.min(POS_MAX, value));

const COVER_STYLE: CSSProperties = {
  width: "max(100cqw, 150cqh)",
  height: "max(100cqh, 66.6667cqw)",
};

function Hotspot({ pin, tone, onSelect }: { pin: Pin; tone: "before" | "after"; onSelect: () => void }) {
  const before = tone === "before";
  return (
    <button
      type="button"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onSelect}
      style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
      className="group absolute z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center"
      aria-label={before ? "Lihat detail temuan sebelum" : "Lihat detail bukti sesudah"}
    >
      <span
        className={`absolute h-9 w-9 animate-ping rounded-full ${before ? "bg-accent/40" : "bg-teal-bright/40"}`}
      />
      <span
        className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-white shadow-md ${
          before ? "bg-light-primary text-light-on-primary" : "bg-teal text-white"
        }`}
      >
        <Icon name={before ? "photo_camera" : "check"} className="text-body-md" />
      </span>
    </button>
  );
}

function SceneStage({
  scene,
  pos,
  sweeping,
  interactive,
  onFocusSide,
}: {
  scene: Scene;
  pos: number;
  sweeping: boolean;
  interactive: boolean;
  onFocusSide: (side: "before" | "after") => void;
}) {
  const Art = SCENE_ART[scene.id];
  const sweepClass = sweeping ? "inspector-sweep" : "";
  return (
    <>
      <div className="absolute inset-0" style={{ containerType: "size" }}>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={COVER_STYLE}>
          <Art state="after" />
          {interactive && scene.pins && (
            <Hotspot pin={scene.pins.after} tone="after" onSelect={() => onFocusSide("after")} />
          )}
        </div>
        <span
          style={{ opacity: pos > 68 ? 0 : 1 }}
          className="absolute right-3 top-3 z-20 inline-flex max-w-[48%] transition-opacity duration-300 items-center gap-1.5 rounded-full bg-deep-navy/90 px-2.5 py-1 font-label text-[11px] text-teal-bright shadow-sm sm:text-label-sm"
        >
          <Icon name="verified" className="text-[14px] sm:text-[15px]" />
          <span className="truncate">Setelah Perbaikan</span>
        </span>
      </div>

      <div
        className={`absolute inset-0 ${sweepClass}`}
        style={{ containerType: "size", clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={COVER_STYLE}>
          <Art state="before" />
          {interactive && scene.pins && (
            <Hotspot pin={scene.pins.before} tone="before" onSelect={() => onFocusSide("before")} />
          )}
        </div>
        <span
          style={{ opacity: pos < 32 ? 0 : 1 }}
          className="absolute left-3 top-3 z-20 inline-flex max-w-[48%] transition-opacity duration-300 items-center gap-1.5 rounded-full bg-light-primary px-2.5 py-1 font-label text-[11px] text-light-on-primary shadow-sm sm:text-label-sm"
        >
          <Icon name="warning" className="text-[14px] sm:text-[15px]" />
          <span className="truncate">Temuan Warga</span>
        </span>
      </div>

      <div
        style={{ left: `${pos}%` }}
        className={`pointer-events-none absolute inset-y-0 z-20 flex w-0.5 -translate-x-1/2 items-center justify-center bg-white shadow-[0_0_12px_rgba(0,0,0,0.45)] ${sweepClass}`}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-deep-navy text-teal-bright shadow-lg">
          <Icon name="code" className="text-title-md" />
        </div>
      </div>
    </>
  );
}

export function EvidenceInspector() {
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState<{ index: number; pos: number } | null>(null);
  const [pos, setPos] = useState(POS_START);
  const [sweeping, setSweeping] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const holdTimer = useRef<number | undefined>(undefined);
  const leaveTimer = useRef<number | undefined>(undefined);
  const [rootRef, inView] = useInView<HTMLElement>("0px");
  const reduced = usePrefersReducedMotion();

  const running = inView && !paused && !held && !reduced;
  const scene = SCENES[index];
  const mode = pos >= 50 ? "before" : "after";

  const hold = useCallback(() => {
    setHeld(true);
    window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => setHeld(false), HOLD_MS);
  }, []);

  const latest = useRef({ index, pos, reduced });
  useEffect(() => {
    latest.current = { index, pos, reduced };
  });

  const goTo = useCallback((next: number) => {
    const current = latest.current;
    setLeaving({ index: current.index, pos: current.pos });
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setLeaving(null), 800);
    setIndex(next);
    setSweeping(false);
    setPos(current.reduced ? 50 : POS_START);
  }, []);

  useEffect(() => {
    if (!running) return;
    const sweep = window.setTimeout(() => {
      setSweeping(true);
      setPos(POS_END);
    }, SWEEP_DELAY_MS);
    const advance = window.setTimeout(() => goTo((index + 1) % SCENES.length), SCENE_MS);
    return () => {
      window.clearTimeout(sweep);
      window.clearTimeout(advance);
    };
  }, [running, index, goTo]);

  useEffect(
    () => () => {
      window.clearTimeout(holdTimer.current);
      window.clearTimeout(leaveTimer.current);
    },
    [],
  );

  useEffect(() => {
    const next = SCENES[(index + 1) % SCENES.length];
    const img = new Image();
    img.src = next.photo;
  }, [index]);

  function selectScene(next: number) {
    if (next === index) return;
    hold();
    goTo((next + SCENES.length) % SCENES.length);
  }

  function focusSide(side: "before" | "after") {
    hold();
    setSweeping(true);
    setPos(side === "before" ? POS_FOCUS_BEFORE : POS_FOCUS_AFTER);
  }

  function updateFromClientX(clientX: number) {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos(clamp(((clientX - rect.left) / rect.width) * 100));
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    hold();
    setSweeping(false);
    setDragging(true);
    updateFromClientX(e.clientX);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (dragging) updateFromClientX(e.clientX);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step = e.shiftKey ? 15 : 5;
    let next: number | null = null;
    if (e.key === "ArrowLeft") next = pos - step;
    else if (e.key === "ArrowRight") next = pos + step;
    else if (e.key === "Home") next = POS_MIN;
    else if (e.key === "End") next = POS_MAX;
    if (next === null) return;
    e.preventDefault();
    hold();
    setSweeping(false);
    setPos(clamp(next));
  }

  const ghost = leaving ? SCENES[leaving.index] : null;
  const readout = mode === "before" ? scene.finding : scene.repair;

  return (
    <section
      ref={rootRef}
      aria-label="Perbandingan bukti sebelum dan sesudah"
      className="card-shadow-sm flex flex-col gap-4 rounded-xl border border-soft-gray bg-light-surface-container p-5 md:p-6 lg:col-span-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-headline text-headline-sm text-navy">Inspektor Bukti Sebelum & Sesudah</h2>
        <span className="rounded-full bg-status-teal-bg px-3 py-1 font-mono text-mono-sm text-teal">
          {scene.code}
        </span>
      </div>

      <div className="flex items-center gap-2.5" aria-live="polite">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-light-primary">
          <Icon name={scene.icon} className="text-title-md" />
        </span>
        <div key={scene.id} className="min-w-0 animate-fade-up">
          <p className="font-label text-label-sm text-light-on-surface-variant">
            Adegan {index + 1} dari {SCENES.length}
          </p>
          <p className="font-title text-title-md leading-tight text-light-primary">{scene.title}</p>
        </div>
      </div>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Geser untuk membandingkan kondisi sebelum dan sesudah"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(100 - pos)}
        aria-valuetext={mode === "before" ? "Lebih banyak kondisi sebelum" : "Lebih banyak kondisi sesudah"}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onKeyDown={handleKeyDown}
        className="relative aspect-[3/2] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-xl border border-soft-gray focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 md:aspect-[2/1]"
      >
        {ghost && leaving && (
          <div className="scene-out pointer-events-none absolute inset-0" aria-hidden="true">
            <SceneStage
              scene={ghost}
              pos={leaving.pos}
              sweeping={false}
              interactive={false}
              onFocusSide={focusSide}
            />
          </div>
        )}
        <div key={scene.id} className={`absolute inset-0 ${leaving ? "scene-in" : ""}`}>
          <SceneStage
            scene={scene}
            pos={pos}
            sweeping={sweeping && !dragging}
            interactive
            onFocusSide={focusSide}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => selectScene(index - 1)}
          aria-label="Adegan sebelumnya"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-soft-gray text-light-primary transition-colors hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Icon name="chevron_left" className="text-title-lg" />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-1" role="tablist" aria-label="Pilih adegan">
          {SCENES.map((s, i) => {
            const active = i === index;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Adegan ${i + 1}: ${s.title}`}
                onClick={() => selectScene(i)}
                className="group flex h-10 min-w-0 flex-1 cursor-pointer items-center focus-visible:outline-none"
              >
                <span
                  className={`relative block h-1.5 w-full overflow-hidden rounded-full transition-colors group-focus-visible:ring-2 group-focus-visible:ring-accent ${
                    active ? "bg-light-secondary-container" : "bg-soft-gray group-hover:bg-light-outline"
                  }`}
                >
                  {active && (
                    <span
                      key={`${index}-${running}`}
                      className={`absolute inset-0 rounded-full bg-light-primary ${running ? "scene-progress" : ""}`}
                      style={{ "--scene-ms": `${SCENE_MS}ms` } as CSSProperties}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => selectScene(index + 1)}
          aria-label="Adegan berikutnya"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-soft-gray text-light-primary transition-colors hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Icon name="chevron_right" className="text-title-lg" />
        </button>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? "Putar otomatis" : "Jeda putar otomatis"}
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-light-primary text-light-on-primary transition-colors hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          <Icon name={paused ? "play_arrow" : "pause"} className="text-title-lg" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-soft-gray bg-light-surface px-3 py-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src={scene.photo}
            alt=""
            width={44}
            height={44}
            loading="lazy"
            className="h-11 w-11 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0">
            <p className="font-label text-[11px] uppercase tracking-wide text-light-on-surface-variant">
              Dokumentasi lapangan
            </p>
            <p key={`${scene.id}-${mode}`} className="animate-fade-up font-body text-body-sm text-navy">
              {readout}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-1.5 sm:flex-row">
          <button
            type="button"
            onClick={() => focusSide("before")}
            className={`min-h-8 cursor-pointer rounded-full px-3 py-1 font-label text-[11px] transition-colors ${
              mode === "before"
                ? "bg-light-primary text-light-on-primary"
                : "bg-light-surface-container text-light-on-surface-variant"
            }`}
          >
            Sebelum
          </button>
          <button
            type="button"
            onClick={() => focusSide("after")}
            className={`min-h-8 cursor-pointer rounded-full px-3 py-1 font-label text-[11px] transition-colors ${
              mode === "after"
                ? "bg-teal text-white"
                : "bg-light-surface-container text-light-on-surface-variant"
            }`}
          >
            Sesudah
          </button>
        </div>
      </div>
    </section>
  );
}
