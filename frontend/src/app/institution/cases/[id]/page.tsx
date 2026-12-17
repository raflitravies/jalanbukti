"use client";

import { CaseLocationCard } from "@/components/map/case-location-card";
import { useEffect, useState } from "react";
import { use } from "react";
import { RoleGuard } from "@/components/role-guard";
import { institutionApi, publicApi, ApiError } from "@/lib/api";
import type { FullCaseWorkspaceResponse } from "@/types/api";
import {
  Button,
  Card,
  ErrorBanner,
  Field,
  Icon,
  inputClass,
  LoadingState,
  PageHeader,
  SuccessBanner,
  textareaClass,
} from "@/components/ui";
import { CaseStatusBadge, OutcomeBadge, PublicationBadge } from "@/components/badges";
import { formatBytes, formatCurrency, formatDateTime } from "@/lib/format";

const EVENT_ICON: Record<string, string> = {
  CASE_SUBMITTED: "flag",
  EVIDENCE_UPLOADED: "attach_file",
  EVIDENCE_DELETED: "delete",
  CASE_SCREENED: "fact_check",
  CASE_FORWARDED: "send",
  INFORMATION_REQUESTED: "help",
  ADDITIONAL_INFO_SUBMITTED: "edit_note",
  INSTITUTION_RESPONDED: "account_balance",
  CORRECTION_REQUESTED: "build",
  CORRECTIVE_ACTION_SUBMITTED: "handyman",
  CASE_CLOSED: "task_alt",
};

