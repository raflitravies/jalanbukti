"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import Link from "next/link";
import { publicApi } from "@/lib/api";
import type { WorkItemDetailResponse } from "@/types/api";
import { PublicNav } from "@/components/public-nav";
import { Card, ErrorBanner, Icon, LoadingState, LinkButton, PageHeader } from "@/components/ui";

export default function WorkItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<WorkItemDetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    publicApi
      .getWorkItem(id)
      .then(setData)
      .catch((e) => setError(e.message ?? "Item pekerjaan tidak ditemukan."));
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
        <LoadingState label="Memuat item pekerjaan..." />
      </div>
    );
  }

  const { workItem, project } = data;

  return (
    <div className="min-h-screen bg-light-surface">
      <PublicNav />
      <main className="max-w-3xl mx-auto px-5 md:px-0 py-8 flex flex-col gap-6">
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

        <LinkButton href="/login" variant="amber" icon="report">
          Laporkan Ketidaksesuaian untuk Item Ini
        </LinkButton>
      </main>
    </div>
  );
}
