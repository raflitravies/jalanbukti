"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { WorkItemDetailResponse } from "@/types/jalanbukti";

export default function WorkItemDetailPage() {
    const params = useParams<{ id: string }>();
    const [data, setData] = useState<WorkItemDetailResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!params?.id) return;
        apiFetch<WorkItemDetailResponse>(`/api/v1/work-items/${params.id}`)
            .then(setData)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [params?.id]);

    if (loading) return <p className="text-sm text-slate-600">Memuat item pekerjaan...</p>;
    if (error || !data) return <p className="text-sm text-red-600">{error || "Item tidak ditemukan."}</p>;

    const { workItem, project } = data;

    return (
        <div className="space-y-6">
            <Link
                href={`/projects/${project.id}`}
                className="text-xs font-semibold text-blue-900 hover:underline"
            >
                ← Kembali ke {project.name}
            </Link>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2">
          <span className="rounded bg-blue-900 px-2.5 py-0.5 text-xs font-bold text-white">
            {workItem.code}
          </span>
                    <span className="text-xs text-slate-500">Proyek: {project.projectCode}</span>
                </div>

                <h1 className="mt-3 text-2xl font-bold text-slate-900">{workItem.name}</h1>
                <p className="mt-2 text-sm text-slate-600">{workItem.description}</p>

                <div className="mt-5 grid gap-4 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-2">
                    <div>
                        <span className="text-xs text-slate-500">Lokasi Segmen</span>
                        <p className="font-semibold text-slate-900">{workItem.locationDescription}</p>
                    </div>
                    <div>
                        <span className="text-xs text-slate-500">Lingkup Rencana (Simulasi)</span>
                        <p className="font-semibold text-slate-900">{workItem.plannedScope}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}