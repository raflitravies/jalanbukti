"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import {
    CASE_STATUS_BADGE,
    CASE_STATUS_LABEL,
    OUTCOME_LABEL,
    PUBLICATION_LABEL,
    formatDateTime,
} from "@/lib/labels";
import {
    CaseSummaryDto,
    ClosureOutcome,
    FullCaseWorkspaceResponse,
} from "@/types/jalanbukti";

export default function ReviewerDashboardPage() {
    const [queue, setQueue] = useState<CaseSummaryDto[]>([]);
    const [selectedId, setSelectedId] = useState<string>("");
    const [workspace, setWorkspace] = useState<FullCaseWorkspaceResponse | null>(null);

    // Action Inputs
    const [forwardNotes, setForwardNotes] = useState(
        "Laporan lengkap dan relevan dengan item pekerjaan. Diteruskan ke institusi untuk klarifikasi."
    );
    const [infoReqText, setInfoReqText] = useState("");
    const [assessmentText, setAssessmentText] = useState(
        "Pemeriksaan kelengkapan tanggapan institusi dan kesesuaian dokumentasi lapangan."
    );
    const [findingsText, setFindingsText] = useState("");
    const [correctionReason, setCorrectionReason] = useState("");
    const [closureOutcome, setClosureOutcome] = useState<ClosureOutcome>("RESOLVED_WITH_EVIDENCE");
    const [closureReason, setClosureReason] = useState("");

    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        apiFetch<CaseSummaryDto[]>("/api/v1/review/cases")
            .then(async (list) => {
                if (!active) return;
                setQueue(list);
                const firstId = list[0]?.id || "";
                if (firstId) {
                    setSelectedId(firstId);
                    const detail = await apiFetch<FullCaseWorkspaceResponse>(
                        `/api/v1/review/cases/${firstId}`
                    );
                    if (active) setWorkspace(detail);
                }
            })
            .catch((err: unknown) => {
                if (!active) return;
                setError(err instanceof Error ? err.message : "Gagal memuat antrean reviewer.");
            });

        return () => {
            active = false;
        };
    }, []);

    async function reloadQueue(keepSelectedId?: string) {
        const list = await apiFetch<CaseSummaryDto[]>("/api/v1/review/cases");
        setQueue(list);
        const target = keepSelectedId || selectedId || list[0]?.id || "";
        if (target) {
            setSelectedId(target);
            const detail = await apiFetch<FullCaseWorkspaceResponse>(
                `/api/v1/review/cases/${target}`
            );
            setWorkspace(detail);
        }
    }

    async function selectCase(id: string) {
        setSelectedId(id);
        setNotice(null);
        setError(null);
        try {
            const detail = await apiFetch<FullCaseWorkspaceResponse>(
                `/api/v1/review/cases/${id}`
            );
            setWorkspace(detail);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Gagal memuat detail kasus.");
        }
    }

    async function runAction(url: string, body: unknown, successMsg: string) {
        setBusy(true);
        setError(null);
        setNotice(null);
        try {
            await apiFetch(url, {
                method: "POST",
                body: JSON.stringify(body),
            });
            setNotice(successMsg);
            await reloadQueue(selectedId);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Aksi gagal dijalankan.");
        } finally {
            setBusy(false);
        }
    }

    function renderPublicationButtons(url: string, label: string) {
        return (
            <div className="flex gap-2 pt-1">
                <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                        runAction(
                            url,
                            { decision: "APPROVED", reason: `${label} layak ditampilkan kepada publik.` },
                            `${label} disetujui untuk publik.`
                        )
                    }
                    className="rounded bg-blue-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                    Approve {label}
                </button>
                <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                        runAction(
                            url,
                            { decision: "REJECTED", reason: `${label} tetap disimpan secara privat.` },
                            `${label} ditahan (privat).`
                        )
                    }
                    className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                    Tolak
                </button>
            </div>
        );
    }

    const c = workspace?.caseInfo;

    return (
        <div className="space-y-6">
            <div>
        <span className="rounded bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-900">
          INTERNAL REVIEWER WORKSPACE
        </span>
                <h1 className="mt-2 text-2xl font-bold text-slate-900">
                    Pemeriksaan Proses & Moderasi Publikasi
                </h1>
                <p className="mt-1 text-xs text-slate-600">
                    Boundary: Pemeriksaan terbatas pada kelengkapan dokumentasi, relevansi klaim, dan kelayakan publikasi — bukan audit teknis resmi.
                </p>
            </div>

            {notice && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
                    {notice}
                </div>
            )}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                    {error}
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-12">
                {/* Queue Sidebar */}
                <aside className="lg:col-span-4 space-y-2.5">
                    <h2 className="text-sm font-bold text-slate-800">
                        Antrean Kasus ({queue.length})
                    </h2>
                    {queue.map((item) => (
                        <div
                            key={item.id}
                            onClick={() => selectCase(item.id)}
                            className={`cursor-pointer rounded-xl border p-4 transition ${
                                selectedId === item.id
                                    ? "border-blue-900 bg-white ring-1 ring-blue-900"
                                    : "border-slate-200 bg-white hover:bg-slate-50"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-blue-900">{item.caseNumber}</span>
                                <span
                                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                        CASE_STATUS_BADGE[item.status]
                                    }`}
                                >
                  {CASE_STATUS_LABEL[item.status]}
                </span>
                            </div>
                            <p className="mt-1.5 text-xs font-semibold text-slate-900 line-clamp-2">
                                {item.title}
                            </p>
                            <p className="mt-1 text-[11px] text-slate-500">
                                Publikasi: <strong>{item.publicationStatus}</strong>
                            </p>
                        </div>
                    ))}
                </aside>

                {/* Main Workspace */}
                {workspace && c && (
                    <section className="lg:col-span-8 space-y-6">
                        {/* Header & Publication Approval */}
                        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-blue-900 px-2.5 py-0.5 text-xs font-bold text-white">
                    {c.caseNumber}
                  </span>
                                    <span
                                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                            CASE_STATUS_BADGE[c.status]
                                        }`}
                                    >
                    {CASE_STATUS_LABEL[c.status]}
                  </span>
                                    <span className="rounded bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {PUBLICATION_LABEL[c.publicationStatus]}
                  </span>
                                </div>

                                {c.publicationStatus === "APPROVED" && (
                                    <Link
                                        href={`/cases/${c.id}`}
                                        className="text-xs font-semibold text-blue-900 hover:underline"
                                    >
                                        Buka Halaman Publik →
                                    </Link>
                                )}
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-slate-900">{c.title}</h2>
                                <p className="mt-1 text-sm text-slate-700">{c.description}</p>
                            </div>

                            {/* Publication Decision Buttons */}
                            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <span className="text-xs font-semibold text-slate-600 mr-2">
                  Keputusan Publikasi Kasus:
                </span>
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                        runAction(
                                            `/api/v1/review/cases/${c.id}/publication-decision`,
                                            {
                                                decision: "APPROVED",
                                                reason: "Informasi relevan dan aman untuk keterbukaan publik.",
                                            },
                                            "Publikasi kasus disetujui (APPROVED)."
                                        )
                                    }
                                    className="rounded bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                                >
                                    Approve Publikasi Kasus
                                </button>
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                        runAction(
                                            `/api/v1/review/cases/${c.id}/publication-decision`,
                                            {
                                                decision: "REJECTED",
                                                reason: "Informasi belum memenuhi kelayakan publikasi.",
                                            },
                                            "Publikasi kasus ditolak (REJECTED)."
                                        )
                                    }
                                    className="rounded border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Reject Publikasi
                                </button>
                            </div>
                        </div>

                        {/* Evidences & Separate Evidence Publication Approval */}
                        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
                            <h3 className="text-sm font-bold text-slate-900">
                                Lampiran Bukti & Kontrol Publikasi Bukti ({workspace.evidences.length})
                            </h3>
                            {workspace.evidences.length === 0 ? (
                                <p className="text-xs text-slate-500">Belum ada file bukti pada kasus ini.</p>
                            ) : (
                                <div className="space-y-3">
                                    {workspace.evidences.map((ev) => (
                                        <div
                                            key={ev.id}
                                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 text-xs"
                                        >
                                            <div>
                                                <p className="font-bold text-slate-900">
                                                    {ev.fileName}{" "}
                                                    <span className="font-normal text-slate-500">
                            ({ev.evidenceSource})
                          </span>
                                                </p>
                                                <p className="text-slate-600">{ev.description || "Tanpa deskripsi"}</p>
                                                <p className="mt-0.5 text-[11px] text-slate-500">
                                                    Visibilitas: <strong>{ev.visibility}</strong> • Status:{" "}
                                                    <strong>{ev.publicationStatus}</strong>
                                                </p>
                                                <a
                                                    href={`/api/v1/cases/${c.id}/evidence/${ev.id}/file`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="mt-1 inline-block font-semibold text-blue-900 hover:underline"
                                                >
                                                    Pratinjau File Bukti →
                                                </a>
                                            </div>

                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    disabled={busy}
                                                    onClick={() =>
                                                        runAction(
                                                            `/api/v1/review/evidence/${ev.id}/publication-decision`,
                                                            {
                                                                decision: "APPROVED",
                                                                reason: "Bukti relevan dan bebas data sensitif pribadi.",
                                                            },
                                                            `Bukti ${ev.fileName} disetujui untuk publik.`
                                                        )
                                                    }
                                                    className="rounded bg-blue-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                                                >
                                                    Approve Bukti
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={busy}
                                                    onClick={() =>
                                                        runAction(
                                                            `/api/v1/review/evidence/${ev.id}/publication-decision`,
                                                            {
                                                                decision: "REJECTED",
                                                                reason: "Bukti tetap disimpan secara privat.",
                                                            },
                                                            `Bukti ${ev.fileName} ditahan (privat).`
                                                        )
                                                    }
                                                    className="rounded border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                                >
                                                    Tolak
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Institutional Responses & Resolutions */}
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
                                <h3 className="text-sm font-bold text-slate-900">
                                    Tanggapan Institusi ({workspace.institutionResponses.length})
                                </h3>
                                {workspace.institutionResponses.map((r) => (
                                    <div key={r.id} className="rounded bg-blue-50 p-3 text-xs space-y-1">
                                        <p className="text-slate-800">{r.responseText}</p>
                                        <p className="text-slate-500">
                                            {formatDateTime(r.submittedAt)} · Publikasi:{" "}
                                            <strong>{PUBLICATION_LABEL[r.publicationStatus]}</strong>
                                        </p>
                                        {renderPublicationButtons(
                                            `/api/v1/review/responses/${r.id}/publication-decision`,
                                            "Tanggapan"
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
                                <h3 className="text-sm font-bold text-slate-900">
                                    Tindak Lanjut Korektif ({workspace.resolutions.length})
                                </h3>
                                {workspace.resolutions.map((res) => (
                                    <div key={res.id} className="rounded bg-emerald-50 p-3 text-xs space-y-1">
                                        <p className="text-slate-800">{res.description}</p>
                                        <p className="text-slate-500">
                                            {formatDateTime(res.submittedAt)} · Publikasi:{" "}
                                            <strong>{PUBLICATION_LABEL[res.publicationStatus]}</strong>
                                        </p>
                                        {renderPublicationButtons(
                                            `/api/v1/review/resolutions/${res.id}/publication-decision`,
                                            "Tindak Lanjut"
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* State-Specific Workflow Controls */}
                        {c.status === "SCREENING" && (
                            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                                <h3 className="text-base font-bold text-slate-900">
                                    Aksi Tahap Screening
                                </h3>

                                <div className="space-y-2">
                                    <label className="block text-xs font-semibold text-slate-700">
                                        Catatan Screening & Teruskan ke Institusi
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={forwardNotes}
                                        onChange={(e) => setForwardNotes(e.target.value)}
                                        className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
                                    />
                                    <button
                                        type="button"
                                        disabled={busy}
                                        onClick={() =>
                                            runAction(
                                                `/api/v1/review/cases/${c.id}/forward`,
                                                { notes: forwardNotes },
                                                "Kasus diteruskan ke institusi (WAITING_INSTITUTION)."
                                            )
                                        }
                                        className="rounded bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                                    >
                                        Lolos Screening & Teruskan ke Institusi
                                    </button>
                                </div>

                                <div className="border-t border-slate-100 pt-4 space-y-2">
                                    <label className="block text-xs font-semibold text-amber-900">
                                        Atau Minta Informasi Tambahan ke Pelapor (NEEDS_INFO)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Contoh: Mohon sertakan foto patok kilometer lokasi..."
                                        value={infoReqText}
                                        onChange={(e) => setInfoReqText(e.target.value)}
                                        className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
                                    />
                                    <button
                                        type="button"
                                        disabled={busy || !infoReqText.trim()}
                                        onClick={() =>
                                            runAction(
                                                `/api/v1/review/cases/${c.id}/request-information`,
                                                { requestText: infoReqText },
                                                "Permintaan informasi tambahan dikirim ke pelapor."
                                            )
                                        }
                                        className="rounded bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-50"
                                    >
                                        Minta Informasi Tambahan
                                    </button>
                                </div>
                            </div>
                        )}

                        {c.status === "IN_REVIEW" && (
                            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
                                <h3 className="text-base font-bold text-slate-900">
                                    Aksi Tahap Pemeriksaan (IN_REVIEW)
                                </h3>

                                {/* Record Assessment */}
                                <div className="space-y-2">
                                    <p className="text-xs font-bold uppercase text-slate-700">
                                        A. Catat Hasil Pemeriksaan Dokumentasi
                                    </p>
                                    <input
                                        type="text"
                                        value={assessmentText}
                                        onChange={(e) => setAssessmentText(e.target.value)}
                                        className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
                                    />
                                    <textarea
                                        rows={2}
                                        placeholder="Tuliskan temuan pemeriksaan proses/dokumentasi..."
                                        value={findingsText}
                                        onChange={(e) => setFindingsText(e.target.value)}
                                        className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
                                    />
                                    <button
                                        type="button"
                                        disabled={busy || !findingsText.trim()}
                                        onClick={() =>
                                            runAction(
                                                `/api/v1/review/cases/${c.id}/assessment`,
                                                {
                                                    assessment: assessmentText,
                                                    findings: findingsText,
                                                    recommendation: "Tindak lanjut sesuai hasil pemeriksaan.",
                                                },
                                                "Catatan pemeriksaan berhasil disimpan."
                                            )
                                        }
                                        className="rounded bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
                                    >
                                        Simpan Catatan Pemeriksaan
                                    </button>
                                </div>

                                {/* Request Corrective Action */}
                                <div className="border-t border-slate-100 pt-4 space-y-2">
                                    <p className="text-xs font-bold uppercase text-orange-900">
                                        B. Minta Tindakan Korektif dari Institusi (→ CORRECTION)
                                    </p>
                                    <textarea
                                        rows={2}
                                        placeholder="Jelaskan alasan dibutuhkannya tindakan korektif dan bukti perbaikan..."
                                        value={correctionReason}
                                        onChange={(e) => setCorrectionReason(e.target.value)}
                                        className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
                                    />
                                    <button
                                        type="button"
                                        disabled={busy || !correctionReason.trim()}
                                        onClick={() =>
                                            runAction(
                                                `/api/v1/review/cases/${c.id}/request-correction`,
                                                { reason: correctionReason },
                                                "Permintaan tindakan korektif dikirim ke institusi."
                                            )
                                        }
                                        className="rounded bg-orange-700 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-800 disabled:opacity-50"
                                    >
                                        Minta Tindakan Korektif
                                    </button>
                                </div>

                                {/* Close Case */}
                                <div className="border-t border-slate-100 pt-4 space-y-2">
                                    <p className="text-xs font-bold uppercase text-emerald-900">
                                        C. Tutup Kasus dengan Hasil Akhir (→ CLOSED)
                                    </p>
                                    <select
                                        value={closureOutcome}
                                        onChange={(e) => setClosureOutcome(e.target.value as ClosureOutcome)}
                                        className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        {(Object.keys(OUTCOME_LABEL) as ClosureOutcome[]).map((o) => (
                                            <option key={o} value={o}>
                                                {o} — {OUTCOME_LABEL[o]}
                                            </option>
                                        ))}
                                    </select>
                                    <textarea
                                        rows={2}
                                        placeholder="Alasan penutupan kasus berdasarkan bukti yang diperiksa..."
                                        value={closureReason}
                                        onChange={(e) => setClosureReason(e.target.value)}
                                        className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
                                    />
                                    <button
                                        type="button"
                                        disabled={busy || !closureReason.trim()}
                                        onClick={() =>
                                            runAction(
                                                `/api/v1/review/cases/${c.id}/close`,
                                                { outcome: closureOutcome, closureReason },
                                                "Kasus berhasil ditutup."
                                            )
                                        }
                                        className="rounded bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                                    >
                                        Tutup Kasus Sekarang
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>
                )}
            </div>
        </div>
    );
}