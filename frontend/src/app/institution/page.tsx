"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RoleGuard } from "@/components/role-guard";
import { institutionApi } from "@/lib/api";
import type { CaseSummaryDto } from "@/types/api";
import { EmptyState, ErrorBanner, Icon, LoadingState } from "@/components/ui";
import { CaseStatusBadge } from "@/components/badges";
import { formatDate } from "@/lib/format";

const FILTERS = [
    { key: "ALL", label: "Semua Tugas" },
    { key: "WAITING_INSTITUTION", label: "Perlu Tanggapan" },
    { key: "CORRECTION", label: "Perlu Koreksi" },
    { key: "IN_REVIEW", label: "Dalam Peninjauan" },
    { key: "CLOSED", label: "Selesai" },
] as const;

function InstitutionWorkspace() {
    const [cases, setCases] = useState<CaseSummaryDto[] | null>(null);
    const [filter, setFilter] = useState<string>("ALL");
    const [query, setQuery] = useState("");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        institutionApi
            .assignedCases()
            .then(setCases)
            .catch((e) => setError(e.message ?? "Gagal memuat daftar kasus institusi."));
    }, []);

    const stats = useMemo(() => {
        const list = cases ?? [];
        return {
            total: list.length,
            waitingResponse: list.filter((c) => c.status === "WAITING_INSTITUTION").length,
            correction: list.filter((c) => c.status === "CORRECTION").length,
            inReviewOrClosed: list.filter((c) => c.status === "IN_REVIEW" || c.status === "CLOSED").length,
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
            <section className="relative overflow-hidden rounded-2xl bg-deep-navy text-dark-on-surface p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div
                    className="pointer-events-none absolute -right-12 -top-12 w-72 h-72 rounded-full opacity-25 blur-3xl"
                    style={{ background: "radial-gradient(circle, #2DD4BF 0%, transparent 70%)" }}
                    aria-hidden="true"
                />
                <div className="relative z-10 flex flex-col gap-1.5 max-w-xl">
          <span className="font-mono text-mono-sm text-teal-bright uppercase tracking-wider">
            Portal Tindak Lanjut Institusi
          </span>
                    <h1 className="font-headline text-headline-lg md:text-display-lg text-white">
                        Penanganan & Tindakan Korektif
                    </h1>
                    <p className="font-body text-body-md text-dark-on-surface-variant">
                        Berikan tanggapan resmi dan unggah bukti dokumentasi perbaikan lapangan untuk kasus yang diteruskan pemeriksa.
                    </p>
                </div>

                <div className="relative z-10 w-full lg:w-80">
                    <Icon
                        name="search"
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-on-surface-variant text-title-md"
                    />
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Cari kode kasus atau ruas jalan..."
                        className="w-full rounded-full bg-navy/90 border border-dark-outline focus:border-teal-bright pl-10 pr-4 py-2.5 font-body text-body-sm text-white placeholder:text-dark-on-surface-variant focus:outline-none transition-colors"
                    />
                </div>
            </section>

            {/* 4-Column KPI Bento Strip */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="rounded-xl bg-light-surface-container border border-soft-gray p-4 flex items-center justify-between">
                    <div>
                        <p className="font-label text-label-sm text-light-on-surface-variant">Total Penugasan</p>
                        <p className="font-headline text-headline-lg text-navy tabular-nums mt-0.5">
                            {stats.total}
                        </p>
                    </div>
                    <span className="w-10 h-10 rounded-xl bg-status-blue-bg text-status-blue-text flex items-center justify-center">
            <Icon name="account_balance" className="text-title-md" />
          </span>
                </div>

                <div className="rounded-xl bg-light-surface-container border border-soft-gray p-4 flex items-center justify-between">
                    <div>
                        <p className="font-label text-label-sm text-light-on-surface-variant">Perlu Tanggapan</p>
                        <p className="font-headline text-headline-lg text-status-amber-text tabular-nums mt-0.5">
                            {stats.waitingResponse}
                        </p>
                    </div>
                    <span className="w-10 h-10 rounded-xl bg-status-amber-bg text-status-amber-text flex items-center justify-center">
            <Icon name="forward_to_inbox" className="text-title-md" />
          </span>
                </div>

                <div className="rounded-xl bg-light-surface-container border border-soft-gray p-4 flex items-center justify-between">
                    <div>
                        <p className="font-label text-label-sm text-light-on-surface-variant">Tindakan Korektif</p>
                        <p className="font-headline text-headline-lg text-status-purple-text tabular-nums mt-0.5">
                            {stats.correction}
                        </p>
                    </div>
                    <span className="w-10 h-10 rounded-xl bg-status-purple-bg text-status-purple-text flex items-center justify-center">
            <Icon name="construction" className="text-title-md" />
          </span>
                </div>

                <div className="rounded-xl bg-light-surface-container border border-soft-gray p-4 flex items-center justify-between">
                    <div>
                        <p className="font-label text-label-sm text-light-on-surface-variant">Ditinjau / Selesai</p>
                        <p className="font-headline text-headline-lg text-status-green-text tabular-nums mt-0.5">
                            {stats.inReviewOrClosed}
                        </p>
                    </div>
                    <span className="w-10 h-10 rounded-xl bg-status-green-bg text-status-green-text flex items-center justify-center">
            <Icon name="task_alt" className="text-title-md" />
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
                                    ? "bg-deep-navy text-white shadow-sm"
                                    : "bg-light-surface-container border border-soft-gray text-light-on-surface-variant hover:border-teal hover:text-navy"
                            }`}
                        >
                            {f.label}
                        </button>
                    );
                })}
            </div>

            {error && <ErrorBanner message={error} />}
            {!cases && !error && <LoadingState label="Memuat kasus institusi..." />}

            {cases && filtered.length === 0 && (
                <EmptyState
                    icon="assignment_turned_in"
                    title="Tidak ada kasus pada filter ini"
                    description="Belum ada laporan yang memerlukan tindakan pada kategori ini."
                />
            )}

            {/* Bento Card Grid */}
            {filtered.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.map((c) => {
                        const needsAction =
                            c.status === "WAITING_INSTITUTION" || c.status === "CORRECTION";
                        return (
                            <Link
                                key={c.id}
                                href={`/institution/cases/${c.id}`}
                                className="group rounded-2xl bg-light-surface-container border border-soft-gray hover:border-teal p-5 flex flex-col justify-between gap-4 transition-all hover:-translate-y-0.5 card-shadow-sm"
                            >
                                <div className="flex flex-col gap-3">
                                    <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm font-semibold text-teal bg-status-teal-bg px-2.5 py-0.5 rounded-md tabular-nums">
                      {c.caseNumber}
                    </span>
                                        <CaseStatusBadge status={c.status} />
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <h2 className="font-title text-title-md text-navy group-hover:text-teal transition-colors line-clamp-2">
                                            {c.title}
                                        </h2>
                                        <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                                            {c.description}
                                        </p>
                                    </div>
                                </div>

                                <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                  <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                          needsAction
                              ? "bg-status-amber-bg text-status-amber-text"
                              : "bg-status-gray-bg text-status-gray-text"
                      }`}
                  >
                    <Icon
                        name={needsAction ? "priority_high" : "check"}
                        className="text-[14px]"
                    />
                      {c.status === "WAITING_INSTITUTION"
                          ? "Butuh Tanggapan"
                          : c.status === "CORRECTION"
                              ? "Butuh Bukti Perbaikan"
                              : "Terkirim"}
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

export default function InstitutionPage() {
    return (
        <RoleGuard allow={["INSTITUTION"]}>
            <InstitutionWorkspace />
        </RoleGuard>
    );
}