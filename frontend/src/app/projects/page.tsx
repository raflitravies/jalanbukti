"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/labels";
import { ProjectSummary } from "@/types/jalanbukti";

export default function ProjectsPage() {
    const [projects, setProjects] = useState<ProjectSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        apiFetch<ProjectSummary[]>("/api/v1/projects")
            .then(setProjects)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <p className="text-sm text-slate-600">Memuat daftar proyek...</p>;
    if (error) return <p className="text-sm text-red-600">{error}</p>;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Daftar Proyek Infrastruktur</h1>
                <p className="mt-1 text-sm text-slate-600">
                    Pilih proyek untuk menelusuri item pekerjaan serta kasus akuntabilitas yang telah disetujui untuk publikasi.
                </p>
            </div>

            <div className="grid gap-5">
                {projects.map((p) => (
                    <div
                        key={p.id}
                        className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                <span className="rounded bg-blue-900 px-2.5 py-0.5 text-xs font-bold text-white">
                  {p.projectCode}
                </span>
                                <span className="rounded border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                  {p.dataOrigin}
                </span>
                            </div>
                            <span className="text-xs text-slate-500">
                Periode: {p.startDate} s.d. {p.endDate}
              </span>
                        </div>

                        <h2 className="mt-3 text-xl font-bold text-slate-900">{p.name}</h2>
                        <p className="mt-1 text-sm font-medium text-slate-700">Lokasi: {p.location}</p>
                        <p className="mt-2 text-sm text-slate-600">{p.description}</p>

                        <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 text-xs sm:grid-cols-3">
                            <div>
                                <span className="text-slate-500">Sumber Dana</span>
                                <p className="font-semibold text-slate-900">{p.fundingSource}</p>
                            </div>
                            <div>
                                <span className="text-slate-500">Pagu Anggaran (Simulasi)</span>
                                <p className="font-semibold text-slate-900">{formatCurrency(p.budget)}</p>
                            </div>
                            <div>
                                <span className="text-slate-500">Nilai Kontrak (Simulasi)</span>
                                <p className="font-semibold text-slate-900">{formatCurrency(p.contractValue)}</p>
                            </div>
                        </div>

                        <div className="mt-5 flex justify-end">
                            <Link
                                href={`/projects/${p.id}`}
                                className="rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                            >
                                Buka Detail Proyek & Jejak Kasus →
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}