"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import { publicApi } from "@/lib/api";
import type { CaseStatus, PublicCaseDetailResponse } from "@/types/api";
import { PublicNav } from "@/components/public-nav";
import { Card, EmptyState, ErrorBanner, Icon, LoadingState, PageHeader } from "@/components/ui";
import { CaseStatusBadge, SimulatedBadge } from "@/components/badges";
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

export default function PublicCaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<PublicCaseDetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    publicApi
      .getPublicCase(id)
      .then(setData)
      .catch((e) =>
        setError(e.message ?? "Kasus tidak ditemukan atau belum disetujui untuk publikasi.")
      );
  }, [id]);

  if (error) {
    return (
      <div className="min-h-screen bg-light-surface">
        <PublicNav />
        <main className="max-w-3xl mx-auto px-5 py-8">
          <ErrorBanner message={error} />
        </main>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-light-surface">
        <PublicNav />
        <LoadingState label="Memuat linimasa kasus..." />
      </div>
    );
  }

  const { caseInfo, closureReason, evidences, institutionResponses, resolutions, timeline } = data;

  return (
    <div className="min-h-screen bg-light-surface">
      <PublicNav />
      <main className="max-w-6xl mx-auto px-5 md:px-10 py-8 flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
              {caseInfo.caseNumber}
            </span>
            <CaseStatusBadge status={caseInfo.status as CaseStatus} />
            <SimulatedBadge label={caseInfo.dataLabel} />
          </div>
          <PageHeader title={caseInfo.title} subtitle={caseInfo.description} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ============ RIGHT: sticky case summary ============ */}
        <aside className="order-1 lg:order-2 lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-8">
          <Card className="flex flex-col gap-3">
            <h2 className="font-title text-title-md text-navy">Ringkasan Kasus</h2>
            <dl className="flex flex-col gap-3 font-body text-body-sm">
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-md text-light-on-surface-variant">
                  Item Pekerjaan
                </dt>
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
              <div>
                <p className="font-label text-label-md text-status-green-text">
                  Hasil Penutupan: {caseInfo.outcome}
                </p>
                <p className="font-body text-body-sm text-status-green-text">{closureReason}</p>
              </div>
            </Card>
          )}
        </aside>

        {/* ============ LEFT: timeline + supporting records ============ */}
        <div className="order-2 lg:order-1 lg:col-span-8 flex flex-col gap-6 min-w-0">
        <section className="flex flex-col gap-3">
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
                      {ev.actorRole} &middot; {formatDateTime(ev.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        {evidences.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-navy">Bukti Terpublikasi</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {evidences.map((ev) => (
                <Card key={ev.id} className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Icon name="description" className="text-title-md text-teal" />
                    <span className="font-title text-title-md text-navy truncate">{ev.fileName}</span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {ev.description ?? "Tidak ada deskripsi."}
                  </p>
                  <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface-variant pt-2 border-t border-light-outline-variant">
                    <span>{ev.evidenceSource}</span>
                    <span>{formatBytes(ev.fileSize)}</span>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}

        {institutionResponses.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-navy">Tanggapan Institusi</h2>
            {institutionResponses.map((r) => (
              <Card key={r.id} className="flex flex-col gap-2">
                <SimulatedBadge label={r.dataLabel} />
                <p className="font-body text-body-md text-charcoal">{r.responseText}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {formatDateTime(r.submittedAt)}
                </p>
              </Card>
            ))}
          </section>
        )}

        {resolutions.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-navy">Tindak Lanjut / Resolusi</h2>
            {resolutions.map((r) => (
              <Card key={r.id} className="flex flex-col gap-2">
                <SimulatedBadge label={r.dataLabel} />
                <p className="font-body text-body-md text-charcoal">{r.description}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {formatDateTime(r.submittedAt)}
                </p>
              </Card>
            ))}
          </section>
        )}
        </div>
        </div>
      </main>
    </div>
  );
}
