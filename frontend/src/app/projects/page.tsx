"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { publicApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { ProjectSummary } from "@/types/api";
import { AppShell } from "@/components/app-shell";
import { PublicNav } from "@/components/public-nav";
import { Card, EmptyState, ErrorBanner, Icon, LoadingState, PageHeader } from "@/components/ui";
import { formatCurrency, formatDate } from "@/lib/format";

export default function ProjectListingPage() {
    const { user, loading } = useAuth();
    const [projects, setProjects] = useState<ProjectSummary[] | null>(null);
    const [query, setQuery] = useState("");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        publicApi
            .listProjects()
            .then(setProjects)
            .catch((e) => setError(e.message ?? "Gagal memuat daftar proyek."));
    }, []);

    const filteredProjects = (projects ?? []).filter((p) => {
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return (
            p.name.toLowerCase().includes(q) ||
            p.projectCode.toLowerCase().includes(q) ||
            p.location.toLowerCase().includes(q) ||
            p.fundingSource.toLowerCase().includes(q)
        );
    });

    const totalBudget = (projects ?? []).reduce((sum, p) => sum + (p.budget || 0), 0);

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
                <>
                    {/* Ringkasan Statistik Proyek Terpantau */}
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Card className="flex items-center gap-3.5">
                            <div className="w-11 h-11 rounded-xl bg-status-teal-bg text-status-teal-text flex items-center justify-center shrink-0">
                                <Icon name="folder_open" className="text-title-md" />
                            </div>
                            <div>
                                <p className="font-label text-label-sm text-light-on-surface-variant">
                                    Total Proyek Dipantau
                                </p>
                                <p className="font-headline text-headline-sm text-navy">
                                    {projects.length} Proyek
                                </p>
                            </div>
                        </Card>

                        <Card className="flex items-center gap-3.5">
                            <div className="w-11 h-11 rounded-xl bg-status-teal-bg text-status-teal-text flex items-center justify-center shrink-0">
                                <Icon name="payments" className="text-title-md" />
                            </div>
                            <div>
                                <p className="font-label text-label-sm text-light-on-surface-variant">
                                    Total Pagu Anggaran
                                </p>
                                <p className="font-headline text-headline-sm text-navy">
                                    {formatCurrency(totalBudget)}
                                </p>
                            </div>
                        </Card>
                    </div>

                    {/* Pencarian & Filter */}
                    <div className="relative flex items-center">
                        <Icon
                            name="search"
                            className="absolute left-4 text-title-md text-light-on-surface-variant pointer-events-none"
                        />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Cari nama proyek, kode, lokasi, atau sumber dana..."
                            className="w-full min-h-12 rounded-full border border-light-outline bg-light-surface-container pl-11 pr-10 py-2.5 font-body text-body-md text-charcoal placeholder:text-light-on-surface-variant focus:border-teal focus:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                        />
                        {query && (
                            <button
                                type="button"
                                onClick={() => setQuery("")}
                                aria-label="Hapus pencarian"
                                className="absolute right-3 w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface-variant hover:text-navy cursor-pointer"
                            >
                                <Icon name="close" className="text-body-md" />
                            </button>
                        )}
                    </div>

                    {filteredProjects.length === 0 ? (
                        <EmptyState
                            icon="search_off"
                            title="Proyek tidak ditemukan"
                            description={`Tidak ada proyek yang cocok dengan kata kunci "${query}".`}
                        />
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {filteredProjects.map((p) => (
                                <Link key={p.id} href={`/projects/${p.id}`}>
                                    <Card className="flex flex-col gap-3 h-full hover:border-teal transition-colors">
                                        <div className="flex items-center justify-between">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        {p.projectCode}
                      </span>
                                            <Icon
                                                name="chevron_right"
                                                className="text-title-md text-light-on-surface-variant"
                                            />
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
                </>
            )}
        </div>
    );

    if (!loading && user) {
        return <AppShell>{content}</AppShell>;
    }

    return (
        <div className="min-h-screen bg-light-surface">
            <PublicNav />
            <main className="max-w-6xl mx-auto px-5 md:px-10 py-8">{content}</main>
        </div>
    );
}