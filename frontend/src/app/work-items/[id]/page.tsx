"use client";

import { useEffect, useMemo, useState } from "react";
import { use } from "react";
import Link from "next/link";
import { publicApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { WorkItemDetailResponse, PublicCaseSummary } from "@/types/api";
import { MapView } from "@/components/map/map-view";
import { PageFrame } from "@/components/page-frame";
import { Card, EmptyState, ErrorBanner, Icon, LoadingState, LinkButton, PageHeader } from "@/components/ui";

export default function WorkItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<WorkItemDetailResponse | null>(null);
  const [cases, setCases] = useState<PublicCaseSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  useEffect(() => {
    publicApi
      .getWorkItem(id)
      .then(setData)
      .catch((e) => setError(e.message ?? "Item pekerjaan tidak ditemukan."));
    publicApi.listPublishedCasesByWorkItem(id).then(setCases).catch(() => setCases([]));
  }, [id]);

  if (error) {
    return (
      <PageFrame width="narrow"><ErrorBanner message={error} /></PageFrame>
    );
  }

  if (!data) {
    return (
      <PageFrame width="narrow"><LoadingState label="Memuat item pekerjaan..." /></PageFrame>
    );
  }

  const { workItem, project } = data;
  const reportPath = `/cases/new?projectId=${project.id}&workItemId=${workItem.id}`;

  return (
    <PageFrame width="narrow">
        <Link
          href={`/projects/${project.id}`}
          className="inline-flex items-center gap-1 font-label text-label-md text-teal"
        >
          <Icon name="arrow_back" className="text-title-md" />
          {project.name}
        </Link>

        <PageHeader eyebrow={workItem.code} title={workItem.name} subtitle={workItem.description} />

        <Card className="flex flex-col gap-3">
          <div className="flex items-start gap-2">
            <Icon name="location_on" className="text-body-md text-teal shrink-0 mt-0.5" />
            <div>
              <p className="font-label text-label-md text-navy">Lokasi</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {workItem.locationDescription}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2 pt-3 border-t border-light-outline-variant">
            <Icon name="checklist" className="text-body-md text-teal shrink-0 mt-0.5" />
            <div>
              <p className="font-label text-label-md text-navy">Lingkup Rencana</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {workItem.plannedScope}
              </p>
            </div>
          </div>
        </Card>

        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm text-navy">Kasus Terpublikasi untuk Item Ini</h2>
          {mapMarkers.length > 0 && <MapView markers={mapMarkers} heightClass="h-72" />}
          {!cases || cases.length === 0 ? (
            <EmptyState
              icon="fact_check"
              title="Belum ada kasus terpublikasi"
              description="Kasus yang telah disetujui untuk publikasi pada item pekerjaan ini akan muncul di sini."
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

        {authLoading ? null : !user ? (
          <LinkButton
            href={`/login?next=${encodeURIComponent(reportPath)}`}
            variant="amber"
            icon="login"
          >
            Masuk untuk Melaporkan Item Ini
          </LinkButton>
        ) : user.role === "CITIZEN" ? (
          <LinkButton href={reportPath} variant="amber" icon="report">
            Laporkan Ketidaksesuaian untuk Item Ini
          </LinkButton>
        ) : (
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Hanya akun warga yang dapat membuat laporan.
          </p>
        )}
      </PageFrame>
  );
}
