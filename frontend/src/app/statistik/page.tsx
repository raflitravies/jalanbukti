"use client";

import { useMemo } from "react";
import Link from "next/link";
import { PageFrame } from "@/components/page-frame";
import { Card, EmptyState, Icon, LoadingState, PageHeader } from "@/components/ui";
import { CountUp, Reveal } from "@/components/motion";
import { MapView } from "@/components/map/map-view";
import { caseStatusLabel } from "@/components/badges";
import { usePublicStats, percent } from "@/lib/use-public-stats";

const STATUS_ORDER = ["SCREENING", "NEEDS_INFO", "WAITING_INSTITUTION", "IN_REVIEW", "CORRECTION", "CLOSED"];

const formatCount = (n: number) => n.toLocaleString("id-ID");
const formatPercent = (n: number) => `${n}%`;

export default function StatistikPage() {
  const stats = usePublicStats();

  const markers = useMemo(
    () =>
      (stats?.points ?? []).map((p) => ({
        id: p.id,
        lat: p.latitude,
        lng: p.longitude,
        title: `${p.caseNumber}: ${p.title}`,
        subtitle: `${caseStatusLabel(p.status)}${p.locationText ? " • " + p.locationText : ""}`,
        href: `/public/cases/${p.id}`,
        done: p.status === "CLOSED",
      })),
    [stats],
  );

  return (
    <PageFrame>
      <PageHeader
        eyebrow="Transparansi"
        title="Statistik Publik"
        subtitle="Angka di bawah dihitung langsung dari laporan yang masuk ke Pantau Publik, tanpa angka contoh."
      />

      {!stats ? (
        <LoadingState label="Memuat statistik..." />
      ) : (
        <>
          <div className="stagger grid grid-cols-2 gap-gutter-md lg:grid-cols-4">
            {[
              { icon: "inbox", label: "Laporan Masuk", value: stats.totalCases, format: formatCount },
              {
                icon: "fact_check",
                label: "Lolos Screening",
                value:
                  stats.totalCases > 0 ? Math.round((stats.screenedCases * 100) / stats.totalCases) : null,
                format: formatPercent,
              },
              {
                icon: "task_alt",
                label: "Selesai (Ditutup)",
                value: stats.closedCases,
                format: formatCount,
              },
              {
                icon: "public",
                label: "Laporan Dipublikasikan",
                value: stats.publishedCases,
                format: formatCount,
              },
            ].map((k) => (
              <Card key={k.label} className="flex items-center justify-between gap-3">
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface-variant">{k.label}</span>
                  <span className="font-headline text-headline-md text-light-primary tabular-nums">
                    <CountUp value={k.value} format={k.format} delay={150} />
                  </span>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-md bg-accent-soft text-light-primary">
                  <Icon name={k.icon} className="text-title-lg" />
                </span>
              </Card>
            ))}
          </div>

          <Reveal as="section" className="flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-light-primary">Peta Laporan Dipublikasikan</h2>
            {markers.length > 0 ? (
              <MapView markers={markers} heightClass="h-96" />
            ) : (
              <EmptyState
                icon="location_off"
                title="Belum ada titik lokasi"
                description="Laporan yang dipublikasikan dan memiliki titik lokasi akan muncul di peta ini."
              />
            )}
          </Reveal>

          <Reveal as="section" className="flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-light-primary">Laporan per Status</h2>
            <Card className="flex flex-col gap-3">
              {STATUS_ORDER.map((st) => {
                const n = stats.byStatus[st] ?? 0;
                const width =
                  stats.totalCases > 0 ? Math.max((n * 100) / stats.totalCases, n > 0 ? 3 : 0) : 0;
                return (
                  <div key={st} className="flex items-center gap-3">
                    <span className="w-44 shrink-0 font-body text-body-sm text-light-on-surface">
                      {caseStatusLabel(st)}
                    </span>
                    <div className="h-3 flex-1 overflow-hidden rounded-full bg-light-surface-container-high">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-500"
                        style={{ width: `${width}%` }}
                      />
                    </div>
                    <span className="w-10 shrink-0 text-right font-mono text-mono-sm tabular-nums text-light-primary">
                      {n}
                    </span>
                  </div>
                );
              })}
            </Card>
          </Reveal>

          <Reveal as="section" className="flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-light-primary">Per Proyek</h2>
            {stats.projects.length === 0 ? (
              <EmptyState
                icon="folder_off"
                title="Belum ada proyek terpublikasi"
                description="Proyek yang dipantau akan muncul di sini."
              />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-light-outline-variant bg-light-surface-container shadow-card">
                <table className="w-full min-w-[560px] text-left">
                  <thead className="bg-light-surface-container-low">
                    <tr className="font-label text-label-sm text-light-on-surface-variant">
                      <th className="px-4 py-3">Proyek</th>
                      <th className="px-4 py-3 text-right">Laporan</th>
                      <th className="px-4 py-3 text-right">Selesai</th>
                      <th className="px-4 py-3 text-right">Persentase Selesai</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.projects.map((p) => (
                      <tr
                        key={p.projectId}
                        className="border-t border-light-outline-variant font-body text-body-sm"
                      >
                        <td className="px-4 py-3">
                          <Link
                            href={`/projects/${p.projectId}`}
                            className="font-title text-title-md text-light-primary hover:text-accent"
                          >
                            {p.name}
                          </Link>
                          <div className="font-mono text-mono-sm text-light-on-surface-variant">
                            {p.projectCode} • {p.location}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">{p.totalCases}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{p.closedCases}</td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {percent(p.closedCases, p.totalCases)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Reveal>
        </>
      )}
    </PageFrame>
  );
}
