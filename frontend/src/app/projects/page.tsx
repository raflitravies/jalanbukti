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
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        publicApi
            .listProjects()
            .then(setProjects)
            .catch((e) => setError(e.message ?? "Gagal memuat daftar proyek."));
    }, []);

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
                <div className="grid gap-4 md:grid-cols-2">
                    {projects.map((p) => (
                        <Link key={p.id} href={`/projects/${p.id}`}>
                            <Card className="flex flex-col gap-3 h-full hover:border-teal transition-colors">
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