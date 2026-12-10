"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RoleGuard } from "@/components/role-guard";
import { reviewerApi } from "@/lib/api";
import type { CaseStatus, CaseSummaryDto } from "@/types/api";
import { Card, EmptyState, ErrorBanner, LoadingState, PageHeader } from "@/components/ui";
import { CaseStatusBadge, PublicationBadge } from "@/components/badges";
import { formatDate } from "@/lib/format";

const FILTERS: { label: string; value: CaseStatus | "ALL" }[] = [
  { label: "Semua", value: "ALL" },
  { label: "Screening", value: "SCREENING" },
  { label: "Perlu Informasi", value: "NEEDS_INFO" },
  { label: "Menunggu Institusi", value: "WAITING_INSTITUTION" },
  { label: "Dalam Peninjauan", value: "IN_REVIEW" },
  { label: "Tindakan Korektif", value: "CORRECTION" },
  { label: "Ditutup", value: "CLOSED" },
];

function ReviewerQueue() {
  const [cases, setCases] = useState<CaseSummaryDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<CaseStatus | "ALL">("ALL");

  useEffect(() => {
    reviewerApi
      .queue()
      .then(setCases)
      .catch((e) => setError(e.message ?? "Gagal memuat antrian."));
  }, []);

  const filtered = useMemo(
    () => (cases ?? []).filter((c) => filter === "ALL" || c.status === filter),
    [cases, filter]
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Reviewer"
        title="Antrian Peninjauan"
        subtitle="Kasus yang memerlukan tindakan reviewer independen."
      />

      {error && <ErrorBanner message={error} />}

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`shrink-0 min-h-10 rounded-full border px-4 py-1.5 font-label text-label-md transition-colors ${
              filter === f.value
                ? "bg-navy text-dark-on-surface border-navy"
                : "bg-light-surface-container border-soft-gray text-charcoal"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {!cases && !error && <LoadingState label="Memuat antrian..." />}

      {cases && filtered.length === 0 && (
        <EmptyState icon="fact_check" title="Tidak ada kasus pada filter ini" />
      )}

      <div className="flex flex-col gap-3">
        {filtered.map((c) => (
          <Link key={c.id} href={`/reviewer/cases/${c.id}`}>
            <Card className="flex flex-col gap-2 hover:border-teal transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {c.caseNumber}
                  </span>
                  <span className="font-title text-title-md text-navy truncate">{c.title}</span>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <CaseStatusBadge status={c.status} />
                </div>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                {c.description}
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                <PublicationBadge status={c.publicationStatus} />
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {formatDate(c.createdAt)}
                </span>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function ReviewerQueuePage() {
  return (
    <RoleGuard allow={["REVIEWER"]}>
      <ReviewerQueue />
    </RoleGuard>
  );
}
