"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RoleGuard } from "@/components/role-guard";
import { useAuth } from "@/lib/auth-context";
import { citizenApi, publicApi } from "@/lib/api";
import type { CaseSummaryDto, ProjectSummary } from "@/types/api";
import { EmptyState, Icon, LoadingState } from "@/components/ui";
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
        <section className="relative overflow-hidden rounded-xl bg-deep-navy text-dark-on-surface p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div
              className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full opacity-20 blur-3xl"
              style={{
                background: "radial-gradient(circle, #2DD4BF 0%, transparent 70%)",
              }}
              aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col gap-2 max-w-xl">
          <span className="font-mono text-mono-sm text-teal-bright">
            Halo, {user?.name}
          </span>
            <h1 className="font-headline text-headline-lg md:text-display-lg text-white">
              Ketemu Ketidaksesuaian?{" "}
              <span className="text-teal-bright">Sampaikan Bukti.</span>
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Pantau perkembangan laporan Anda atau kirim temuan baru langsung dari lokasi proyek.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
            <Link
                href="/cases/new"
                className="inline-flex items-center gap-2 rounded-full bg-amber hover:brightness-105 text-on-amber px-6 py-3 font-label text-label-lg shadow-sm transition-all"
            >
              <Icon name="add_circle" className="text-title-md" />
              Buat Laporan Baru
            </Link>
            <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-full border border-dark-outline hover:border-teal-bright/60 text-white px-5 py-3 font-label text-label-lg transition-colors"
            >
              Jelajahi Proyek
            </Link>
          </div>
        </section>

        {/* 4-Column Bento Metrics */}
        <section aria-label="Ringkasan status" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-xl bg-light-surface-container border border-soft-gray p-4 flex items-center justify-between">
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Laporan Aktif
              </p>
              <p className="font-headline text-headline-lg text-navy tabular-nums mt-0.5">
                {activeCount}
              </p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-status-teal-bg text-status-teal-text flex items-center justify-center">
            <Icon name="assignment" className="text-title-md" />
          </span>
          </div>

          <div className="rounded-xl bg-light-surface-container border border-soft-gray p-4 flex items-center justify-between">
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Perlu Informasi
              </p>
              <p className="font-headline text-headline-lg text-status-amber-text tabular-nums mt-0.5">
                {needsInfoCount}
              </p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-status-amber-bg text-status-amber-text flex items-center justify-center">
            <Icon name="help" className="text-title-md" />
          </span>
          </div>

          <div className="rounded-xl bg-light-surface-container border border-soft-gray p-4 flex items-center justify-between">
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Ditindaklanjuti
              </p>
              <p className="font-headline text-headline-lg text-status-blue-text tabular-nums mt-0.5">
                {inProgressCount}
              </p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-status-blue-bg text-status-blue-text flex items-center justify-center">
            <Icon name="sync" className="text-title-md" />
          </span>
          </div>

          <div className="rounded-xl bg-light-surface-container border border-soft-gray p-4 flex items-center justify-between">
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Selesai
              </p>
              <p className="font-headline text-headline-lg text-status-green-text tabular-nums mt-0.5">
                {closedCount}
              </p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-status-green-bg text-status-green-text flex items-center justify-center">
            <Icon name="check_circle" className="text-title-md" />
          </span>
          </div>
        </section>

        {/* Main 12-Col Bento Split: Recent Cases (7 cols) + Projects (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Recent Cases */}
          <section
              aria-label="Laporan terbaru"
              className="lg:col-span-7 rounded-xl bg-light-surface-container border border-soft-gray p-5 flex flex-col gap-4"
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
                      className="group rounded-lg border border-soft-gray hover:border-teal bg-light-surface/60 hover:bg-light-surface-container p-3.5 flex items-center justify-between gap-3 transition-all"
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-mono text-mono-sm text-teal tabular-nums">
                    {c.caseNumber}
                  </span>
                      <span className="font-title text-title-md text-navy group-hover:text-teal transition-colors truncate">
                    {c.title}
                  </span>
                    </div>
                    <CaseStatusBadge status={c.status} />
                  </Link>
              ))}
            </div>
          </section>

          {/* Monitored Projects */}
          <section
              aria-label="Proyek terkait"
              className="lg:col-span-5 rounded-xl bg-light-surface-container border border-soft-gray p-5 flex flex-col gap-4"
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
                      className="group rounded-lg border border-soft-gray hover:border-teal p-3.5 flex flex-col gap-1.5 transition-all"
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