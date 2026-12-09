"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import {
    CASE_STATUS_BADGE,
    CASE_STATUS_LABEL,
    OUTCOME_LABEL,
    formatDateTime,
} from "@/lib/labels";
import { PublicCaseDetailResponse } from "@/types/jalanbukti";

export default function PublicCaseDetailPage() {
    const params = useParams<{ id: string }>();
    const [data, setData] = useState<PublicCaseDetailResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!params?.id) return;
        apiFetch<PublicCaseDetailResponse>(`/api/v1/public/cases/${params.id}`)
            .then(setData)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [params?.id]);

    if (loading) return <p className="text-sm text-slate-600">Memuat timeline kasus...</p>;
    if (error || !data) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
                {error || "Kasus tidak tersedia untuk publik."}
            </div>
        );
    }

    const { caseInfo, closureReason, evidences, institutionResponses, resolutions, timeline } = data;

    return (
        <div className="space-y-8">
            <Link
                href={`/projects/${caseInfo.projectId}`}
                className="text-xs font-semibold text-blue-900 hover:underline"
            >
                ← Kembali ke Detail Proyek
            </Link>

            {/* Case Header */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-blue-900 px-2.5 py-0.5 text-xs font-bold text-white">
            {caseInfo.caseNumber}
          </span>
                    <span className="rounded bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            {caseInfo.workItemCode} — {caseInfo.workItemName}
          </span>
                    <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            CASE_STATUS_BADGE[caseInfo.status]
                        }`}
                    >
            {CASE_STATUS_LABEL[caseInfo.status]}
          </span>
                    <span className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900">
            {caseInfo.dataLabel}
          </span>
                </div>

                <h1 className="mt-3 text-2xl font-bold text-slate-900">{caseInfo.title}</h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{caseInfo.description}</p>

                {caseInfo.outcome && (
                    <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                            Hasil Penutupan Kasus: {OUTCOME_LABEL[caseInfo.outcome]}
                        </p>
                        {closureReason && (
                            <p className="mt-1 text-sm text-emerald-950">{closureReason}</p>
                        )}
                    </div>
                )}
            </section>

            {/* Main Accountability Timeline */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900">
                    Public Accountability Timeline
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                    Jejak peristiwa yang telah diverifikasi kelayakan publikasinya (identitas pribadi pelapor disamarkan).
                </p>

                <ol className="relative mt-6 border-l-2 border-blue-900/20 ml-3 space-y-6">
                    {timeline.map((ev) => (
                        <li key={ev.id} className="ml-6">
                            <span className="absolute -left-2 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-blue-900 ring-4 ring-white" />
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                <time className="font-semibold text-slate-700">
                                    {formatDateTime(ev.createdAt)}
                                </time>
                                <span>•</span>
                                <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                  {ev.actorRole}
                </span>
                                {ev.newStatus && (
                                    <span className="text-blue-900 font-medium">
                    → {CASE_STATUS_LABEL[ev.newStatus as keyof typeof CASE_STATUS_LABEL] || ev.newStatus}
                  </span>
                                )}
                            </div>
                            <p className="mt-1 text-sm font-medium text-slate-900">{ev.description}</p>
                        </li>
                    ))}
                </ol>
            </section>

            {/* Approved Evidences, Institutional Responses, & Resolutions */}
            <div className="grid gap-6 md:grid-cols-2">
                <section className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="text-base font-bold text-slate-900">
                        Bukti Terpublikasi ({evidences.length})
                    </h2>
                    {evidences.length === 0 ? (
                        <p className="mt-3 text-xs text-slate-500">
                            Belum ada lampiran file bukti yang disetujui untuk ditampilkan publik.
                        </p>
                    ) : (
                        <ul className="mt-3 space-y-3">
                            {evidences.map((ev) => (
                                <li key={ev.id} className="rounded-lg border border-slate-200 p-3 text-xs">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-bold text-slate-900">{ev.fileName}</span>
                                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium">
                      {ev.evidenceSource}
                    </span>
                                    </div>
                                    {ev.description && <p className="mt-1 text-slate-600">{ev.description}</p>}
                                    <p className="mt-1 font-mono text-[11px] text-slate-400">
                                        SHA-256: {ev.checksum.slice(0, 20)}...
                                    </p>
                                    <a
                                        href={`/api/v1/cases/${caseInfo.id}/evidence/${ev.id}/file`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-2 inline-block font-semibold text-blue-900 hover:underline"
                                    >
                                        Buka / Unduh Bukti →
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className="space-y-6">
                    <div className="rounded-xl border border-slate-200 bg-white p-6">
                        <h2 className="text-base font-bold text-slate-900">
                            Tanggapan Institusi ({institutionResponses.length})
                        </h2>
                        {institutionResponses.length === 0 ? (
                            <p className="mt-3 text-xs text-slate-500">Belum ada tanggapan terpublikasi.</p>
                        ) : (
                            <div className="mt-3 space-y-3">
                                {institutionResponses.map((r) => (
                                    <div key={r.id} className="rounded-lg bg-blue-50/60 p-3.5 text-sm">
                                        <span className="text-[11px] font-bold text-blue-900">{r.dataLabel}</span>
                                        <p className="mt-1 text-slate-800">{r.responseText}</p>
                                        <p className="mt-1 text-xs text-slate-500">{formatDateTime(r.submittedAt)}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-6">
                        <h2 className="text-base font-bold text-slate-900">
                            Tindak Lanjut Korektif ({resolutions.length})
                        </h2>
                        {resolutions.length === 0 ? (
                            <p className="mt-3 text-xs text-slate-500">Belum ada catatan tindak lanjut.</p>
                        ) : (
                            <div className="mt-3 space-y-3">
                                {resolutions.map((res) => (
                                    <div key={res.id} className="rounded-lg bg-emerald-50/70 p-3.5 text-sm">
                                        <span className="text-[11px] font-bold text-emerald-900">{res.dataLabel}</span>
                                        <p className="mt-1 text-slate-800">{res.description}</p>
                                        <p className="mt-1 text-xs text-slate-500">{formatDateTime(res.submittedAt)}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}