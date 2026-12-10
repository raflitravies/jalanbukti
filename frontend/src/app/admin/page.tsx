"use client";

import { useEffect, useState } from "react";
import { RoleGuard } from "@/components/role-guard";
import { publicApi } from "@/lib/api";
import type { ProjectSummary } from "@/types/api";
import { DEMO_ACCOUNTS } from "@/lib/auth-context";
import { Card, Icon, PageHeader } from "@/components/ui";

function AdminOverview() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);

  useEffect(() => {
    publicApi.listProjects().then(setProjects).catch(() => setProjects([]));
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Admin"
        title="Ringkasan Sistem"
        subtitle="Referensi akun demo dan data proyek simulasi untuk keperluan juri TECHCOMFEST 2027."
      />

      <Card className="flex items-start gap-3 bg-status-amber-bg border-none">
        <Icon name="science" className="text-title-md text-status-amber-text shrink-0" />
        <p className="font-body text-body-sm text-status-amber-text">
          Modul admin bersifat minimal sesuai prioritas spesifikasi — fokus utama MVP ini adalah
          alur akuntabilitas Citizen &rarr; Reviewer &rarr; Institusi. Manajemen akun dan data
          referensi sepenuhnya dilakukan melalui seed data demonstrasi.
        </p>
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-headline-sm text-navy">Akun Demo</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <Card key={acc.email} className="flex items-center gap-3">
              <span className={`w-10 h-10 rounded-full ${acc.badgeBg} ${acc.badgeText} flex items-center justify-center shrink-0`}>
                <Icon name={acc.icon} className="text-title-md" />
              </span>
              <div className="flex flex-col">
                <span className="font-title text-title-md text-navy">{acc.label}</span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  {acc.email}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-headline-sm text-navy">Proyek Simulasi</h2>
        <div className="flex flex-col gap-2">
          {projects.map((p) => (
            <Card key={p.id} className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  {p.projectCode}
                </span>
                <span className="font-title text-title-md text-navy truncate">{p.name}</span>
              </div>
              <span className="font-label text-label-md text-status-teal-text bg-status-teal-bg px-2.5 py-0.5 rounded-full shrink-0">
                Dipublikasikan
              </span>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <RoleGuard allow={["ADMIN"]}>
      <AdminOverview />
    </RoleGuard>
  );
}
