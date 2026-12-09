"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import {
    CASE_STATUS_BADGE,
    CASE_STATUS_LABEL,
    formatDateTime,
} from "@/lib/labels";
import {
    CaseSummaryDto,
    EvidenceDto,
    FullCaseWorkspaceResponse,
} from "@/types/jalanbukti";

export default function InstitutionDashboardPage() {
    const [cases, setCases] = useState<CaseSummaryDto[]>([]);
    const [selectedId, setSelectedId] = useState<string>("");
    const [workspace, setWorkspace] = useState<FullCaseWorkspaceResponse | null>(null);

    // Form Tanggapan Awal
    const [responseText, setResponseText] = useState("");

    // Form Tindakan Korektif + Bukti Tindak Lanjut
    const [correctionDesc, setCorrectionDesc] = useState("");
    const [followUpFile, setFollowUpFile] = useState<File | null>(null);
    const [followUpFileDesc, setFollowUpFileDesc] = useState("");

    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        apiFetch<CaseSummaryDto[]>("/api/v1/institution/cases")
            .then(async (list) => {
                if (!active) return;
                setCases(list);
                const firstId = list[0]?.id || "";
                if (firstId) {
                    setSelectedId(firstId);
                    const detail = await apiFetch<FullCaseWorkspaceResponse>(
                        `/api/v1/institution/cases/${firstId}`
                    );
                    if (active) setWorkspace(detail);
                }
            })
            .catch((err: unknown) => {
                if (!active) return;
                setError(err instanceof Error ? err.message : "Gagal memuat kasus institusi.");
            });

        return () => {
            active = false;
        };
    }, []);

    async function reloadCases(keepId?: string) {
        const list = await apiFetch<CaseSummaryDto[]>("/api/v1/institution/cases");
        setCases(list);
        const target = keepId || selectedId || list[0]?.id || "";
        if (target) {
            setSelectedId(target);
            const detail = await apiFetch<FullCaseWorkspaceResponse>(
                `/api/v1/institution/cases/${target}`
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
                `/api/v1/institution/cases/${id}`
            );
            setWorkspace(detail);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Gagal memuat detail kasus.");
        }
    }

    async function handleInitialResponse(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedId || !responseText.trim()) return;
        setBusy(true);
        setError(null);
        setNotice(null);
        try {
            await apiFetch(`/api/v1/institution/cases/${selectedId}/response`, {
                method: "POST",
                body: JSON.stringify({ responseText }),
            });
            setResponseText("");
            setNotice("Tanggapan resmi (simulasi) terkirim. Kasus masuk ke tahap IN_REVIEW.");
            await reloadCases(selectedId);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Gagal mengirim tanggapan.");
        } finally {
            setBusy(false);
        }
    }

    async function handleCorrectiveAction(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedId || !correctionDesc.trim()) return;
        setBusy(true);
        setError(null);
        setNotice(null);
        try {
            let uploadedEvidenceId: string | null = null;

            if (followUpFile) {
                const formData = new FormData();
                formData.append("file", followUpFile);
                if (followUpFileDesc.trim()) {
                    formData.append("description", followUpFileDesc.trim());
                }
                const ev = await apiFetch<EvidenceDto>(
                    `/api/v1/institution/cases/${selectedId}/resolution-evidence`,
                    {
                        method: "POST",
                        body: formData,
                    }
                );
                uploadedEvidenceId = ev.id;
            }

            await apiFetch(`/api/v1/institution/cases/${selectedId}/resolution`, {
                method: "POST",
                body: JSON.stringify({
                    description: correctionDesc,
                    followUpEvidenceId: uploadedEvidenceId,
                }),
            });

            setCorrectionDesc("");
            setFollowUpFile(null);
            setFollowUpFileDesc("");
            setNotice("Laporan tindakan korektif dan bukti tindak lanjut berhasil dikirim ke reviewer.");
            await reloadCases(selectedId);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Gagal mengirim tindakan korektif.");
        } finally {
            setBusy(false);
        }
    }

    const c = workspace?.caseInfo;

    return (
        <div className="space-y-6">
            <div>
        <span className="rounded bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-900">
          INSTITUTION WORKSPACE (SIMULASI)
        </span>
                <h1 className="mt-2 text-2xl font-bold text-slate-900">
                    Dashboard Tanggapan & Tindak Lanjut Institusi
                </h1>
                <p className="mt-1 text-xs text-slate-600">
                    Boundary: Tanggapan dan tindak lanjut institusi dicatat secara terpisah dan tetap memerlukan pemeriksaan reviewer sebelum kasus dapat ditutup.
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
                <aside className="lg:col-span-4 space-y-2.5">
                    <h2 className="text-sm font-bold text-slate-800">
                        Kasus Ditugaskan ({cases.length})
                    </h2>
                    {cases.map((item) => (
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
                        </div>
                    ))}
                </aside>

                {workspace && c && (
                    <section className="lg:col-span-8 space-y-6">
                        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
                            <div className="flex items-center gap-2">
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
                            </div>
                            <h2 className="text-lg font-bold text-slate-900">{c.title}</h2>
                            <p className="text-sm text-slate-700">{c.description}</p>

                            {/* Citizen Evidences */}
                            <div className="border-t border-slate-100 pt-3">
                                <p className="text-xs font-bold text-slate-700">
                                    Bukti Terlampir ({workspace.evidences.length})
                                </p>
                                <ul className="mt-2 space-y-1.5 text-xs">
                                    {workspace.evidences.map((ev) => (
                                        <li key={ev.id} className="flex items-center justify-between rounded bg-slate-50 px-3 py-2">
                      <span>
                        <strong>{ev.fileName}</strong> ({ev.evidenceSource})
                      </span>
                                            <a
                                                href={`/api/v1/cases/${c.id}/evidence/${ev.id}/file`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="font-semibold text-blue-900 hover:underline"
                                            >
                                                Lihat File →
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Reviewer Notes History */}
                        {workspace.reviews.length > 0 && (
                            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
                                <h3 className="text-sm font-bold text-slate-900">
                                    Catatan & Arahan Reviewer
                                </h3>
                                {workspace.reviews.map((rev) => (
                                    <div key={rev.id} className="rounded bg-slate-50 p-3 text-xs space-y-1">
                                        <p className="font-semibold text-slate-900">{rev.assessment}</p>
                                        <p className="text-slate-700">{rev.findings}</p>
                                        <p className="text-slate-400">{formatDateTime(rev.createdAt)}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Action 1: Submit Initial Response (only when WAITING_INSTITUTION) */}
                        {c.status === "WAITING_INSTITUTION" && (
                            <form
                                onSubmit={handleInitialResponse}
                                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
                            >
                                <h3 className="text-base font-bold text-slate-900">
                                    Kirim Tanggapan Resmi Institusi (Simulasi)
                                </h3>
                                <textarea
                                    rows={4}
                                    required
                                    placeholder="[SIMULATED INSTITUTION RESPONSE] Tuliskan klarifikasi teknis awal atau rencana peninjauan lapangan..."
                                    value={responseText}
                                    onChange={(e) => setResponseText(e.target.value)}
                                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                                />
                                <button
                                    type="submit"
                                    disabled={busy}
                                    className="rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                                >
                                    {busy ? "Mengirim..." : "Kirim Tanggapan ke Reviewer"}
                                </button>
                            </form>
                        )}

                        {/* Action 2: Submit Corrective Action (only when CORRECTION) */}
                        {c.status === "CORRECTION" && (
                            <form
                                onSubmit={handleCorrectiveAction}
                                className="rounded-xl border border-orange-200 bg-white p-6 shadow-sm space-y-4"
                            >
                                <h3 className="text-base font-bold text-orange-950">
                                    Kirim Tindakan Korektif & Bukti Tindak Lanjut
                                </h3>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700">
                                        Uraian Tindakan Korektif yang Dilaksanakan
                                    </label>
                                    <textarea
                                        rows={3}
                                        required
                                        placeholder="[SIMULATED RESOLUTION] Jelaskan perbaikan lapangan yang telah dikerjakan..."
                                        value={correctionDesc}
                                        onChange={(e) => setCorrectionDesc(e.target.value)}
                                        className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700">
                                        Unggah Bukti Tindak Lanjut (Foto / Dokumen PDF, Maks 5 MB)
                                    </label>
                                    <input
                                        type="file"
                                        accept=".jpg,.jpeg,.png,.pdf"
                                        required
                                        onChange={(e) => setFollowUpFile(e.target.files?.[0] || null)}
                                        className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:rounded file:border-0 file:bg-orange-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-orange-900"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Keterangan bukti tindak lanjut (mis. Foto kondisi setelah penambalan)"
                                        value={followUpFileDesc}
                                        onChange={(e) => setFollowUpFileDesc(e.target.value)}
                                        className="mt-2 w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={busy}
                                    className="rounded-lg bg-orange-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-800 disabled:opacity-50"
                                >
                                    {busy ? "Mengirim..." : "Kirim Tindakan Korektif & Bukti"}
                                </button>
                            </form>
                        )}
                    </section>
                )}
            </div>
        </div>
    );
}