function InstitutionCaseDetail({ id }: { id: string }) {
  const [data, setData] = useState<FullCaseWorkspaceResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [responseText, setResponseText] = useState("");
  const [correctiveDescription, setCorrectiveDescription] = useState("");
  const [followUpEvidenceId, setFollowUpEvidenceId] = useState<string | undefined>(undefined);
  const [actualCost, setActualCost] = useState<string>("");

  function load() {
    institutionApi
        .getCase(id)
        .then(setData)
        .catch((e) => setError(e.message ?? "Kasus tidak ditemukan."));
  }

  useEffect(load, [id]);

  async function run<T>(action: () => Promise<T>, successMsg: string) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
      setNotice(successMsg);
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Terjadi kesalahan.");
    } finally {
      setBusy(false);
    }
  }

  async function handleUploadEvidence(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      setError(`Foto "${file.name}" melebihi 5MB dan tidak diunggah. Kompres atau pilih foto lain.`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const ev = await institutionApi.uploadFollowUpEvidence(id, file);
      setFollowUpEvidenceId(ev.id);
      setNotice(`Bukti tindak lanjut "${ev.fileName}" berhasil diunggah.`);
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Gagal mengunggah bukti.");
    } finally {
      setBusy(false);
    }
  }

  if (error && !data) return <ErrorBanner message={error} />;
  if (!data) return <LoadingState label="Memuat detail kasus..." />;

  const { caseInfo, evidences, institutionResponses, resolutions, events } = data;
  const status = caseInfo.status;
  const needsSecondConfirmation =
      status === "CORRECTION" || (status === "IN_REVIEW" && resolutions.length === 0);

  return (
      <div className="flex flex-col gap-6 max-w-6xl mx-auto">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
            {caseInfo.caseNumber}
          </span>
            <CaseStatusBadge status={status} forwarded={caseInfo.forwarded} />
            {caseInfo.outcome && <OutcomeBadge outcome={caseInfo.outcome} />}
          </div>
          <PageHeader title={caseInfo.title} subtitle={caseInfo.description} />
        </div>

        {error && <ErrorBanner message={error} />}
        {notice && <SuccessBanner message={notice} />}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ============ RIGHT: sticky action panel ============ */}
          <aside className="order-1 lg:order-2 lg:col-span-5 flex flex-col gap-5 lg:sticky lg:top-8">
          <CaseLocationCard
              latitude={caseInfo.latitude}
              longitude={caseInfo.longitude}
              locationText={caseInfo.locationText}
              caseNumber={caseInfo.caseNumber}
            />

            {status === "WAITING_INSTITUTION" && (
                <Card className="flex flex-col gap-3">
                  <h2 className="font-headline text-headline-sm text-navy">
                    1. Kirim Tanggapan Awal / Jadwal
                  </h2>
                  <Field label="Tanggapan Resmi Institusi">
                <textarea
                    rows={3}
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                    className={textareaClass}
                    placeholder="Contoh: Segera diperbaiki pada tanggal 27 Desember 2026..."
                />
                  </Field>
                  <Button
                      icon="send"
                      disabled={busy || !responseText.trim()}
                      onClick={() =>
                          run(
                              () => institutionApi.submitResponse(id, responseText.trim()),
                              "Tanggapan awal berhasil dikirim. Silakan kirim konfirmasi kedua setelah perbaikan selesai."
                          )
                      }
                  >
                    Kirim Tanggapan Awal
                  </Button>
                </Card>
            )}

            {needsSecondConfirmation && (
                <>
                  <Card className="flex flex-col gap-3">
                    <h2 className="font-title text-title-md text-navy">
                      Unggah Bukti Penyelesaian (Wajib)
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Foto atau dokumen bukti perbaikan wajib dilampirkan sebelum konfirmasi penyelesaian
                      bisa dikirim, supaya klaim "sudah diperbaiki" selalu didukung bukti nyata di lapangan.
                    </p>
                    <label className="rounded-lg border-2 border-dashed border-teal bg-light-secondary-container/40 p-4 flex flex-col items-center text-center gap-2 cursor-pointer">
                      <Icon name="upload_file" className="text-headline-sm text-teal" />
                      <span className="font-body text-body-sm text-charcoal">
                    {busy ? "Mengunggah..." : "Pilih foto atau dokumen bukti perbaikan (maks 5MB)"}
                  </span>
                      <input
                          type="file"
                          accept="image/jpeg,image/png,application/pdf"
                          className="hidden"
                          disabled={busy}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadEvidence(f);
                            e.target.value = "";
                          }}
                      />
                    </label>
                    {followUpEvidenceId ? (
                        <p className="font-body text-body-sm text-status-teal-text">
                          Bukti terakhir diunggah siap dilampirkan pada konfirmasi di bawah.
                        </p>
                    ) : (
                        <p className="font-body text-body-sm text-status-amber-text">
                          Belum ada bukti diunggah. Konfirmasi penyelesaian di bawah baru bisa dikirim setelah
                          ada bukti.
                        </p>
                    )}
                  </Card>

                  <Card className="flex flex-col gap-3 border-teal/40">
                    <h2 className="font-headline text-headline-sm text-navy">
                      2. Konfirmasi Penyelesaian Perbaikan
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Kirim konfirmasi kedua ini setelah perbaikan selesai agar reviewer dapat memverifikasi dan mempublikasikan hasilnya.
                    </p>
                    <Field label="Laporan Hasil Perbaikan">
                  <textarea
                      rows={3}
                      value={correctiveDescription}
                      onChange={(e) => setCorrectiveDescription(e.target.value)}
                      className={textareaClass}
                      placeholder="Jelaskan bahwa perbaikan telah selesai dikerjakan beserta detailnya..."
                  />
                    </Field>
                    <Field label="Total Biaya Pengeluaran (Rp)">
                      <input
                          type="number"
                          min={0}
                          value={actualCost}
                          onChange={(e) => setActualCost(e.target.value)}
                          placeholder="Contoh: 45000000"
                          className={inputClass}
                      />
                    </Field>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Biaya ini akan mengurangi sisa anggaran proyek dan ditampilkan sebagai laporan realisasi
                      dana publik setelah disetujui reviewer.
                    </p>
                    <Button
                        icon="task_alt"
                        disabled={
                            busy ||
                            !correctiveDescription.trim() ||
                            !followUpEvidenceId ||
                            !actualCost.trim() ||
                            Number(actualCost) < 0 ||
                            Number.isNaN(Number(actualCost))
                        }
                        onClick={() =>
                            run(
                                () =>
                                    institutionApi.submitCorrectiveAction(
                                        id,
                                        correctiveDescription.trim(),
                                        Number(actualCost),
                                        followUpEvidenceId
                                    ),
                                "Konfirmasi penyelesaian berhasil dikirim ke reviewer."
                            )
                        }
                    >
                      Konfirmasi Sudah Diperbaiki
                    </Button>
                  </Card>
                </>
            )}

            {status === "IN_REVIEW" && resolutions.length > 0 && (
                <Card className="flex items-center gap-3 bg-status-purple-bg border-none">
                  <Icon name="hourglass_top" className="text-title-md text-status-purple-text shrink-0" />
                  <p className="font-body text-body-sm text-status-purple-text">
                    Konfirmasi penyelesaian sudah diterima. Kasus sedang ditinjau oleh reviewer untuk keputusan publikasi.
                  </p>
                </Card>
            )}

            {status === "CLOSED" && caseInfo.closureReason && (
                <Card className="flex items-start gap-3 bg-status-green-bg border-none">
                  <Icon name="task_alt" className="text-title-md text-status-green-text shrink-0" />
                  <p className="font-body text-body-sm text-status-green-text">{caseInfo.closureReason}</p>
                </Card>
            )}
          </aside>

          {/* ============ LEFT: read content (evidence, history, timeline) ============ */}
          <div className="order-2 lg:order-1 lg:col-span-7 flex flex-col gap-6 min-w-0">
            {evidences.length > 0 && (
                <section className="flex flex-col gap-3">
                  <h2 className="font-headline text-headline-sm text-navy">Bukti ({evidences.length})</h2>
                  {evidences.map((ev) => {
                    const fileUrl = publicApi.evidenceFileUrl(caseInfo.id, ev.id);
                    const isImage = ev.fileType.startsWith("image/");
                    return (
                      <Card key={ev.id} className="flex flex-col gap-2">
                        {isImage ? (
                            <a
                                href={fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block rounded-lg overflow-hidden bg-light-surface-container border border-soft-gray aspect-video max-h-56"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                  src={fileUrl}
                                  alt={ev.description || ev.fileName}
                                  className="w-full h-full object-cover hover:scale-105 transition-transform"
                              />
                            </a>
                        ) : (
                            <a
                                href={fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-lg bg-light-surface-container border border-soft-gray aspect-video flex flex-col items-center justify-center gap-1.5 text-teal hover:bg-light-secondary-container/40 transition-colors"
                            >
                              <Icon name="picture_as_pdf" className="text-headline-md" />
                              <span className="font-label text-label-sm">Buka Dokumen PDF</span>
                            </a>
                        )}
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <Icon name="description" className="text-title-md text-teal shrink-0" />
                            <span className="font-title text-title-md text-navy truncate">{ev.fileName}</span>
                          </div>
                          <PublicationBadge status={ev.publicationStatus} />
                        </div>
                        <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface-variant">
                          <span>{ev.evidenceSource}</span>
                          <span>{formatBytes(ev.fileSize)}</span>
                        </div>
                      </Card>
                    );
                  })}
                </section>
            )}

            {institutionResponses.length > 0 && (
                <section className="flex flex-col gap-3">
                  <h2 className="font-headline text-headline-sm text-navy">Tanggapan Awal Institusi</h2>
                  {institutionResponses.map((r) => (
                      <Card key={r.id} className="flex flex-col gap-1">
                        <p className="font-body text-body-md text-charcoal">{r.responseText}</p>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                    {formatDateTime(r.submittedAt)}
                  </span>
                      </Card>
                  ))}
                </section>
            )}

            {resolutions.length > 0 && (
                <section className="flex flex-col gap-3">
                  <h2 className="font-headline text-headline-sm text-navy">Konfirmasi Penyelesaian</h2>
                  {resolutions.map((r) => (
                      <Card key={r.id} className="flex flex-col gap-1">
                        <p className="font-body text-body-md text-charcoal">{r.description}</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="font-body text-body-sm text-light-on-surface-variant">
                            {formatDateTime(r.submittedAt)}
                          </span>
                          {r.actualCost != null && (
                              <span className="font-label text-label-sm text-teal tabular-nums">
                                Biaya: {formatCurrency(r.actualCost)}
                              </span>
                          )}
                        </div>
                      </Card>
                  ))}
                </section>
            )}

            <section className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-navy">Linimasa Kasus</h2>
              <ol className="flex flex-col">
                {events.map((ev, i) => (
                    <li key={ev.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                    <span className="w-9 h-9 rounded-full bg-status-teal-bg text-status-teal-text flex items-center justify-center shrink-0">
                      <Icon name={EVENT_ICON[ev.eventType] ?? "circle"} className="text-title-md" />
                    </span>
                        {i < events.length - 1 && <span className="w-px flex-1 bg-light-outline" />}
                      </div>
                      <div className="pb-6 min-w-0">
                        <p className="font-title text-title-md text-navy">{ev.description}</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {formatDateTime(ev.createdAt)}
                        </p>
                      </div>
                    </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </div>
  );
}

export default function InstitutionCasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
      <RoleGuard allow={["INSTITUTION"]}>
        <InstitutionCaseDetail id={id} />
      </RoleGuard>
  );
}