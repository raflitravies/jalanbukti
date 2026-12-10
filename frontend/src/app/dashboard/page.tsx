"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RoleGuard } from "@/components/role-guard";
import { useAuth } from "@/lib/auth-context";
import { citizenApi, publicApi } from "@/lib/api";
import type { CaseSummaryDto, ProjectSummary } from "@/types/api";
import { Card, EmptyState, Icon, LoadingState } from "@/components/ui";
import { CaseStatusBadge } from "@/components/badges";

function statusCount(cases: CaseSummaryDto[], status: string) {
  return cases.filter((c) => c.status === status).length;
}

function CitizenHome() {
  const { user } = useAuth();
  const [cases, setCases] = useState<CaseSummaryDto[] | null>(null);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);

  useEffect(() => {
    citizenApi.myCases().then(setCases).catch(() => setCases([]));
    publicApi.listProjects().then(setProjects).catch(() => setProjects([]));
  }, []);

  const active = cases?.filter((c) => c.status !== "CLOSED") ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <span className="font-body text-body-md text-light-on-surface-variant">
          Halo, {user?.name}
        </span>
        <h1 className="font-headline text-display-lg-mobile text-navy text-balance">
          Ketemu Ketidaksesuaian.
          <span className="text-teal block">Sampaikan Bukti.</span>
        </h1>
      </div>

      <Card className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Status Laporan Anda
            </span>
            <span className="font-headline text-headline-md text-navy tabular-nums">
              {active.length} Laporan Aktif
            </span>
          </div>
          <span className="w-10 h-10 rounded-full bg-status-teal-bg text-status-teal-text flex items-center justify-center">
            <Icon name="verified_user" className="text-headline-sm" />
          </span>
        </div>
        {cases && cases.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {statusCount(cases, "NEEDS_INFO") > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-status-amber-bg text-status-amber-text px-3 py-1 font-label text-label-md">
                {statusCount(cases, "NEEDS_INFO")} Perlu Informasi
              </span>
            )}
            {statusCount(cases, "WAITING_INSTITUTION") > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-status-blue-bg text-status-blue-text px-3 py-1 font-label text-label-md">
                {statusCount(cases, "WAITING_INSTITUTION")} Diteruskan
              </span>
            )}
            {statusCount(cases, "IN_REVIEW") > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-status-purple-bg text-status-purple-text px-3 py-1 font-label text-label-md">
                {statusCount(cases, "IN_REVIEW")} Dalam Peninjauan
              </span>
            )}
          </div>
        )}
      </Card>

      <section aria-label="Proyek terdekat" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-sm text-navy">Proyek Terkait</h2>
          <Link href="/projects" className="font-label text-label-md text-status-teal-text">
            Lihat semua
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0">
          {projects.map((p) => (
            <Link key={p.id} href={`/projects/${p.id}`} className="shrink-0">
              <article className="w-64 rounded-xl bg-light-surface-container border border-soft-gray p-4 card-shadow-sm flex flex-col gap-2 h-full">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-sm text-teal tabular-nums">
                    {p.projectCode}
                  </span>
                  <span className="font-label text-label-md text-status-teal-text bg-status-teal-bg px-2.5 py-0.5 rounded-full">
                    Aktif
                  </span>
                </div>
                <h3 className="font-title text-title-md text-navy">{p.name}</h3>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {p.location}
                </span>
              </article>
            </Link>
          ))}
        </div>
      </section>

      <section aria-label="Laporan terbaru" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-sm text-navy">Laporan Terbaru</h2>
          {cases && (
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {cases.length} Kasus
            </span>
          )}
        </div>

        {!cases && <LoadingState label="Memuat laporan Anda..." />}

        {cases && cases.length === 0 && (
          <EmptyState
            icon="post_add"
            title="Belum ada laporan"
            description="Mulai laporkan ketidaksesuaian infrastruktur yang Anda temukan di lapangan."
          />
        )}

        <div className="flex flex-col gap-3">
          {cases?.slice(0, 5).map((c) => (
            <Link key={c.id} href={`/cases/${c.id}`}>
              <Card className="flex items-center justify-between gap-3 hover:border-teal transition-colors">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {c.caseNumber}
                  </span>
                  <span className="font-title text-title-md text-navy truncate">{c.title}</span>
                </div>
                <CaseStatusBadge status={c.status} />
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RoleGuard allow={["CITIZEN"]}>
      <CitizenHome />
    </RoleGuard>
  );
}
