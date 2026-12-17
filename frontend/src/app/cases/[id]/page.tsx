"use client";

import { CaseLocationCard } from "@/components/map/case-location-card";
import { useEffect, useState } from "react";
import { use } from "react";
import { RoleGuard } from "@/components/role-guard";
import { citizenApi, publicApi, ApiError } from "@/lib/api";
import type { CitizenCaseDetailResponse } from "@/types/api";
import {
  Button,
  Card,
  ErrorBanner,
  Icon,
  LoadingState,
  PageHeader,
  SuccessBanner,
  textareaClass,
} from "@/components/ui";
import { CaseStatusBadge, OutcomeBadge, PublicationBadge, caseStatusHint } from "@/components/badges";
import { formatDateTime } from "@/lib/format";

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

function CitizenCaseDetail({ id }: { id: string }) {
  const [data, setData] = useState<CitizenCaseDetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [justAnswered, setJustAnswered] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function load() {
    citizenApi
        .getCase(id)
        .then(setData)
        .catch((e) => setError(e.message ?? "Kasus tidak ditemukan."));
  }

  useEffect(load, [id]);

  async function handleAnswer() {
    if (!answer.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await citizenApi.submitAdditionalInfo(id, answer.trim());
      setJustAnswered(true);
      setAnswer("");
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Gagal mengirim jawaban.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpload(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      setError(`Foto "${file.name}" melebihi 5MB dan tidak diunggah. Kompres atau pilih foto lain.`);
      return;
    }
    setUploading(true);
    setUploadMsg(null);
    setError(null);
    try {
      await citizenApi.uploadEvidence(id, file);
      setUploadMsg("Bukti tambahan berhasil diunggah.");
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Gagal mengunggah bukti.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteEvidence(evidenceId: string, fileName: string) {
    if (!window.confirm(`Hapus foto bukti "${fileName}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    setDeletingId(evidenceId);
    setError(null);
    try {
      await citizenApi.deleteEvidence(id, evidenceId);
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Gagal menghapus foto bukti.");
    } finally {
      setDeletingId(null);
    }
  }

  if (error && !data) return <ErrorBanner message={error} />;
  if (!data) return <LoadingState label="Memuat detail kasus..." />;

  const { caseInfo, evidences = [], informationRequests, events } = data;
  const pendingRequest = informationRequests.find((r) => r.status === "PENDING");

  return (
      <div className="flex flex-col gap-6 max-w-6xl mx-auto">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
            {caseInfo.caseNumber}
          </span>
            <CaseStatusBadge status={caseInfo.status} forwarded={caseInfo.forwarded} />
            {caseInfo.outcome && <OutcomeBadge outcome={caseInfo.outcome} />}
          </div>
          <PageHeader title={caseInfo.title} subtitle={caseInfo.description} />
        </div>

        {error && <ErrorBanner message={error} />}

        {caseInfo.status !== "NEEDS_INFO" && (
            <div className="flex items-start gap-3 rounded-md border border-light-outline-variant bg-accent-soft px-4 py-3">
              <Icon name="info" className="text-title-md text-accent shrink-0 mt-0.5" />
              <p className="font-body text-body-md text-light-primary">
                <span className="font-label text-label-md">Status saat ini: </span>
                {caseStatusHint(caseInfo.status, caseInfo.forwarded).text}
              </p>
            </div>
        )}

        {caseInfo.forwarded && caseInfo.institutionName && (
            <div className="flex items-center gap-3 rounded-md border border-light-outline-variant bg-light-surface-container px-4 py-3">
              <Icon name="account_balance" className="text-title-md text-teal shrink-0" />
              <p className="font-body text-body-md text-charcoal">
                <span className="font-label text-label-md">Ditangani oleh: </span>
                {caseInfo.institutionName}
              </p>
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ============ RIGHT: sticky action panel ============ */}
          <aside className="order-1 lg:order-2 lg:col-span-5 flex flex-col gap-5 lg:sticky lg:top-8">
          <CaseLocationCard
              latitude={caseInfo.latitude}
              longitude={caseInfo.longitude}
              locationText={caseInfo.locationText}
              caseNumber={caseInfo.caseNumber}
            />

            {caseInfo.status === "NEEDS_INFO" && pendingRequest && (
                <Card className="flex flex-col gap-3 border-status-amber-text">
                  <div className="flex items-start gap-2">
                    <Icon name="help" className="text-title-md text-status-amber-text shrink-0" />
                    <div>
                      <p className="font-label text-label-md text-status-amber-text">
                        Reviewer Meminta Informasi Tambahan
                      </p>
                      <p className="font-body text-body-md text-charcoal">{pendingRequest.requestText}</p>
                    </div>
                  </div>

                  {justAnswered ? (
                      <SuccessBanner message="Jawaban Anda berhasil dikirim. Kasus akan ditinjau kembali oleh reviewer." />
                  ) : (
                      <div className="flex flex-col gap-3">
                  <textarea
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder="Tuliskan informasi tambahan yang diminta..."
                      rows={3}
                      className={textareaClass}
                  />
                        <Button
                            icon="send"
                            disabled={!answer.trim() || submitting}
                            onClick={handleAnswer}
                        >
                          {submitting ? "Mengirim..." : "Kirim Jawaban"}
                        </Button>
                      </div>
                  )}
                </Card>
            )}

            <Card className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-navy">Unggah Bukti Tambahan</h2>
              </div>
              {uploadMsg && <SuccessBanner message={uploadMsg} />}
              <label className="rounded-lg border-2 border-dashed border-teal bg-light-secondary-container/40 p-4 flex flex-col items-center text-center gap-2 cursor-pointer">
                <Icon name="upload" className="text-headline-sm text-teal" />
                <span className="font-body text-body-sm text-charcoal">
                {uploading ? "Mengunggah..." : "Pilih foto atau dokumen (JPG, PNG, PDF, maks 5MB)"}
              </span>
                <input
                    type="file"
                    accept="image/jpeg,image/png,application/pdf"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUpload(f);
                      e.target.value = "";
                    }}
                />
              </label>
            </Card>
          </aside>

          {/* ============ LEFT: evidence & timeline ============ */}
          <div className="order-2 lg:order-1 lg:col-span-7 flex flex-col gap-8 min-w-0">
            {/* Daftar Bukti */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-navy">
                  Bukti Dilampirkan ({evidences.length})
                </h2>
              </div>

              {evidences.length === 0 ? (
                  <Card className="p-4">
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Belum ada file bukti yang dilampirkan pada laporan ini.
                    </p>
                  </Card>
              ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(() => {
                      const citizenEvidenceCount = evidences.filter(
                          (e) => e.evidenceSource === "CITIZEN_SUBMITTED"
                      ).length;
                      return evidences.map((ev) => {
                      const fileUrl = publicApi.evidenceFileUrl(caseInfo.id, ev.id);
                      const isImage = ev.fileType.startsWith("image/");
                      const isLastCitizenEvidence =
                          ev.evidenceSource === "CITIZEN_SUBMITTED" && citizenEvidenceCount <= 1;

                      return (
                          <Card key={ev.id} className="p-3 flex flex-col gap-2.5 overflow-hidden">
                            {isImage ? (
                                <a
                                    href={fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block rounded-lg overflow-hidden bg-light-surface-container border border-soft-gray aspect-video"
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

                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-label text-label-md text-navy truncate" title={ev.fileName}>
                                  {ev.fileName}
                                </p>
                                {ev.description && (
                                    <p className="font-body text-body-sm text-charcoal line-clamp-2">
                                      {ev.description}
                                    </p>
                                )}
                                <p className="font-mono text-[11px] text-light-on-surface-variant mt-0.5">
                                  {formatDateTime(ev.submittedAt)}
                                </p>
                              </div>
                              <PublicationBadge status={ev.publicationStatus} />
                            </div>
                            {caseInfo.status !== "CLOSED" && (
                                isLastCitizenEvidence ? (
                                    <p className="font-body text-body-sm text-light-on-surface-variant italic">
                                      Ini satu-satunya foto bukti laporan Anda, tidak dapat dihapus.
                                    </p>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => handleDeleteEvidence(ev.id, ev.fileName)}
                                        disabled={deletingId === ev.id}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-brand-red/30 bg-status-red-bg px-3 py-1.5 font-label text-label-sm text-brand-red hover:bg-brand-red hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed self-start"
                                    >
                                      <Icon name="delete" className="text-body-md" />
                                      {deletingId === ev.id ? "Menghapus..." : "Hapus Foto"}
                                    </button>
                                )
                            )}
                          </Card>
                      );
                      });
                    })()}
                  </div>
              )}
            </section>

            {/* Linimasa Kasus */}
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

export default function CaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
      <RoleGuard allow={["CITIZEN"]}>
        <CitizenCaseDetail id={id} />
      </RoleGuard>
  );
}