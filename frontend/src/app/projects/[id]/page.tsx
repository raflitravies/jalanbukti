"use client";

import { useEffect, useState, useMemo } from "react";
import { use } from "react";
import Link from "next/link";
import { publicApi } from "@/lib/api";
import type { ProjectDetailResponse, PublicCaseSummary } from "@/types/api";
import { MapView } from "@/components/map/map-view";
import { PageFrame } from "@/components/page-frame";
import { Card, EmptyState, ErrorBanner, Icon, LoadingState, PageHeader } from "@/components/ui";
import { formatCurrency, formatDate } from "@/lib/format";

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<ProjectDetailResponse | null>(null);
  const [cases, setCases] = useState<PublicCaseSummary[] | null>(null);
  const mapMarkers = useMemo(
    () =>
      (cases ?? [])
        .filter((c) => c.latitude != null && c.longitude != null)
        .map((c) => ({
          id: c.id,
          lat: c.latitude as number,
          lng: c.longitude as number,
          title: `${c.caseNumber}: ${c.title}`,
          subtitle: c.locationText ?? undefined,
          href: `/public/cases/${c.id}`,
          done: c.status === "CLOSED",
        })),
    [cases]
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    publicApi
      .getProject(id)
      .then(setData)
      .catch((e) => setError(e.message ?? "Proyek tidak ditemukan."));
    publicApi.listPublishedCases(id).then(setCases).catch(() => setCases([]));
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

        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm text-navy">Item Pekerjaan</h2>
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

        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm text-navy">Kasus Terpublikasi</h2>
          {mapMarkers.length > 0 && <MapView markers={mapMarkers} heightClass="h-80" />}
          {!cases || cases.length === 0 ? (
            <EmptyState
              icon="fact_check"
              title="Belum ada kasus terpublikasi"
              description="Kasus yang telah disetujui untuk publikasi akan muncul di sini."
            />
          ) : (
            <div className="flex flex-col gap-2">
              {cases.map((c) => (
                <Link key={c.id} href={`/public/cases/${c.id}`}>
                  <Card className="flex items-center justify-between gap-3 card-lift">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {c.caseNumber}
                      </span>
                      <span className="font-title text-title-md text-navy truncate">{c.title}</span>
                    </div>
                    <Icon name="chevron_right" className="text-title-md text-light-on-surface-variant shrink-0" />
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      </PageFrame>
  );
}
