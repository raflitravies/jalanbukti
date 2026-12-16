"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RoleGuard } from "@/components/role-guard";
import { citizenApi } from "@/lib/api";
import type { CaseSummaryDto } from "@/types/api";
import { EmptyState, ErrorBanner, Icon, LoadingState } from "@/components/ui";
import { CaseStatusBadge, caseStatusHint } from "@/components/badges";
import { formatDate } from "@/lib/format";

const FILTERS = [
    { key: "ALL", label: "Semua" },
    { key: "SCREENING", label: "Screening" },
    { key: "NEEDS_INFO", label: "Perlu Informasi" },
    { key: "WAITING_INSTITUTION", label: "Menunggu Institusi" },
    { key: "IN_REVIEW", label: "Dalam Peninjauan" },
    { key: "CORRECTION", label: "Tindakan Korektif" },
    { key: "CLOSED", label: "Ditutup" },
] as const;

function MyCasesWorkspace() {
    const [cases, setCases] = useState<CaseSummaryDto[] | null>(null);
    const [filter, setFilter] = useState<string>(() => {
        if (typeof window === "undefined") return "ALL";
        const st = new URLSearchParams(window.location.search).get("status");
        return st && FILTERS.some((f) => f.key === st) ? st : "ALL";
    });
    const [query, setQuery] = useState("");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        citizenApi
            .myCases()
            .then(setCases)
            .catch((e) => setError(e.message ?? "Gagal memuat daftar laporan Anda."));
    }, []);

    const stats = useMemo(() => {
        const list = cases ?? [];
        return {
            total: list.length,
            active: list.filter((c) => c.status !== "CLOSED").length,
            needsInfo: list.filter((c) => c.status === "NEEDS_INFO").length,
            closed: list.filter((c) => c.status === "CLOSED").length,
        };
    }, [cases]);

    const filtered = useMemo(() => {
        if (!cases) return [];
        return cases.filter((c) => {
            const matchStatus = filter === "ALL" || c.status === filter;
            const q = query.trim().toLowerCase();
            const matchQuery =
                !q ||
                c.caseNumber.toLowerCase().includes(q) ||
                c.title.toLowerCase().includes(q) ||
                c.description.toLowerCase().includes(q);
            return matchStatus && matchQuery;
        });
    }, [cases, filter, query]);

    return (
        <div className="flex flex-col gap-6">
            {/* Hero Banner */}
            <section className="flex flex-col gap-gutter-lg border-b border-light-outline-variant pb-gutter-lg lg:flex-row lg:items-end lg:justify-between">
                <div className="relative z-10 flex flex-col gap-1.5 max-w-xl">
          <span className="inline-flex w-fit items-center rounded-full bg-accent-soft px-3 py-1 font-label text-label-sm text-light-primary uppercase tracking-wider">
            Riwayat Pelaporan Warga
          </span>
                    <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary">
                        Laporan Infrastruktur Saya
                    </h1>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                        Pantau status verifikasi, permintaan informasi tambahan, dan bukti tindak lanjut dari dinas terkait.
                    </p>
                </div>

                <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                    <div className="relative w-full sm:w-64">
                        <Icon
                            name="search"
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-accent text-title-md"
                        />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Cari nomor atau judul..."
                            className="w-full rounded-full border border-light-outline-variant bg-light-surface-container py-2.5 pl-11 pr-4 font-body text-body-md text-light-on-surface shadow-sm placeholder:text-light-on-surface-variant focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent"
                        />
                    </div>
                    <Link
                        href="/cases/new"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary hover:bg-light-primary-container text-light-on-primary px-5 py-2.5 font-label text-label-md shadow-sm transition-all shrink-0"
                    >
                        <Icon name="add_circle" className="text-body-md" />
                        Buat Laporan
                    </Link>
                </div>
            </section>

            {/* 4-Column KPI Bento Strip */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-4 flex items-center justify-between">
                    <div>
                        <p className="font-label text-label-sm text-light-on-surface-variant">Total Laporan</p>
                        <p className="font-headline text-headline-lg text-navy tabular-nums mt-0.5">
                            {stats.total}
                        </p>
                    </div>
                    <span className="w-10 h-10 rounded-md bg-status-blue-bg text-status-blue-text flex items-center justify-center">
            <Icon name="description" className="text-title-md" />
          </span>
                </div>

                <div className="rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-4 flex items-center justify-between">
                    <div>
                        <p className="font-label text-label-sm text-light-on-surface-variant">Sedang Berjalan</p>
                        <p className="font-headline text-headline-lg text-teal tabular-nums mt-0.5">
                            {stats.active}
                        </p>
                    </div>
                    <span className="w-10 h-10 rounded-md bg-status-teal-bg text-status-teal-text flex items-center justify-center">
            <Icon name="pending_actions" className="text-title-md" />
          </span>
                </div>

                <div className="rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-4 flex items-center justify-between">
                    <div>
                        <p className="font-label text-label-sm text-light-on-surface-variant">Perlu Respons Anda</p>
                        <p className="font-headline text-headline-lg text-status-amber-text tabular-nums mt-0.5">
                            {stats.needsInfo}
                        </p>
                    </div>
                    <span className="w-10 h-10 rounded-md bg-status-amber-bg text-status-amber-text flex items-center justify-center">
            <Icon name="help" className="text-title-md" />
          </span>
                </div>

                <div className="rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-4 flex items-center justify-between">
                    <div>
                        <p className="font-label text-label-sm text-light-on-surface-variant">Selesai Ditutup</p>
                        <p className="font-headline text-headline-lg text-status-green-text tabular-nums mt-0.5">
                            {stats.closed}
                        </p>
                    </div>
                    <span className="w-10 h-10 rounded-md bg-status-green-bg text-status-green-text flex items-center justify-center">
            <Icon name="check_circle" className="text-title-md" />
          </span>
                </div>
            </section>

            {/* Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {FILTERS.map((f) => {
                    const active = filter === f.key;
                    return (
                        <button
                            key={f.key}
                            type="button"
                            onClick={() => setFilter(f.key)}
                            className={`shrink-0 rounded-full px-4 py-2 font-label text-label-md transition-all cursor-pointer ${
                                active
                                    ? "bg-light-primary text-light-on-primary shadow-sm"
                                    : "bg-light-surface-container border border-soft-gray text-light-on-surface-variant hover:border-teal hover:text-navy"
                            }`}
                        >
                            {f.label}
                        </button>
                    );
                })}
            </div>

            {error && <ErrorBanner message={error} />}
            {!cases && !error && <LoadingState label="Memuat laporan Anda..." />}

            {cases && filtered.length === 0 && (
                <EmptyState
                    icon="post_add"
                    title={cases.length === 0 ? "Belum ada laporan" : "Tidak ada laporan pada filter ini"}
                    description={
                        cases.length === 0
                            ? "Mulai laporkan ketidaksesuaian infrastruktur yang Anda temukan di lapangan."
                            : "Coba ubah filter status atau kata kunci pencarian."
                    }
                />
            )}

            {/* Bento Card Grid */}
            {filtered.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.map((c) => {
                        const isApproved = c.publicationStatus === "APPROVED";
                        return (
                            <Link
                                key={c.id}
                                href={`/cases/${c.id}`}
                                className="group rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card card-lift p-5 flex flex-col justify-between gap-4"
                            >
                                <div className="flex flex-col gap-3">
                                    <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm font-semibold text-teal bg-status-teal-bg px-2.5 py-0.5 rounded-md tabular-nums">
                      {c.caseNumber}
                    </span>
                                        <CaseStatusBadge status={c.status} forwarded={c.forwarded} />
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <h2 className="font-title text-title-md text-navy group-hover:text-teal transition-colors line-clamp-2">
                                            {c.title}
                                        </h2>
                                        <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                                            {c.description}
                                        </p>
                                        <p
                                            className={`font-body text-body-sm ${
                                                caseStatusHint(c.status, c.forwarded).action
                                                    ? "text-status-amber-text font-semibold"
                                                    : "text-accent"
                                            }`}
                                        >
                                            {caseStatusHint(c.status, c.forwarded).text}
                                        </p>
                                    </div>
                                </div>

                                <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                  <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                          isApproved
                              ? "bg-status-teal-bg text-status-teal-text"
                              : "bg-status-gray-bg text-status-gray-text"
                      }`}
                  >
                    <Icon name={isApproved ? "public" : "schedule"} className="text-[14px]" />
                      {isApproved ? "Publik" : "Moderasi"}
                  </span>

                                    <div className="flex items-center gap-1.5 text-light-on-surface-variant group-hover:text-teal transition-colors">
                                        <span className="font-body text-body-sm">{formatDate(c.createdAt)}</span>
                                        <Icon name="arrow_outward" className="text-body-md" />
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default function MyCasesPage() {
    return (
        <RoleGuard allow={["CITIZEN"]}>
            <MyCasesWorkspace />
        </RoleGuard>
    );
}