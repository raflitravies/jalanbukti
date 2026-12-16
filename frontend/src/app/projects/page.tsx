"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { publicApi } from "@/lib/api";
import type { ProjectSummary } from "@/types/api";
import { PageFrame } from "@/components/page-frame";
import { Card, EmptyState, ErrorBanner, Icon, LoadingState, PageHeader } from "@/components/ui";
import { formatCurrency, formatDate } from "@/lib/format";
import { inputClass } from "@/components/ui";

export default function ProjectListingPage() {
    const [projects, setProjects] = useState<ProjectSummary[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState<"terbaru" | "anggaran" | "nama">("terbaru");

    useEffect(() => {
        publicApi
            .listProjects()
            .then(setProjects)
            .catch((e) => setError(e.message ?? "Gagal memuat daftar proyek."));
    }, []);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = (projects ?? []).filter(
            (p) =>
                !q ||
                p.name.toLowerCase().includes(q) ||
                p.projectCode.toLowerCase().includes(q) ||
                p.location.toLowerCase().includes(q)
        );
        const sorted = [...list];
        if (sort === "anggaran") sorted.sort((a, b) => b.budget - a.budget);
        else if (sort === "nama") sorted.sort((a, b) => a.name.localeCompare(b.name, "id"));
        else sorted.sort((a, b) => (b.startDate ?? "").localeCompare(a.startDate ?? ""));
        return sorted;
    }, [projects, query, sort]);

    const content = (
        <div className="flex flex-col gap-6">
            <PageHeader
                eyebrow="Transparansi Proyek"
                title="Proyek Infrastruktur Publik"
                subtitle="Daftar proyek yang telah dipublikasikan untuk pemantauan publik."
            />

            {error && <ErrorBanner message={error} />}
            {!projects && !error && <LoadingState label="Memuat daftar proyek..." />}

            {projects && projects.length === 0 && (
                <EmptyState
                    icon="folder_off"
                    title="Belum ada proyek dipublikasikan"
                    description="Proyek akan muncul di sini setelah disetujui untuk publikasi."
                />
            )}

            {projects && projects.length > 0 && (
                <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Icon
                            name="search"
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-title-md text-accent"
                        />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Cari nama proyek, kode, atau lokasi..."
                            className={`${inputClass} !rounded-full pl-11`}
                            aria-label="Cari proyek"
                        />
                    </div>
                    <select
                        value={sort}
                        onChange={(e) => setSort(e.target.value as "terbaru" | "anggaran" | "nama")}
                        className={`${inputClass} sm:w-56`}
                        aria-label="Urutkan proyek"
                    >
                        <option value="terbaru">Terbaru</option>
                        <option value="anggaran">Anggaran terbesar</option>
                        <option value="nama">Nama A–Z</option>
                    </select>
                </div>
            )}

            {projects && projects.length > 0 && visible.length === 0 && (
                <EmptyState
                    icon="search_off"
                    title="Proyek tidak ditemukan"
                    description="Coba kata kunci lain atau hapus pencarian."
                />
            )}

            {projects && visible.length > 0 && (
                <div className="stagger grid gap-4 md:grid-cols-2">
                    {visible.map((p) => (
                        <Link key={p.id} href={`/projects/${p.id}`}>
                            <Card className="flex flex-col gap-3 h-full card-lift">
                                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {p.projectCode}
                  </span>
                                    <Icon name="chevron_right" className="text-title-md text-light-on-surface-variant" />
                                </div>
                                <h3 className="font-title text-title-md text-navy">{p.name}</h3>
                                <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                                    {p.description}
                                </p>
                                <div className="flex flex-wrap gap-x-4 gap-y-1 font-body text-body-sm text-light-on-surface-variant pt-1 border-t border-light-outline-variant mt-auto">
                  <span className="flex items-center gap-1">
                    <Icon name="location_on" className="text-body-md" />
                      {p.location}
                  </span>
                                    <span className="flex items-center gap-1">
                    <Icon name="payments" className="text-body-md" />
                                        {formatCurrency(p.budget)}
                  </span>
                                    <span className="flex items-center gap-1">
                    <Icon name="event" className="text-body-md" />
                                        {formatDate(p.startDate)}
                  </span>
                                </div>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );

    return <PageFrame>{content}</PageFrame>;
}
