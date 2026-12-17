"use client";

import { NotifyReporterCard } from "@/components/notify-reporter-card";
import { CaseLocationCard } from "@/components/map/case-location-card";
import { useEffect, useState } from "react";
import { use } from "react";
import Link from "next/link";
import { RoleGuard } from "@/components/role-guard";
import { reviewerApi, publicApi, ApiError } from "@/lib/api";
import type { ClosureOutcome, FullCaseWorkspaceResponse } from "@/types/api";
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
import { formatBytes, formatDateTime } from "@/lib/format";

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

const OUTCOMES: { value: ClosureOutcome; label: string }[] = [
  { value: "RESOLVED_WITH_EVIDENCE", label: "Terselesaikan dengan Bukti" },
  { value: "RESOLVED_WITH_LIMITATIONS", label: "Terselesaikan dengan Keterbatasan" },
  { value: "INSUFFICIENT_EVIDENCE", label: "Bukti Tidak Memadai" },
];

type ActionTab = "PRIMARY" | "INFO" | "PUBLICATION" | "CLOSE";

function ReviewerWorkspace({ id }: { id: string }) {
  const [data, setData] = useState<FullCaseWorkspaceResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [activeTab, setActiveTab] = useState<ActionTab>("PRIMARY");

  // form state
  const [forwardNotes, setForwardNotes] = useState("");
  const [infoRequestText, setInfoRequestText] = useState("");
  const [assessment, setAssessment] = useState("");
  const [findings, setFindings] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [correctionReason, setCorrectionReason] = useState("");
  const [closeOutcome, setCloseOutcome] = useState<ClosureOutcome>("RESOLVED_WITH_EVIDENCE");
  const [closeReason, setCloseReason] = useState("");
  const [pubReason, setPubReason] = useState("");

  function load() {
    reviewerApi
        .getCase(id)
        .then((res) => {
          setData(res);
          if (res.caseInfo.status === "CLOSED") {
            setActiveTab("PUBLICATION");
          } else {
            setActiveTab("PRIMARY");
          }
        })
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

  if (error && !data) return <ErrorBanner message={error} />;
  if (!data) return <LoadingState label="Memuat ruang kerja kasus..." />;

  const {
    caseInfo,
    evidences,
    informationRequests,
    institutionResponses,
    reviews,
    resolutions,
    events,
  } = data;
  const status = caseInfo.status;

  // Institusi sudah kirim tanggapan awal (jadwal), namun belum kirim konfirmasi selesai perbaikan
  const waitingInstitutionSecondFeedback =
      status === "IN_REVIEW" && institutionResponses.length > 0 && resolutions.length === 0;

  // Tombol publikasi muncul setelah institusi mengirim konfirmasi kedua (atau jika kasus ditinjau langsung / sudah ditutup)
  const canDecidePublication =
      resolutions.length > 0 ||
      status === "CLOSED" ||
      (status === "IN_REVIEW" && institutionResponses.length === 0);

  const pendingPublicationCount =
      evidences.filter((ev) => ev.publicationStatus === "PENDING").length +
      institutionResponses.filter((r) => r.publicationStatus === "PENDING").length +
      resolutions.filter((r) => r.publicationStatus === "PENDING").length;

  const canRequestInfo =
      (status === "SCREENING" || (status === "IN_REVIEW" && !waitingInstitutionSecondFeedback)) &&
      informationRequests.length === 0;

  const showActionTabs =
      status === "SCREENING" ||
      (status === "IN_REVIEW" && !waitingInstitutionSecondFeedback) ||
      status === "CLOSED";

  const tabs: { key: ActionTab; label: string; icon: string }[] = [];
  if (status === "SCREENING") {
    tabs.push({ key: "PRIMARY", label: "Screening & Teruskan", icon: "fact_check" });
    if (canRequestInfo) tabs.push({ key: "INFO", label: "Minta Info Pelapor", icon: "help" });
    tabs.push({ key: "CLOSE", label: "Tutup Kasus", icon: "task_alt" });
  } else if (status === "IN_REVIEW" && !waitingInstitutionSecondFeedback) {
    tabs.push({ key: "PRIMARY", label: "Penilaian & Koreksi", icon: "rate_review" });
    if (canRequestInfo) tabs.push({ key: "INFO", label: "Minta Info Pelapor", icon: "help" });
    if (canDecidePublication) tabs.push({ key: "PUBLICATION", label: "Publikasi", icon: "public" });
    tabs.push({ key: "CLOSE", label: "Tutup Kasus", icon: "task_alt" });
  } else if (status === "CLOSED" && canDecidePublication) {
    tabs.push({ key: "PUBLICATION", label: "Keputusan Publikasi", icon: "public" });
  }

  const currentTab = tabs.some((t) => t.key === activeTab)
      ? activeTab
      : tabs[0]?.key ?? "PRIMARY";

  return (
      <div className="flex flex-col gap-6 max-w-4xl mx-auto">


        {/* Header Kasus */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
            {caseInfo.caseNumber}
          </span>
            <CaseStatusBadge status={status} forwarded={caseInfo.forwarded} />
            <PublicationBadge status={caseInfo.publicationStatus} />
            {caseInfo.outcome && <OutcomeBadge outcome={caseInfo.outcome} />}
          </div>
          <PageHeader title={caseInfo.title} subtitle={caseInfo.description} />
        </div>

        {error && <ErrorBanner message={error} />}
        {notice && <SuccessBanner message={notice} />}

        {/* Banner Status Menunggu */}
        {status === "WAITING_INSTITUTION" && (
            <Card className="flex items-center gap-3 bg-status-blue-bg border-none">
              <Icon name="hourglass_top" className="text-title-md text-status-blue-text shrink-0" />
              <p className="font-body text-body-sm text-status-blue-text">
                Menunggu tanggapan awal dari institusi penanggung jawab.
              </p>
            </Card>
        )}

        {waitingInstitutionSecondFeedback && (
            <Card className="flex items-start gap-3 bg-status-amber-bg border-none">
              <Icon name="hourglass_top" className="text-title-md text-status-amber-text shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <p className="font-label text-label-md text-status-amber-text">
                  Menunggu Konfirmasi Penyelesaian Institusi
                </p>
                <p className="font-body text-body-sm text-status-amber-text">
                  Institusi telah mengirim tanggapan awal. Tombol publikasi dan penutupan kasus akan terbuka setelah institusi mengirim konfirmasi kedua bahwa perbaikan sudah selesai.
                </p>
              </div>
            </Card>
        )}

        {status === "CORRECTION" && (
            <Card className="flex items-center gap-3 bg-status-amber-bg border-none">
              <Icon name="hourglass_top" className="text-title-md text-status-amber-text shrink-0" />
              <p className="font-body text-body-sm text-status-amber-text">
                Menunggu tindakan korektif dan bukti tindak lanjut dari institusi.
              </p>
            </Card>
        )}

        {(institutionResponses.length > 0 || resolutions.length > 0) && (
          <NotifyReporterCard
            caseInfo={caseInfo}
            institutionResponses={institutionResponses}
            resolutions={resolutions}
          />
        )}

        <CaseLocationCard
              latitude={caseInfo.latitude}
              longitude={caseInfo.longitude}
              locationText={caseInfo.locationText}
              caseNumber={caseInfo.caseNumber}
            />

        {/* Panel Aksi Ringkas (Tabbed Card) */}
        {showActionTabs && tabs.length > 0 && (
            <Card className="flex flex-col gap-5">
              <div className="flex items-center gap-2 flex-wrap border-b border-light-outline-variant pb-3">
                {tabs.map((tab) => {
                  const isActive = currentTab === tab.key;
                  return (
                      <button
                          key={tab.key}
                          type="button"
                          onClick={() => setActiveTab(tab.key)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-label text-label-sm transition-colors cursor-pointer ${
                              isActive
                                  ? "bg-teal text-white shadow-sm"
                                  : "bg-light-surface-container text-navy hover:bg-light-secondary-container/60"
                          }`}
                      >
                        <Icon name={tab.icon} className="text-body-md" />
                        <span>{tab.label}</span>
                      </button>
                  );
                })}
              </div>

              {/* TAB 1: SCREENING & TERUSKAN (Status SCREENING) */}
              {status === "SCREENING" && currentTab === "PRIMARY" && (
                  <div className="flex flex-col gap-4">
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Laporan yang sudah lengkap diteruskan ke institusi/dinas penanggung jawab untuk
                      ditindaklanjuti di lapangan.
                    </p>
                    <div className="flex flex-col gap-3 rounded-xl border-2 border-teal bg-status-teal-bg/30 p-4 max-w-xl">
                      <span className="self-start inline-flex items-center rounded-full bg-teal text-white px-2.5 py-0.5 font-label text-label-sm">
                        Jalur Umum
                      </span>
                      <h2 className="font-title text-title-md text-navy">Teruskan ke Institusi</h2>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Laporan sudah lengkap dan perlu ditindaklanjuti langsung oleh dinas/institusi
                        penanggung jawab di lapangan.
                      </p>
                      <Field label="Catatan untuk Institusi">
                    <textarea
                        rows={3}
                        value={forwardNotes}
                        onChange={(e) => setForwardNotes(e.target.value)}
                        className={textareaClass}
                        placeholder="Arahan tindak lanjut untuk dinas/institusi terkait..."
                    />
                      </Field>
                      <div className="mt-auto">
                        <Button
                            icon="send"
                            disabled={busy || !forwardNotes.trim()}
                            onClick={() =>
                                run(
                                    () => reviewerApi.forward(id, forwardNotes.trim()),
                                    "Kasus diteruskan ke institusi."
                                )
                            }
                        >
                          Teruskan ke Institusi
                        </Button>
                      </div>
                    </div>
                  </div>
              )}

              {/* TAB 1: PENILAIAN & KOREKSI (Status IN_REVIEW) */}
              {status === "IN_REVIEW" &&
                  !waitingInstitutionSecondFeedback &&
                  currentTab === "PRIMARY" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex flex-col gap-3">
                          <h2 className="font-title text-title-md text-navy">
                            Catat Penilaian (Assessment)
                          </h2>
                          <Field label="Penilaian">
                    <textarea
                        rows={2}
                        value={assessment}
                        onChange={(e) => setAssessment(e.target.value)}
                        className={textareaClass}
                    />
                          </Field>
                          <Field label="Temuan">
                    <textarea
                        rows={2}
                        value={findings}
                        onChange={(e) => setFindings(e.target.value)}
                        className={textareaClass}
                    />
                          </Field>
                          <Field label="Rekomendasi (opsional)">
                            <input
                                value={recommendation}
                                onChange={(e) => setRecommendation(e.target.value)}
                                className={inputClass}
                            />
                          </Field>
                          <Button
                              icon="rate_review"
                              disabled={busy || !assessment.trim() || !findings.trim()}
                              onClick={() =>
                                  run(
                                      () =>
                                          reviewerApi.assessment(
                                              id,
                                              assessment.trim(),
                                              findings.trim(),
                                              recommendation.trim() || undefined
                                          ),
                                      "Penilaian tersimpan."
                                  )
                              }
                          >
                            Simpan Penilaian
                          </Button>
                        </div>

                        <div className="flex flex-col gap-3 md:border-l md:border-light-outline-variant md:pl-6">
                          <h2 className="font-title text-title-md text-navy">
                            Minta Tindakan Korektif
                          </h2>
                          <Field label="Alasan Permintaan Tindakan Korektif">
                    <textarea
                        rows={4}
                        value={correctionReason}
                        onChange={(e) => setCorrectionReason(e.target.value)}
                        className={textareaClass}
                        placeholder="Jelaskan perbaikan tambahan yang masih diperlukan..."
                    />
                          </Field>
                          <div className="mt-auto">
                            <Button
                                variant="secondary"
                                icon="build"
                                disabled={busy || !correctionReason.trim()}
                                onClick={() =>
                                    run(
                                        () => reviewerApi.requestCorrection(id, correctionReason.trim()),
                                        "Permintaan tindakan korektif terkirim ke institusi."
                                    )
                                }
                            >
                              Minta Tindakan Korektif
                            </Button>
                          </div>
                        </div>
                      </div>
                  )}

              {/* TAB: MINTA INFO PELAPOR */}
              {currentTab === "INFO" && canRequestInfo && (
                  <div className="flex flex-col gap-3 max-w-xl">
                    <div>
                      <h2 className="font-title text-title-md text-navy">Minta Informasi Tambahan</h2>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Hanya dapat dikirim maksimal 1 kali kepada pelapor.
                      </p>
                    </div>
                    <Field label="Pertanyaan untuk Pelapor">
                <textarea
                    rows={3}
                    value={infoRequestText}
                    onChange={(e) => setInfoRequestText(e.target.value)}
                    className={textareaClass}
                    placeholder="Informasi apa yang perlu dilengkapi pelapor?"
                />
                    </Field>
                    <div>
                      <Button
                          variant="secondary"
                          icon="help"
                          disabled={busy || !infoRequestText.trim()}
                          onClick={() =>
                              run(
                                  () => reviewerApi.requestInformation(id, infoRequestText.trim()),
                                  "Permintaan informasi terkirim ke pelapor."
                              )
                          }
                      >
                        Kirim Permintaan Informasi
                      </Button>
                    </div>
                  </div>
              )}

              {/* TAB: KEPUTUSAN PUBLIKASI */}
              {currentTab === "PUBLICATION" && canDecidePublication && (
                  <div className="flex flex-col gap-3 max-w-xl">
                    {pendingPublicationCount > 0 && (
                        <Card className="flex flex-col gap-2.5 bg-light-surface-container-low">
                          <div className="flex items-center gap-2">
                            <Icon name="playlist_add_check" className="text-title-md text-teal shrink-0" />
                            <h3 className="font-title text-title-sm text-navy">
                              {pendingPublicationCount} item bukti/tanggapan/resolusi menunggu keputusan
                            </h3>
                          </div>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            Daripada menyetujui satu per satu di bawah, Anda bisa menyetujui semua item yang
                            masih berstatus &quot;Menunggu&quot; sekaligus dengan alasan yang sama.
                          </p>
                          <div className="flex gap-3 flex-wrap">
                            <Button
                                variant="secondary"
                                icon="done_all"
                                disabled={busy || !pubReason.trim()}
                                onClick={() =>
                                    run(
                                        () => Promise.all([
                                          ...evidences
                                              .filter((ev) => ev.publicationStatus === "PENDING")
                                              .map((ev) => reviewerApi.evidencePublicationDecision(ev.id, "APPROVED", pubReason.trim())),
                                          ...institutionResponses
                                              .filter((r) => r.publicationStatus === "PENDING")
                                              .map((r) => reviewerApi.responsePublicationDecision(r.id, "APPROVED", pubReason.trim())),
                                          ...resolutions
                                              .filter((r) => r.publicationStatus === "PENDING")
                                              .map((r) => reviewerApi.resolutionPublicationDecision(r.id, "APPROVED", pubReason.trim())),
                                        ]),
                                        "Semua item yang menunggu telah disetujui untuk publikasi."
                                    )
                                }
                            >
                              Setujui Semua ({pendingPublicationCount})
                            </Button>
                          </div>
                          {!pubReason.trim() && (
                              <p className="font-body text-body-sm text-status-amber-text">
                                Isi &quot;Alasan Keputusan&quot; di bawah dulu untuk mengaktifkan tombol ini.
                              </p>
                          )}
                        </Card>
                    )}
                    <h2 className="font-title text-title-md text-navy">Keputusan Publikasi Kasus</h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Ini adalah keputusan untuk ringkasan kasus di halaman publik secara keseluruhan.
                      Keputusan ini terpisah dari status publikasi tiap bukti foto, tanggapan institusi,
                      dan konfirmasi penyelesaian — tiap item itu punya tombol Setujui/Tolak sendiri di
                      bagiannya masing-masing di bawah.
                    </p>
                    <Field label="Alasan Keputusan">
                <textarea
                    rows={3}
                    value={pubReason}
                    onChange={(e) => setPubReason(e.target.value)}
                    className={textareaClass}
                    placeholder="Tuliskan alasan persetujuan atau penolakan publikasi..."
                />
                    </Field>
                    <div className="flex gap-3 flex-wrap">
                      <Button
                          variant="secondary"
                          icon="public"
                          disabled={busy || !pubReason.trim()}
                          onClick={() =>
                              run(
                                  () => reviewerApi.casePublicationDecision(id, "APPROVED", pubReason.trim()),
                                  "Kasus disetujui untuk publikasi."
                              )
                          }
                      >
                        Setujui Publikasi
                      </Button>
                      <Button
                          variant="danger"
                          icon="visibility_off"
                          disabled={busy || !pubReason.trim()}
                          onClick={() =>
                              run(
                                  () => reviewerApi.casePublicationDecision(id, "REJECTED", pubReason.trim()),
                                  "Publikasi kasus ditolak."
                              )
                          }
                      >
                        Tolak Publikasi
                      </Button>
                    </div>
                  </div>
              )}

              {/* TAB: TUTUP KASUS */}
              {currentTab === "CLOSE" && (
                  <div className="flex flex-col gap-3 max-w-xl">
                    <h2 className="font-title text-title-md text-navy">
                      {status === "SCREENING"
                          ? "Tutup Langsung (Duplikat / Tidak Valid)"
                          : "Tutup Kasus"}
                    </h2>
                    <Field label="Hasil Penutupan">
                      <select
                          value={closeOutcome}
                          onChange={(e) => setCloseOutcome(e.target.value as ClosureOutcome)}
                          className={inputClass}
                      >
                        {OUTCOMES.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Alasan Penutupan">
                <textarea
                    rows={3}
                    value={closeReason}
                    onChange={(e) => setCloseReason(e.target.value)}
                    className={textareaClass}
                    placeholder="Jelaskan dasar penutupan kasus ini..."
                />
                    </Field>
                    <div>
                      <Button
                          variant="danger"
                          icon="task_alt"
                          disabled={busy || !closeReason.trim()}
                          onClick={() =>
                              run(
                                  () => reviewerApi.close(id, closeOutcome, closeReason.trim()),
                                  "Kasus berhasil ditutup."
                              )
                          }
                      >
                        Tutup Kasus
                      </Button>
                    </div>
                  </div>
              )}
            </Card>
        )}

        {/* ============ KONTEN DETAIL KASUS ============ */}
        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm text-navy">Bukti ({evidences.length})</h2>
          {evidences.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Belum ada bukti yang diunggah untuk kasus ini.
              </p>
          ) : (
              <div className="grid gap-3 sm:grid-cols-2">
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
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <Icon name="description" className="text-title-md text-teal shrink-0" />
                          <span className="font-title text-title-md text-navy truncate">
                      {ev.fileName}
                    </span>
                        </div>
                        <PublicationBadge status={ev.publicationStatus} />
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {ev.description ?? "Tidak ada deskripsi."}
                      </p>
                      <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface-variant">
                        <span>{ev.evidenceSource}</span>
                        <span>{formatBytes(ev.fileSize)}</span>
                      </div>
                      {canDecidePublication && ev.publicationStatus === "PENDING" && (
                          <div className="flex gap-2 pt-2 border-t border-light-outline-variant">
                            <Button
                                variant="secondary"
                                className="!min-h-10 !py-2"
                                disabled={busy}
                                onClick={() =>
                                    run(
                                        () =>
                                            reviewerApi.evidencePublicationDecision(
                                                ev.id,
                                                "APPROVED",
                                                "Bukti relevan dan layak dipublikasikan."
                                            ),
                                        "Bukti disetujui untuk publikasi."
                                    )
                                }
                            >
                              Setujui
                            </Button>
                            <Button
                                variant="danger"
                                className="!min-h-10 !py-2"
                                disabled={busy}
                                onClick={() =>
                                    run(
                                        () =>
                                            reviewerApi.evidencePublicationDecision(
                                                ev.id,
                                                "REJECTED",
                                                "Bukti tidak memenuhi kriteria publikasi."
                                            ),
                                        "Publikasi bukti ditolak."
                                    )
                                }
                            >
                              Tolak
                            </Button>
                          </div>
                      )}
                    </Card>
                  );
                })}
              </div>
          )}
        </section>

        {informationRequests.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-navy">Permintaan Informasi</h2>
              {informationRequests.map(({ request: r }) => (
                  <Card key={r.id} className="flex flex-col gap-1">
                    <p className="font-body text-body-md text-charcoal">{r.requestText}</p>
                    {r.responseText && (
                        <p className="font-body text-body-sm text-status-teal-text bg-status-teal-bg rounded-lg px-3 py-2 mt-1">
                          {r.responseText}
                        </p>
                    )}
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                {r.status === "PENDING" ? "Menunggu jawaban" : "Sudah dijawab"}
              </span>
                  </Card>
              ))}
            </section>
        )}

        {institutionResponses.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-navy">Tanggapan Awal Institusi</h2>
              {institutionResponses.map((r) => (
                  <Card key={r.id} className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-body text-body-md text-charcoal">{r.responseText}</p>
                      <PublicationBadge status={r.publicationStatus} />
                    </div>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                {formatDateTime(r.submittedAt)}
              </span>
                    {canDecidePublication && r.publicationStatus === "PENDING" && (
                        <div className="flex gap-2 pt-2 border-t border-light-outline-variant">
                          <Button
                              variant="secondary"
                              className="!min-h-10 !py-2"
                              disabled={busy}
                              onClick={() =>
                                  run(
                                      () =>
                                          reviewerApi.responsePublicationDecision(
                                              r.id,
                                              "APPROVED",
                                              "Tanggapan institusi layak dipublikasikan."
                                          ),
                                      "Tanggapan institusi disetujui untuk publikasi."
                                  )
                              }
                          >
                            Setujui Publikasi
                          </Button>
                          <Button
                              variant="danger"
                              className="!min-h-10 !py-2"
                              disabled={busy}
                              onClick={() =>
                                  run(
                                      () =>
                                          reviewerApi.responsePublicationDecision(
                                              r.id,
                                              "REJECTED",
                                              "Tanggapan institusi ditolak untuk publikasi."
                                          ),
                                      "Publikasi tanggapan ditolak."
                                  )
                              }
                          >
                            Tolak
                          </Button>
                        </div>
                    )}
                  </Card>
              ))}
            </section>
        )}

        {resolutions.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-navy">
                Konfirmasi Penyelesaian Institusi
              </h2>
              {resolutions.map((r) => (
                  <Card key={r.id} className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-body text-body-md text-charcoal">{r.description}</p>
                      <PublicationBadge status={r.publicationStatus} />
                    </div>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                {formatDateTime(r.submittedAt)}
              </span>
                    {canDecidePublication && r.publicationStatus === "PENDING" && (
                        <div className="flex gap-2 pt-2 border-t border-light-outline-variant">
                          <Button
                              variant="secondary"
                              className="!min-h-10 !py-2"
                              disabled={busy}
                              onClick={() =>
                                  run(
                                      () =>
                                          reviewerApi.resolutionPublicationDecision(
                                              r.id,
                                              "APPROVED",
                                              "Laporan tindak lanjut layak dipublikasikan."
                                          ),
                                      "Konfirmasi penyelesaian disetujui untuk publikasi."
                                  )
                              }
                          >
                            Setujui Publikasi
                          </Button>
                          <Button
                              variant="danger"
                              className="!min-h-10 !py-2"
                              disabled={busy}
                              onClick={() =>
                                  run(
                                      () =>
                                          reviewerApi.resolutionPublicationDecision(
                                              r.id,
                                              "REJECTED",
                                              "Laporan tindak lanjut ditolak untuk publikasi."
                                          ),
                                      "Publikasi konfirmasi ditolak."
                                  )
                              }
                          >
                            Tolak
                          </Button>
                        </div>
                    )}
                  </Card>
              ))}
            </section>
        )}

        {reviews.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-navy">Riwayat Peninjauan</h2>
              {reviews.map((r) => (
                  <Card key={r.id} className="flex flex-col gap-1">
                    <p className="font-title text-title-md text-navy">{r.assessment}</p>
                    <p className="font-body text-body-sm text-charcoal">{r.findings}</p>
                    {r.recommendation && (
                        <p className="font-body text-body-sm text-light-on-surface-variant italic">
                          Rekomendasi: {r.recommendation}
                        </p>
                    )}
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                {formatDateTime(r.createdAt)}
              </span>
                  </Card>
              ))}
            </section>
        )}

        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm text-navy">Linimasa Lengkap</h2>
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
                      {ev.visibility === "PRIVATE" ? "Internal · " : "Publik · "}
                      {formatDateTime(ev.createdAt)}
                    </p>
                  </div>
                </li>
            ))}
          </ol>
        </section>
      </div>
  );
}

export default function ReviewerCasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
      <RoleGuard allow={["REVIEWER"]}>
        <ReviewerWorkspace id={id} />
      </RoleGuard>
  );
}