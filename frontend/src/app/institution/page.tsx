"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RoleGuard } from "@/components/role-guard";
import { useAuth } from "@/lib/auth-context";
import { institutionApi } from "@/lib/api";
import type { CaseSummaryDto } from "@/types/api";
import { Card, EmptyState, ErrorBanner, LoadingState, PageHeader } from "@/components/ui";
import { CaseStatusBadge } from "@/components/badges";
import { formatDate } from "@/lib/format";

function InstitutionDashboard() {
  const { user } = useAuth();
  const [cases, setCases] = useState<CaseSummaryDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    institutionApi
      .assignedCases()
      .then(setCases)
      .catch((e) => setError(e.message ?? "Gagal memuat kasus."));
  }, []);

  const waiting = cases?.filter((c) => c.status === "WAITING_INSTITUTION") ?? [];
  const correction = cases?.filter((c) => c.status === "CORRECTION") ?? [];
  const closed = cases?.filter((c) => c.status === "CLOSED") ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Institusi"
        title={`Dasbor ${user?.name ?? "Institusi"}`}
        subtitle="Kasus yang ditugaskan kepada institusi Anda untuk ditanggapi."
      />

      {error && <ErrorBanner message={error} />}
      {!cases && !error && <LoadingState label="Memuat kasus yang ditugaskan..." />}

      {cases && (
        <div className="grid grid-cols-3 gap-3">
          <Card className="flex flex-col gap-1 items-center text-center">
            <span className="font-headline text-headline-md text-status-blue-text tabular-nums">
              {waiting.length}
            </span>
            <span className="font-label text-label-md text-light-on-surface-variant">
              Menunggu Tanggapan
            </span>
          </Card>
          <Card className="flex flex-col gap-1 items-center text-center">
            <span className="font-headline text-headline-md text-status-amber-text tabular-nums">
              {correction.length}
            </span>
            <span className="font-label text-label-md text-light-on-surface-variant">
              Tindakan Korektif
            </span>
          </Card>
          <Card className="flex flex-col gap-1 items-center text-center">
            <span className="font-headline text-headline-md text-status-green-text tabular-nums">
              {closed.length}
            </span>
            <span className="font-label text-label-md text-light-on-surface-variant">Ditutup</span>
          </Card>
        </div>
      )}

      {cases && cases.length === 0 && (
        <EmptyState icon="account_balance" title="Belum ada kasus ditugaskan" />
      )}

      <div className="flex flex-col gap-3">
        {cases?.map((c) => (
          <Link key={c.id} href={`/institution/cases/${c.id}`}>
            <Card className="flex items-center justify-between gap-3 hover:border-teal transition-colors">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {c.caseNumber}
                </span>
                <span className="font-title text-title-md text-navy truncate">{c.title}</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {formatDate(c.updatedAt)}
                </span>
              </div>
              <CaseStatusBadge status={c.status} />
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function InstitutionDashboardPage() {
  return (
    <RoleGuard allow={["INSTITUTION"]}>
      <InstitutionDashboard />
    </RoleGuard>
  );
}
