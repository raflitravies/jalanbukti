"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import Link from "next/link";
import { publicApi } from "@/lib/api";
import type { ProjectDetailResponse, ProjectFundReport } from "@/types/api";
import { PageFrame } from "@/components/page-frame";
import { Card, EmptyState, ErrorBanner, Icon, LoadingState, PageHeader } from "@/components/ui";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<ProjectDetailResponse | null>(null);
  const [fundReport, setFundReport] = useState<ProjectFundReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    publicApi
      .getProject(id)
      .then(setData)
      .catch((e) => setError(e.message ?? "Proyek tidak ditemukan."));
    publicApi
      .getProjectFundReport(id)
      .then(setFundReport)
      .catch(() => setFundReport(null));
  }, [id]);

  if (error) {
    return (
      <PageFrame width="wide"><ErrorBanner message={error} /></PageFrame>
    );
  }

  if (!data) {
    return (
      <PageFrame width="wide"><LoadingState label="Memuat detail proyek..." /></PageFrame>
    );
  }

  const { project, workItems } = data;

  return (
    <PageFrame width="wide">
        <PageHeader eyebrow={project.projectCode} title={project.name} subtitle={project.description} />

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="md:col-span-2 flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-navy">Informasi Proyek</h2>
            <dl className="grid grid-cols-2 gap-y-3 gap-x-4 font-body text-body-sm">
              <dt className="text-light-on-surface-variant">Lokasi</dt>
              <dd className="text-charcoal">{project.location}</dd>
              <dt className="text-light-on-surface-variant">Sumber Dana</dt>
              <dd className="text-charcoal">{project.fundingSource}</dd>
              <dt className="text-light-on-surface-variant">Anggaran</dt>
              <dd className="text-charcoal">{formatCurrency(project.budget)}</dd>
              <dt className="text-light-on-surface-variant">Nilai Kontrak</dt>
              <dd className="text-charcoal">{formatCurrency(project.contractValue)}</dd>
              <dt className="text-light-on-surface-variant">Mulai</dt>
              <dd className="text-charcoal">{formatDate(project.startDate)}</dd>
              <dt className="text-light-on-surface-variant">Selesai</dt>
              <dd className="text-charcoal">{formatDate(project.endDate)}</dd>
            </dl>
          </Card>

          <Card className="flex flex-col gap-2">
            <h2 className="font-headline text-headline-sm text-navy">Asal Data</h2>
            <p className="font-body text-body-sm text-charcoal">{project.dataOrigin}</p>
            {project.sourceReference && (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {project.sourceReference}
              </p>
            )}
            {project.verificationNote && (
              <div className="flex items-start gap-2 pt-2 border-t border-light-outline-variant mt-1">
                <Icon name="verified" className="text-body-md text-teal shrink-0" />
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {project.verificationNote}
                </p>
              </div>
            )}
          </Card>
        </div>

        {fundReport && (
          <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-headline text-headline-sm text-navy">Laporan Realisasi Dana</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Rincian anggaran proyek dan pengeluaran yang sudah diverifikasi serta dipublikasikan oleh
                reviewer untuk setiap laporan warga yang telah diperbaiki.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Card className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">Total Anggaran</span>
                <span className="font-headline text-title-lg text-navy tabular-nums">
                  {formatCurrency(fundReport.budget)}
                </span>
              </Card>
              <Card className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">Total Terpakai</span>
                <span className="font-headline text-title-lg text-teal tabular-nums">
                  {formatCurrency(fundReport.totalSpent)}
                </span>
              </Card>
              <Card className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">Sisa Dana</span>
                <span
                  className={`font-headline text-title-lg tabular-nums ${
                    fundReport.remaining < 0 ? "text-brand-red" : "text-navy"
                  }`}
                >
                  {formatCurrency(fundReport.remaining)}
                </span>
              </Card>
            </div>

            {fundReport.entries.length === 0 ? (
              <EmptyState
                icon="receipt_long"
                title="Belum ada realisasi dana"
                description="Belum ada laporan yang diperbaiki dan dipublikasikan dengan rincian biaya untuk proyek ini."
              />
            ) : (
              <div className="flex flex-col gap-2">
                {fundReport.entries.map((e, i) => (
                  <Card key={`${e.caseNumber}-${i}`} className="flex items-center justify-between gap-3">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-mono text-mono-sm text-teal tabular-nums">{e.caseNumber}</span>
                      <span className="font-title text-title-sm text-navy truncate">{e.caseTitle}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {formatDateTime(e.submittedAt)}
                      </span>
                    </div>
                    <span className="font-label text-label-lg text-navy tabular-nums shrink-0">
                      {formatCurrency(e.actualCost)}
                    </span>
                  </Card>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-headline text-headline-sm text-navy">Item Pekerjaan</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Pilih salah satu item pekerjaan untuk melihat kasus terpublikasi yang sesuai dengan kelompok
              item pekerjaan tersebut.
            </p>
          </div>
          {workItems.length === 0 ? (
            <EmptyState icon="construction" title="Belum ada item pekerjaan" />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {workItems.map((w) => (
                <Link key={w.id} href={`/work-items/${w.id}`}>
                  <Card className="flex flex-col gap-2 h-full card-lift">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        {w.code}
                      </span>
                      <Icon name="chevron_right" className="text-title-md text-light-on-surface-variant" />
                    </div>
                    <h3 className="font-title text-title-md text-navy">{w.name}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                      {w.locationDescription}
                    </p>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      </PageFrame>
  );
}
