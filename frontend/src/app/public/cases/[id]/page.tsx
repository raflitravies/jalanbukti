"use client";

import { Reveal } from "@/components/motion";
import { CaseLocationCard } from "@/components/map/case-location-card";
import { useEffect, useState } from "react";
import { use } from "react";
import { publicApi } from "@/lib/api";
import type { PublicCaseDetailResponse, PublicEvidenceItem } from "@/types/api";
import { PageFrame } from "@/components/page-frame";
import { Card, EmptyState, ErrorBanner, Icon, LoadingState, PageHeader } from "@/components/ui";
import { CaseStatusBadge, OutcomeBadge, roleLabel } from "@/components/badges";
import { formatBytes, formatDateTime } from "@/lib/format";

const EVENT_ICON: Record<string, string> = {
  CASE_SUBMITTED: "flag",
  CASE_SCREENED: "fact_check",
  CASE_FORWARDED: "send",
  INFORMATION_REQUESTED: "help",
  ADDITIONAL_INFO_SUBMITTED: "edit_note",
  INSTITUTION_RESPONDED: "account_balance",
  CORRECTION_REQUESTED: "build",
  CORRECTIVE_ACTION_SUBMITTED: "handyman",
  CASE_CLOSED: "task_alt",
};

function PublicEvidenceCard({ caseId, ev }: { caseId: string; ev: PublicEvidenceItem }) {
  const fileUrl = publicApi.evidenceFileUrl(caseId, ev.id);
  const isImage = ev.fileType.startsWith("image/");

  return (
    <Card className="flex flex-col gap-2.5 overflow-hidden">
      {isImage ? (
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-lg overflow-hidden bg-light-surface-container border border-soft-gray aspect-video"
        >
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
      <div className="flex items-center gap-2">
        <Icon name="description" className="text-title-md text-teal shrink-0" />
        <span className="font-title text-title-md text-navy truncate">{ev.fileName}</span>
      </div>
      <p className="font-body text-body-sm text-light-on-surface-variant">
        {ev.description ?? "Tidak ada deskripsi."}
      </p>
      <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface-variant pt-2 border-t border-light-outline-variant">
        <span>{formatDateTime(ev.submittedAt)}</span>
        <span>{formatBytes(ev.fileSize)}</span>
      </div>
    </Card>
  );
}

export default function PublicCaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<PublicCaseDetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    publicApi
      .getPublicCase(id)
      .then(setData)
      .catch((e) => setError(e.message ?? "Kasus tidak ditemukan atau belum disetujui untuk publikasi."));
  }, [id]);

  if (error) {
    return (
      <PageFrame width="wide">
        <ErrorBanner message={error} />
      </PageFrame>
    );
  }

  if (!data) {
    return (
      <PageFrame width="wide">
        <LoadingState label="Memuat linimasa kasus..." />
      </PageFrame>
    );
  }

  const { caseInfo, closureReason, evidences, institutionResponses, resolutions, timeline } = data;

  const isPhoto = (ev: PublicEvidenceItem) => ev.fileType.startsWith("image/");

  const beforeAll = evidences.filter((ev) => ev.evidenceSource === "CITIZEN_SUBMITTED");
  const afterAll = evidences.filter((ev) => ev.evidenceSource === "INSTITUTION_SUBMITTED");
  const beforePhotos = beforeAll.filter(isPhoto);
  const beforeDocs = beforeAll.filter((ev) => !isPhoto(ev));
  const afterPhotos = afterAll.filter(isPhoto);
  const afterDocs = afterAll.filter((ev) => !isPhoto(ev));
  const otherEvidences = evidences.filter(
    (ev) => ev.evidenceSource !== "CITIZEN_SUBMITTED" && ev.evidenceSource !== "INSTITUTION_SUBMITTED",
  );
  const supportingDocs = [...beforeDocs, ...afterDocs];

  return (
    <PageFrame width="wide">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
            {caseInfo.caseNumber}
          </span>
          <CaseStatusBadge status={caseInfo.status} />
        </div>
        <PageHeader title={caseInfo.title} subtitle={caseInfo.description} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="order-1 lg:order-2 lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-8">
          <CaseLocationCard
            latitude={caseInfo.latitude}
            longitude={caseInfo.longitude}
            locationText={caseInfo.locationText}
            caseNumber={caseInfo.caseNumber}
          />

          <Card className="flex flex-col gap-3">
            <h2 className="font-title text-title-md text-navy">Ringkasan Kasus</h2>
            <dl className="flex flex-col gap-3 font-body text-body-sm">
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-md text-light-on-surface-variant">Item Pekerjaan</dt>
                <dd className="text-charcoal">
                  {caseInfo.workItemCode} — {caseInfo.workItemName}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-md text-light-on-surface-variant">Diajukan</dt>
                <dd className="text-charcoal">{formatDateTime(caseInfo.createdAt)}</dd>
              </div>
              {caseInfo.closedAt && (
                <div className="flex flex-col gap-0.5">
                  <dt className="font-label text-label-md text-light-on-surface-variant">Ditutup</dt>
                  <dd className="text-charcoal">{formatDateTime(caseInfo.closedAt)}</dd>
                </div>
              )}
            </dl>
          </Card>

          {closureReason && (
            <Card className="flex items-start gap-3 bg-status-green-bg border-none">
              <Icon name="task_alt" className="text-title-md text-status-green-text shrink-0" />
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-label text-label-md text-status-green-text">Hasil Penutupan:</p>
                  {caseInfo.outcome && <OutcomeBadge outcome={caseInfo.outcome} />}
                </div>
                <p className="font-body text-body-sm text-status-green-text">{closureReason}</p>
              </div>
            </Card>
          )}
        </aside>

        <div className="order-2 lg:order-1 lg:col-span-8 flex flex-col gap-6 min-w-0">
          <Reveal as="section" className="flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-navy">Linimasa Akuntabilitas</h2>
            {timeline.length === 0 ? (
              <EmptyState icon="timeline" title="Belum ada peristiwa publik tercatat" />
            ) : (
              <ol className="flex flex-col gap-0">
                {timeline.map((ev, i) => (
                  <li key={ev.id} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span className="w-9 h-9 rounded-full bg-status-teal-bg text-status-teal-text flex items-center justify-center shrink-0">
                        <Icon name={EVENT_ICON[ev.eventType] ?? "circle"} className="text-title-md" />
                      </span>
                      {i < timeline.length - 1 && <span className="w-px flex-1 bg-light-outline" />}
                    </div>
                    <div className="pb-6 min-w-0">
                      <p className="font-title text-title-md text-navy">{ev.description}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {roleLabel(ev.actorRole)} &middot; {formatDateTime(ev.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Reveal>

          {evidences.length > 0 && (
            <Reveal as="section" className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-navy">
                Bukti Terpublikasi: Sebelum &amp; Sesudah
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Foto dari pelapor (kondisi sebelum ditangani) dibandingkan dengan foto dari institusi setelah
                perbaikan dilaksanakan. Dokumen non-foto (mis. berita acara) ditampilkan terpisah di bagian
                &quot;Dokumen Pendukung&quot; di bawah.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-3">
                  <span className="self-start inline-flex items-center gap-1.5 rounded-full bg-status-amber-bg text-status-amber-text px-3 py-1 font-label text-label-sm">
                    <Icon name="flag" className="text-body-md" />
                    Sebelum (Laporan Warga)
                  </span>
                  {beforePhotos.length === 0 ? (
                    <EmptyState icon="photo_camera" title="Belum ada foto dari pelapor" />
                  ) : (
                    beforePhotos.map((ev) => <PublicEvidenceCard key={ev.id} caseId={caseInfo.id} ev={ev} />)
                  )}
                </div>
                <div className="flex flex-col gap-3">
                  <span className="self-start inline-flex items-center gap-1.5 rounded-full bg-status-green-bg text-status-green-text px-3 py-1 font-label text-label-sm">
                    <Icon name="task_alt" className="text-body-md" />
                    Sesudah (Institusi)
                  </span>
                  {afterPhotos.length === 0 ? (
                    <EmptyState icon="construction" title="Belum ada foto perbaikan dari institusi" />
                  ) : (
                    afterPhotos.map((ev) => <PublicEvidenceCard key={ev.id} caseId={caseInfo.id} ev={ev} />)
                  )}
                </div>
              </div>

              {otherEvidences.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2 pt-2">
                  {otherEvidences.map((ev) => (
                    <PublicEvidenceCard key={ev.id} caseId={caseInfo.id} ev={ev} />
                  ))}
                </div>
              )}

              {supportingDocs.length > 0 && (
                <div className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant">
                  <span className="self-start inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant px-3 py-1 font-label text-label-sm">
                    <Icon name="description" className="text-body-md" />
                    Dokumen Pendukung (bukan foto)
                  </span>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {supportingDocs.map((ev) => (
                      <PublicEvidenceCard key={ev.id} caseId={caseInfo.id} ev={ev} />
                    ))}
                  </div>
                </div>
              )}
            </Reveal>
          )}

          {institutionResponses.length > 0 && (
            <Reveal as="section" className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-navy">Tanggapan Institusi</h2>
              {institutionResponses.map((r) => (
                <Card key={r.id} className="flex flex-col gap-2">
                  <p className="font-body text-body-md text-charcoal">{r.responseText}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {formatDateTime(r.submittedAt)}
                  </p>
                </Card>
              ))}
            </Reveal>
          )}

          {resolutions.length > 0 && (
            <Reveal as="section" className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-navy">Tindak Lanjut / Resolusi</h2>
              {resolutions.map((r) => (
                <Card key={r.id} className="flex flex-col gap-2">
                  <p className="font-body text-body-md text-charcoal">{r.description}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {formatDateTime(r.submittedAt)}
                  </p>
                </Card>
              ))}
            </Reveal>
          )}
        </div>
      </div>
    </PageFrame>
  );
}
