"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import {
    CASE_STATUS_BADGE,
    CASE_STATUS_LABEL,
    PUBLICATION_LABEL,
    formatDateTime,
} from "@/lib/labels";
import {
    CaseSummaryDto,
    InfoRequestDto,
    ProjectDetailResponse,
    ProjectSummary,
} from "@/types/jalanbukti";

export default function CitizenDashboardPage() {
    const [projects, setProjects] = useState<ProjectSummary[]>([]);
    const [selectedProject, setSelectedProject] = useState<ProjectDetailResponse | null>(null);
    const [myCases, setMyCases] = useState<CaseSummaryDto[]>([]);
    const [selectedCaseId, setSelectedCaseId] = useState<string>("");
    const [infoRequests, setInfoRequests] = useState<InfoRequestDto[]>([]);

    // Form Submit Laporan
    const [workItemId, setWorkItemId] = useState("");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    // Form Upload Bukti
    const [file, setFile] = useState<File | null>(null);
    const [fileDesc, setFileDesc] = useState("");

    // Form Jawab Info Tambahan
    const [additionalAnswer, setAdditionalAnswer] = useState("");

    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        Promise.all([
            apiFetch<ProjectSummary[]>("/api/v1/projects"),
            apiFetch<CaseSummaryDto[]>("/api/v1/cases/my"),
        ])
            .then(async ([projList, casesList]) => {
                if (!active) return;
                setProjects(projList);
                setMyCases(casesList);

                if (projList.length > 0) {
                    const detail = await apiFetch<ProjectDetailResponse>(
                        `/api/v1/projects/${projList[0].id}`
                    );
                    if (!active) return;
                    setSelectedProject(detail);
                    if (detail.workItems.length > 0) {
                        setWorkItemId((prev) => prev || detail.workItems[0].id);
                    }
                }

                if (casesList.length > 0) {
                    setSelectedCaseId((prev) => prev || casesList[0].id);
                }
            })
            .catch((err: unknown) => {
                if (!active) return;
                setError(err instanceof Error ? err.message : "Gagal memuat data citizen.");
            });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!selectedCaseId) return;
        let active = true;
        apiFetch<InfoRequestDto[]>(`/api/v1/cases/${selectedCaseId}/information-requests`)
            .then((data) => {
                if (active) setInfoRequests(data);
            })
            .catch(() => {
                if (active) setInfoRequests([]);
            });

        return () => {
            active = false;
        };
    }, [selectedCaseId]);

    async function reloadCases(nextSelectedId?: string) {
        const casesList = await apiFetch<CaseSummaryDto[]>("/api/v1/cases/my");
        setMyCases(casesList);
        if (nextSelectedId) {
            setSelectedCaseId(nextSelectedId);
        }
    }

    const activeCase = myCases.find((c) => c.id === selectedCaseId) || null;

    async function handleCreateCase(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedProject || !workItemId) return;
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
            const created = await apiFetch<CaseSummaryDto>("/api/v1/cases", {
                method: "POST",
                body: JSON.stringify({
                    projectId: selectedProject.project.id,
                    workItemId,
                    title,
                    description,
                }),
            });
            setTitle("");
            setDescription("");
            setMessage(`Laporan ${created.caseNumber} berhasil dikirim. Silakan unggah bukti pendukung.`);
            await reloadCases(created.id);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Gagal mengirim laporan.");
        } finally {
            setBusy(false);
        }
    }

    async function handleUploadEvidence(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedCaseId || !file) return;
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
            const formData = new FormData();
            formData.append("file", file);
            if (fileDesc.trim()) formData.append("description", fileDesc.trim());

            await apiFetch(`/api/v1/cases/${selectedCaseId}/evidence`, {
                method: "POST",
                body: formData,
            });
            setFile(null);
            setFileDesc("");
            setMessage("Bukti pendukung berhasil diunggah dan dihitung checksum SHA-256.");
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Gagal mengunggah bukti.");
        } finally {
            setBusy(false);
        }
    }

    async function handleAnswerInfoRequest(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedCaseId || !additionalAnswer.trim()) return;
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
            await apiFetch(`/api/v1/cases/${selectedCaseId}/additional-information`, {
                method: "POST",
                body: JSON.stringify({ responseText: additionalAnswer }),
            });
            setAdditionalAnswer("");
            setMessage("Informasi tambahan terkirim. Status kasus kembali ke SCREENING.");
            await reloadCases(selectedCaseId);
            const updatedReqs = await apiFetch<InfoRequestDto[]>(
                `/api/v1/cases/${selectedCaseId}/information-requests`
            );
            setInfoRequests(updatedReqs);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Gagal mengirim jawaban.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="space-y-8">
            <div>
        <span className="rounded bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-900">
          CITIZEN WORKSPACE (SIMULASI)
        </span>
                <h1 className="mt-2 text-2xl font-bold text-slate-900">
                    Dashboard Pelapor Warga
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                    Kirim laporan terkait item pekerjaan spesifik, unggah bukti lapangan (JPG/PNG/PDF maks 5MB), dan pantau status penanganannya.
                </p>
            </div>

            {message && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900">
                    {message}
                </div>
            )}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
                    {error}
                </div>
            )}

            <div className="grid gap-8 lg:grid-cols-12">
                {/* Left: Form Laporan Baru */}
                <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm h-fit">
                    <h2 className="text-base font-bold text-slate-900">
                        1. Buat Laporan Baru
                    </h2>
                    <form onSubmit={handleCreateCase} className="mt-4 space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700">Proyek</label>
                            <input
                                type="text"
                                disabled
                                value={
                                    projects[0]
                                        ? `${projects[0].projectCode} — ${projects[0].name}`
                                        : "Memuat..."
                                }
                                className="mt-1 w-full rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700">
                                Item Pekerjaan Terkait
                            </label>
                            <select
                                value={workItemId}
                                onChange={(e) => setWorkItemId(e.target.value)}
                                required
                                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm"
                            >
                                {selectedProject?.workItems.map((wi) => (
                                    <option key={wi.id} value={wi.id}>
                                        {wi.code} — {wi.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700">
                                Judul Laporan / Klaim
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="Contoh: [SIMULASI] Retak permukaan pada segmen KM 02+400"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700">
                                Deskripsi Kondisi Lapangan
                            </label>
                            <textarea
                                rows={3}
                                required
                                placeholder="Jelaskan ketidaksesuaian yang ditemukan secara objektif..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={busy}
                            className="w-full rounded-lg bg-blue-900 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                        >
                            {busy ? "Mengirim..." : "Kirim Laporan Warga"}
                        </button>
                    </form>
                </section>

                {/* Right: Daftar Kasus Saya & Upload Bukti */}
                <section className="lg:col-span-7 space-y-6">
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-base font-bold text-slate-900">
                            2. Daftar Laporan Saya ({myCases.length})
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Klik salah satu kasus di bawah untuk mengunggah bukti atau menjawab permintaan info tambahan.
                        </p>

                        <div className="mt-4 space-y-2.5 max-h-72 overflow-y-auto pr-1">
                            {myCases.map((c) => (
                                <div
                                    key={c.id}
                                    onClick={() => setSelectedCaseId(c.id)}
                                    className={`cursor-pointer rounded-lg border p-3.5 transition ${
                                        selectedCaseId === c.id
                                            ? "border-blue-900 bg-blue-50/40"
                                            : "border-slate-200 hover:bg-slate-50"
                                    }`}
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-blue-900">
                        {c.caseNumber}
                      </span>
                                            <span
                                                className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                                                    CASE_STATUS_BADGE[c.status]
                                                }`}
                                            >
                        {CASE_STATUS_LABEL[c.status]}
                      </span>
                                            <span className="text-[11px] text-slate-500">
                        ({PUBLICATION_LABEL[c.publicationStatus]})
                      </span>
                                        </div>
                                        {c.publicationStatus === "APPROVED" && (
                                            <Link
                                                href={`/cases/${c.id}`}
                                                onClick={(e) => e.stopPropagation()}
                                                className="text-xs font-semibold text-blue-900 hover:underline"
                                            >
                                                Timeline Publik →
                                            </Link>
                                        )}
                                    </div>
                                    <p className="mt-1.5 text-sm font-semibold text-slate-900">
                                        {c.title}
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Dibuat: {formatDateTime(c.createdAt)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {activeCase && (
                        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
                            <div>
                                <h3 className="text-base font-bold text-slate-900">
                                    3. Kelola Kasus Terpilih: {activeCase.caseNumber}
                                </h3>
                                <p className="text-xs text-slate-600">{activeCase.title}</p>
                            </div>

                            {/* Upload Evidence */}
                            <form onSubmit={handleUploadEvidence} className="space-y-3 border-t border-slate-100 pt-4">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                                    Unggah Bukti Pendukung (JPG / PNG / PDF, Maks 5 MB)
                                </p>
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.pdf"
                                    required
                                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                                    className="block w-full text-xs text-slate-600 file:mr-3 file:rounded file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-blue-900"
                                />
                                <input
                                    type="text"
                                    placeholder="Keterangan singkat bukti (opsional)"
                                    value={fileDesc}
                                    onChange={(e) => setFileDesc(e.target.value)}
                                    className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
                                />
                                <button
                                    type="submit"
                                    disabled={busy || !file}
                                    className="rounded bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                                >
                                    Unggah Bukti ke Kasus {activeCase.caseNumber}
                                </button>
                            </form>

                            {/* Information Requests */}
                            {infoRequests.length > 0 && (
                                <div className="space-y-3 border-t border-slate-100 pt-4">
                                    <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                                        Permintaan Informasi Tambahan dari Reviewer
                                    </p>
                                    {infoRequests.map((ir) => (
                                        <div key={ir.id} className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs space-y-1">
                                            <p className="font-semibold text-amber-950">Pertanyaan: {ir.requestText}</p>
                                            <p className="text-amber-800">Status: {ir.status}</p>
                                            {ir.responseText && (
                                                <p className="text-emerald-900 font-medium">Jawaban Anda: {ir.responseText}</p>
                                            )}
                                        </div>
                                    ))}

                                    {activeCase.status === "NEEDS_INFO" && (
                                        <form onSubmit={handleAnswerInfoRequest} className="space-y-2 pt-2">
                      <textarea
                          rows={2}
                          required
                          placeholder="Tuliskan klarifikasi atau informasi tambahan yang diminta..."
                          value={additionalAnswer}
                          onChange={(e) => setAdditionalAnswer(e.target.value)}
                          className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
                      />
                                            <button
                                                type="submit"
                                                disabled={busy}
                                                className="rounded bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-50"
                                            >
                                                Kirim Informasi Tambahan
                                            </button>
                                        </form>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}