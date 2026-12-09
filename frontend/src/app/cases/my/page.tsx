"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RoleGuard } from "@/components/role-guard";
import { citizenApi } from "@/lib/api";
import type { CaseSummaryDto } from "@/types/api";
import { Card, EmptyState, ErrorBanner, LinkButton, LoadingState, PageHeader } from "@/components/ui";
import { CaseStatusBadge } from "@/components/badges";
import { formatDate } from "@/lib/format";

function MyCases() {
  const [cases, setCases] = useState<CaseSummaryDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    citizenApi
      .myCases()
      .then(setCases)
      .catch((e) => setError(e.message ?? "Gagal memuat laporan."));
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Laporan Saya"
        title="Semua Laporan Saya"
        actions={<LinkButton href="/cases/new" icon="add" variant="amber" className="!min-h-10 !py-2 hidden sm:inline-flex">Buat Laporan</LinkButton>}
      />

      {error && <ErrorBanner message={error} />}
      {!cases && !error && <LoadingState label="Memuat laporan..." />}

      {cases && cases.length === 0 && (
        <EmptyState
          icon="description"
          title="Belum ada laporan"
          description="Laporan yang Anda kirim akan muncul di sini."
          action={
            <LinkButton href="/cases/new" icon="add" variant="amber">
              Buat Laporan Pertama
            </LinkButton>
          }
        />
      )}

      <div className="flex flex-col gap-3">
        {cases?.map((c) => (
          <Link key={c.id} href={`/cases/${c.id}`}>
            <Card className="flex flex-col gap-2 hover:border-teal transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {c.caseNumber}
                  </span>
                  <span className="font-title text-title-md text-navy truncate">{c.title}</span>
                </div>
                <CaseStatusBadge status={c.status} />
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                {c.description}
              </p>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Diajukan {formatDate(c.createdAt)}
              </span>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function MyCasesPage() {
  return (
    <RoleGuard allow={["CITIZEN"]}>
      <MyCases />
    </RoleGuard>
  );
}
