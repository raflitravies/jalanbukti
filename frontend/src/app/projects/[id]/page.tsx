"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import {
    CASE_STATUS_BADGE,
    CASE_STATUS_LABEL,
    OUTCOME_LABEL,
    formatCurrency,
    formatDateTime,
} from "@/lib/labels";
import { ProjectDetailResponse, PublicCaseSummary } from "@/types/jalanbukti";

export default function ProjectDetailPage() {
    const params = useParams<{ id: string }>();
    const [detail, setDetail] = useState<ProjectDetailResponse | null>(null);
    const [cases, setCases] = useState<PublicCaseSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!params?.id) return;
        Promise.all([
            apiFetch<ProjectDetailResponse>(`/api/v1/projects/${params.id}`),
            apiFetch<PublicCaseSummary[]>(`/api/v1/projects/${params.id}/cases`),
        ])
            .then(([projData, caseData]) => {
                setDetail(projData);
                setCases(caseData);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [params?.id]);

    if (loading) return <p className="text-sm text-slate-600">Memuat detail proyek...</p>;
    if (error || !detail) return <p className="text-sm text-red-600">{error || "Proyek tidak ditemukan."}</p>;

    const { project, workItems } = detail;

    return (
        <div className="space-y-8">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-blue-900 px-2.5 py-0.5 text-xs font-bold text-white">
            {project.projectCode}
          </span>
                    <span className="rounded border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
            {project.verificationNote}
          </span>
                </div>

                <h1 className="mt-3 text-2xl font-bold text-slate-900">{project.name}</h1>
                <p className="mt-1 text-sm text-slate-700">{project.location}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{project.description}</p>

                <div className="mt-4 grid gap-4 rounded-lg bg-slate-50 p-4 text-xs sm:grid-cols-4">
                    <div>
                        <span className="text-slate-500">Sumber Dana</span>
                        <p className="font-semibold text-slate-900">{project.fundingSource}</p>
                    </div>
                    <div>
                        <span className="text-slate-500">Anggaran</span>
                        <p className="font-semibold text-slate-900">{formatCurrency(project.budget)}</p>
                    </div>
                    <div>
                        <span className="text-slate-500">Nilai Kontrak</span>
                        <p className="font-semibold text-slate-900">{formatCurrency(project.contractValue)}</p>
                    </div>
                    <div>
                        <span className="text-slate-500">Jadwal Pelaksanaan</span>
                        <p className="font-semibold text-slate-900">
                            {project.startDate} — {project.endDate}
                        </p>
                    </div>
                </div>
                <p className="mt-3 text-xs text-slate-500">Atribusi Sumber: {project.sourceReference}</p>
            </div>

            {/* Work Items */}
            <section className="space-y-3">
                <h2 className="text-lg font-bold text-slate-900">
                    Daftar Item Pekerjaan ({workItems.length})
                </h2>
                <div className="grid gap-4 md:grid-cols-3">
                    {workItems.map((wi) => (
                        <div
                            key={wi.id}
                            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                        >
                            <div>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800">
                  {wi.code}
                </span>
                                <h3 className="mt-2 font-bold text-slate-900">{wi.name}</h3>
                                <p className="mt-1 text-xs text-slate-600">{wi.description}</p>
                                <p className="mt-2 text-xs text-slate-500">
                                    <strong>Segmen:</strong> {wi.locationDescription}
                                </p>
                            </div>
                            <Link
                                href={`/work-items/${wi.id}`}
                                className="mt-4 inline-block text-xs font-semibold text-blue-900 hover:underline"
                            >
                                Detail Lingkup Pekerjaan →
                            </Link>
                        </div>
                    ))}
                </div>
            </section>

            {/* Published Cases */}
            <section className="space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900">
                        Kasus Akuntabilitas Terpublikasi ({cases.length})
                    </h2>
                    <span className="text-xs text-slate-500">
            Hanya menampilkan kasus yang telah disetujui reviewer untuk publikasi
          </span>
                </div>

                <div className="space-y-3">
                    {cases.map((c) => (
                        <div
                            key={c.id}
                            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-bold text-blue-900">{c.caseNumber}</span>
                                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                    {c.workItemCode} — {c.workItemName}
                  </span>
                                    <span
                                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                            CASE_STATUS_BADGE[c.status]
                                        }`}
                                    >
                    {CASE_STATUS_LABEL[c.status]}
                  </span>
                                    {c.outcome && (
                                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
                      {OUTCOME_LABEL[c.outcome]}
                    </span>
                                    )}
                                </div>
                                <span className="text-xs text-slate-500">
                  Dilaporkan: {formatDateTime(c.createdAt)}
                </span>
                            </div>

                            <h3 className="mt-2 text-base font-bold text-slate-900">{c.title}</h3>
                            <p className="mt-1 text-sm text-slate-600">{c.description}</p>

                            <div className="mt-4 flex justify-end">
                                <Link
                                    href={`/cases/${c.id}`}
                                    className="rounded border border-blue-900 px-3.5 py-1.5 text-xs font-semibold text-blue-900 hover:bg-blue-50"
                                >
                                    Lihat Accountability Timeline →
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}