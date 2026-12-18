"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RoleGuard } from "@/components/role-guard";
import { institutionApi, ApiError } from "@/lib/api";
import type { InstitutionFundInfo, ProjectSummary } from "@/types/api";
import {
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Field,
  Icon,
  inputClass,
  LoadingState,
  PageHeader,
  SuccessBanner,
} from "@/components/ui";
import { formatCurrency, formatDate } from "@/lib/format";

function FundCard({
  fund,
  onSaved,
}: {
  fund: InstitutionFundInfo;
  onSaved: (f: InstitutionFundInfo) => void;
}) {
  const [editing, setEditing] = useState(fund.totalAmount === 0);
  const [amount, setAmount] = useState(fund.totalAmount);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const updated = await institutionApi.upsertFund(amount);
      onSaved(updated);
      setEditing(false);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Gagal menyimpan dana tahunan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-title text-title-md text-navy">Dana Tahun Anggaran {fund.fiscalYear}</h2>
        {!editing && (
          <button
            type="button"
            onClick={() => {
              setAmount(fund.totalAmount);
              setEditing(true);
            }}
            className="inline-flex items-center gap-1.5 font-label text-label-sm text-teal"
          >
            <Icon name="edit" className="text-body-md" />
            Ubah Dana Tahunan
          </button>
        )}
      </div>

      {error && <ErrorBanner message={error} />}

      {editing ? (
        <div className="flex flex-col gap-3">
          <Field label="Total Dana Tahunan (Rp)">
            <input
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className={inputClass}
            />
          </Field>
          <div className="flex gap-2">
            <Button icon="save" disabled={saving || amount <= 0} onClick={handleSave}>
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
            {fund.totalAmount > 0 && (
              <Button variant="secondary" icon="close" disabled={saving} onClick={() => setEditing(false)}>
                Batal
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">Total Dana</span>
            <span className="font-headline text-title-lg text-navy tabular-nums">
              {formatCurrency(fund.totalAmount)}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">Sudah Dialokasikan</span>
            <span className="font-headline text-title-lg text-teal tabular-nums">
              {formatCurrency(fund.allocatedAmount)}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">Sisa Pool</span>
            <span
              className={`font-headline text-title-lg tabular-nums ${
                fund.remainingAmount < 0 ? "text-brand-red" : "text-navy"
              }`}
            >
              {formatCurrency(fund.remainingAmount)}
            </span>
          </div>
        </div>
      )}
    </Card>
  );
}

function ProjectAllocationCard({
  project,
  fund,
  onAllocated,
}: {
  project: ProjectSummary;
  fund: InstitutionFundInfo;
  onAllocated: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState(project.budget || 0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLock() {
    if (
      !window.confirm(
        `Kunci alokasi anggaran sebesar ${formatCurrency(amount)} untuk proyek "${project.name}"? ` +
          "Setelah dikunci, alokasi ini tidak bisa diubah lagi.",
      )
    ) {
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await institutionApi.allocateBudget(project.id, amount);
      setEditing(false);
      onAllocated();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Gagal mengunci alokasi anggaran.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="font-mono text-mono-sm text-teal tabular-nums">{project.projectCode}</span>
          <h3 className="font-title text-title-md text-navy truncate">{project.name}</h3>
        </div>
        <span
          className={`shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 font-label text-label-sm ${
            project.publicationStatus === "APPROVED"
              ? "bg-status-green-bg text-status-green-text"
              : "bg-status-gray-bg text-status-gray-text"
          }`}
        >
          {project.publicationStatus === "APPROVED" ? "Dipublikasikan" : "Draf"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 font-body text-body-sm text-light-on-surface-variant">
        <span className="flex items-center gap-1.5">
          <Icon name="location_on" className="text-body-md text-teal" />
          {project.location}
        </span>
        <span className="flex items-center gap-1.5">
          <Icon name="event" className="text-body-md text-teal" />
          {formatDate(project.startDate)} &ndash; {formatDate(project.endDate)}
        </span>
      </div>

      {error && <ErrorBanner message={error} />}

      <div className="pt-2 border-t border-light-outline-variant">
        {project.budgetLocked ? (
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-light-on-surface-variant">Alokasi Anggaran</span>
            <span className="inline-flex items-center gap-1.5 font-label text-label-lg text-navy tabular-nums">
              <Icon name="lock" className="text-body-md text-teal" />
              {formatCurrency(project.budget)}
            </span>
          </div>
        ) : editing ? (
          <div className="flex flex-col gap-2.5">
            <Field label="Alokasi Anggaran untuk Proyek Ini (Rp)">
              <input
                type="number"
                min={0}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className={inputClass}
              />
            </Field>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Sisa pool dana tahun ini: {formatCurrency(fund.remainingAmount)}. Alokasi hanya bisa ditetapkan
              sekali dan tidak dapat diubah setelah dikunci.
            </p>
            <div className="flex gap-2">
              <Button icon="lock" disabled={saving || amount <= 0} onClick={handleLock}>
                {saving ? "Menyimpan..." : "Kunci Alokasi"}
              </Button>
              <Button variant="secondary" icon="close" disabled={saving} onClick={() => setEditing(false)}>
                Batal
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Anggaran belum dialokasikan.
            </span>
            <Button
              icon="add_circle"
              variant="secondary"
              disabled={fund.totalAmount <= 0}
              onClick={() => setEditing(true)}
            >
              Alokasikan Dana
            </Button>
          </div>
        )}
      </div>

      <Link
        href={`/institution/projects/${project.id}`}
        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container px-4 py-2 font-label text-label-md text-light-primary hover:bg-accent-soft transition-colors"
      >
        <Icon name="construction" className="text-body-md" />
        Kelola Item Pekerjaan
      </Link>
    </Card>
  );
}

function BudgetManagement() {
  const [projects, setProjects] = useState<ProjectSummary[] | null>(null);
  const [fund, setFund] = useState<InstitutionFundInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function load() {
    Promise.all([institutionApi.listProjects(), institutionApi.getFundInfo()])
      .then(([ps, f]) => {
        setProjects(ps);
        setFund(f);
      })
      .catch((e) => setError(e.message ?? "Gagal memuat data anggaran."));
  }

  useEffect(load, []);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Kelola Anggaran"
        subtitle="Tetapkan dana tahunan dan alokasikan ke tiap proyek. Daftar proyek bersifat tetap — institusi tidak dapat menambah atau menghapus proyek."
      />

      {error && <ErrorBanner message={error} />}
      {success && <SuccessBanner message={success} />}

      {!projects && !fund && !error && <LoadingState label="Memuat data anggaran..." />}

      {fund && (
        <FundCard
          fund={fund}
          onSaved={(f) => {
            setFund(f);
            setSuccess("Dana tahunan berhasil disimpan.");
          }}
        />
      )}

      {projects && projects.length === 0 && (
        <EmptyState
          icon="folder_off"
          title="Belum ada proyek"
          description="Belum ada proyek yang tersedia untuk dikelola anggarannya."
        />
      )}

      {projects && fund && projects.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <ProjectAllocationCard
              key={p.id}
              project={p}
              fund={fund}
              onAllocated={() => {
                setSuccess(`Alokasi anggaran untuk "${p.name}" berhasil dikunci.`);
                load();
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function InstitutionProjectsPage() {
  return (
    <RoleGuard allow={["INSTITUTION"]}>
      <BudgetManagement />
    </RoleGuard>
  );
}
