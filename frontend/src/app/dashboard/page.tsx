"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RoleGuard } from "@/components/role-guard";
import { useAuth } from "@/lib/auth-context";
import { citizenApi, publicApi } from "@/lib/api";
import type { CaseSummaryDto, ProjectSummary } from "@/types/api";
import { EmptyState, Icon, LoadingState } from "@/components/ui";
import { CaseStatusBadge, caseStatusHint } from "@/components/badges";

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

  const allCases = cases ?? [];
  const activeCount = allCases.filter((c) => c.status !== "CLOSED").length;
  const needsInfoCount = statusCount(allCases, "NEEDS_INFO");
  const inProgressCount =
      statusCount(allCases, "WAITING_INSTITUTION") +
      statusCount(allCases, "IN_REVIEW") +
      statusCount(allCases, "CORRECTION");
  const closedCount = statusCount(allCases, "CLOSED");

  return (
      <div className="flex flex-col gap-6">
        {/* Top Hero Banner Card */}
        <section className="flex flex-col gap-gutter-lg border-b border-light-outline-variant pb-gutter-lg lg:flex-row lg:items-end lg:justify-between">

          <div className="relative z-10 flex flex-col gap-2 max-w-xl">
          <span className="inline-flex w-fit items-center rounded-full bg-accent-soft px-3 py-1 font-label text-label-sm text-light-primary">
            Halo, {user?.name}
          </span>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary">
              Ketemu Ketidaksesuaian?{" "}
              <span className="text-accent">Sampaikan Bukti.</span>
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Pantau perkembangan laporan Anda atau kirim temuan baru langsung dari lokasi proyek.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
            <Link
                href="/cases/new"
                className="inline-flex items-center gap-2 rounded-full bg-light-primary hover:bg-light-primary-container text-light-on-primary px-6 py-3 font-label text-label-lg shadow-sm transition-all"
            >
              <Icon name="add_circle" className="text-title-md" />
              Buat Laporan Baru
            </Link>
            <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container hover:bg-accent-soft text-light-primary px-5 py-3 font-label text-label-lg transition-colors"
            >
              Jelajahi Proyek
            </Link>
          </div>
        </section>

        {/* 4-Column Bento Metrics */}
        <section aria-label="Ringkasan status" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <Link href="/cases/my" className="rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-4 flex items-center justify-between card-lift">
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Laporan Aktif
              </p>
              <p className="font-headline text-headline-lg text-navy tabular-nums mt-0.5">
                {activeCount}
              </p>
            </div>
            <span className="w-10 h-10 rounded-md bg-status-teal-bg text-status-teal-text flex items-center justify-center">
            <Icon name="assignment" className="text-title-md" />
          </span>
          </Link>

          <Link href="/cases/my?status=NEEDS_INFO" className="rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-4 flex items-center justify-between card-lift">
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Perlu Informasi
              </p>
              <p className="font-headline text-headline-lg text-status-amber-text tabular-nums mt-0.5">
                {needsInfoCount}
              </p>
            </div>
            <span className="w-10 h-10 rounded-md bg-status-amber-bg text-status-amber-text flex items-center justify-center">
            <Icon name="help" className="text-title-md" />
          </span>
          </Link>

          <Link href="/cases/my" className="rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-4 flex items-center justify-between card-lift">
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Ditindaklanjuti
              </p>
              <p className="font-headline text-headline-lg text-status-blue-text tabular-nums mt-0.5">
                {inProgressCount}
              </p>
            </div>
            <span className="w-10 h-10 rounded-md bg-status-blue-bg text-status-blue-text flex items-center justify-center">
            <Icon name="sync" className="text-title-md" />
          </span>
          </Link>

          <Link href="/cases/my?status=CLOSED" className="rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-4 flex items-center justify-between card-lift">
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Selesai
              </p>
              <p className="font-headline text-headline-lg text-status-green-text tabular-nums mt-0.5">
                {closedCount}
              </p>
            </div>
            <span className="w-10 h-10 rounded-md bg-status-green-bg text-status-green-text flex items-center justify-center">
            <Icon name="check_circle" className="text-title-md" />
          </span>
          </Link>
        </section>

        {/* Main 12-Col Bento Split: Recent Cases (7 cols) + Projects (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Recent Cases */}
          <section
              aria-label="Laporan terbaru"
              className="lg:col-span-7 rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-5 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="font-headline text-headline-sm text-navy">Laporan Terbaru</h2>
                {cases && (
                    <span className="rounded-full bg-status-gray-bg text-status-gray-text px-2.5 py-0.5 font-mono text-mono-sm">
                  {cases.length}
                </span>
                )}
              </div>
              <Link
                  href="/cases/my"
                  className="inline-flex items-center gap-1 font-label text-label-md text-teal hover:underline"
              >
                <span>Semua laporan</span>
                <Icon name="arrow_forward" className="text-body-md" />
              </Link>
            </div>

            {!cases && <LoadingState label="Memuat laporan Anda..." />}

            {cases && cases.length === 0 && (
                <EmptyState
                    icon="post_add"
                    title="Belum ada laporan"
                    description="Mulai laporkan ketidaksesuaian infrastruktur yang Anda temukan di lapangan."
                />
            )}

            <div className="flex flex-col gap-2.5">
              {cases?.slice(0, 5).map((c) => (
                  <Link
                      key={c.id}
                      href={`/cases/${c.id}`}
                      className="group rounded-lg border border-light-outline-variant bg-light-surface-container shadow-sm card-lift p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-mono text-mono-sm text-teal tabular-nums">
                    {c.caseNumber}
                  </span>
                      <span className="font-title text-title-md text-navy group-hover:text-teal transition-colors truncate">
                    {c.title}
                  </span>
                      <span
                          className={`font-body text-body-sm truncate ${
                              caseStatusHint(c.status, c.forwarded).action
                                  ? "text-status-amber-text font-semibold"
                                  : "text-light-on-surface-variant"
                          }`}
                      >
                    {caseStatusHint(c.status, c.forwarded).text}
                  </span>
                    </div>
                    <CaseStatusBadge status={c.status} forwarded={c.forwarded} />
                  </Link>
              ))}
            </div>
          </section>

          {/* Monitored Projects */}
          <section
              aria-label="Proyek terkait"
              className="lg:col-span-5 rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-5 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-navy">Proyek Terkait</h2>
              <Link
                  href="/projects"
                  className="inline-flex items-center gap-1 font-label text-label-md text-teal hover:underline"
              >
                <span>Lihat semua</span>
                <Icon name="arrow_forward" className="text-body-md" />
              </Link>
            </div>

            <div className="flex flex-col gap-3">
              {projects.slice(0, 4).map((p) => (
                  <Link
                      key={p.id}
                      href={`/projects/${p.id}`}
                      className="group rounded-lg border border-light-outline-variant bg-light-surface-container shadow-sm card-lift p-3.5 flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-teal font-semibold tabular-nums">
                    {p.projectCode}
                  </span>
                      <span className="font-label text-label-sm text-status-teal-text bg-status-teal-bg px-2.5 py-0.5 rounded-full">
                    Aktif
                  </span>
                    </div>
                    <h3 className="font-title text-title-md text-navy group-hover:text-teal transition-colors line-clamp-2">
                      {p.name}
                    </h3>
                    <span className="inline-flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant">
                  <Icon name="location_on" className="text-body-md text-teal shrink-0" />
                  <span className="truncate">{p.location}</span>
                </span>
                  </Link>
              ))}
            </div>
          </section>
        </div>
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