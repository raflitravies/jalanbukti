"use client";

import { Reveal } from "@/components/motion";
import { useEffect, useState } from "react";
import { use } from "react";
import Link from "next/link";
import { RoleGuard } from "@/components/role-guard";
import { institutionApi, ApiError, type WorkItemUpsertPayload } from "@/lib/api";
import type { ProjectDetailResponse, WorkItemSummary } from "@/types/api";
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
  textareaClass,
} from "@/components/ui";
import { formatCurrency, formatDate } from "@/lib/format";

const EMPTY_WORK_ITEM: WorkItemUpsertPayload = {
  code: "",
  name: "",
  description: "",
  locationDescription: "",
  plannedScope: "",
  displayOrder: 1,
};

function WorkItemForm({
  initial,
  onCancel,
  onSubmit,
  submitting,
}: {
  initial: WorkItemUpsertPayload;
  onCancel: () => void;
  onSubmit: (payload: WorkItemUpsertPayload) => void;
  submitting: boolean;
}) {
  const [form, setForm] = useState<WorkItemUpsertPayload>(initial);

  function updateField<K extends keyof WorkItemUpsertPayload>(key: K, value: WorkItemUpsertPayload[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const valid = form.code.trim() && form.name.trim() && form.description.trim();

  return (
    <Card className="flex flex-col gap-3 border-2 border-teal">
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Kode">
          <input
            value={form.code}
            onChange={(e) => updateField("code", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Urutan Tampil">
          <input
            type="number"
            value={form.displayOrder}
            onChange={(e) => updateField("displayOrder", Number(e.target.value))}
            className={inputClass}
          />
        </Field>
      </div>
      <Field label="Nama Item Pekerjaan (Sub Masalah)">
        <input
          value={form.name}
          onChange={(e) => updateField("name", e.target.value)}
          className={inputClass}
        />
      </Field>
      <Field label="Deskripsi">
        <textarea
          rows={2}
          value={form.description}
          onChange={(e) => updateField("description", e.target.value)}
          className={textareaClass}
        />
      </Field>
      <Field label="Keterangan Lokasi (opsional)">
        <input
          value={form.locationDescription ?? ""}
          onChange={(e) => updateField("locationDescription", e.target.value)}
          className={inputClass}
        />
      </Field>
      <Field label="Lingkup Rencana (opsional)">
        <textarea
          rows={2}
          value={form.plannedScope ?? ""}
          onChange={(e) => updateField("plannedScope", e.target.value)}
          className={textareaClass}
        />
      </Field>
      <div className="flex gap-2">
        <Button icon="save" disabled={!valid || submitting} onClick={() => onSubmit(form)}>
          {submitting ? "Menyimpan..." : "Simpan"}
        </Button>
        <Button variant="secondary" icon="close" onClick={onCancel} disabled={submitting}>
          Batal
        </Button>
      </div>
    </Card>
  );
}

function ProjectEditor({ id }: { id: string }) {
  const [data, setData] = useState<ProjectDetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [addingWorkItem, setAddingWorkItem] = useState(false);
  const [editingWorkItemId, setEditingWorkItemId] = useState<string | null>(null);
  const [workItemBusy, setWorkItemBusy] = useState(false);
  const [deletingWorkItemId, setDeletingWorkItemId] = useState<string | null>(null);

  function load() {
    institutionApi
      .getProject(id)
      .then(setData)
      .catch((e) => setError(e.message ?? "Proyek tidak ditemukan."));
  }

  useEffect(load, [id]);

  async function handleCreateWorkItem(payload: WorkItemUpsertPayload) {
    setWorkItemBusy(true);
    setError(null);
    try {
      await institutionApi.createWorkItem(id, payload);
      setSuccess("Item pekerjaan baru ditambahkan.");
      setAddingWorkItem(false);
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Gagal menambahkan item pekerjaan.");
    } finally {
      setWorkItemBusy(false);
    }
  }

  async function handleUpdateWorkItem(workItemId: string, payload: WorkItemUpsertPayload) {
    setWorkItemBusy(true);
    setError(null);
    try {
      await institutionApi.updateWorkItem(id, workItemId, payload);
      setSuccess("Item pekerjaan berhasil diperbarui.");
      setEditingWorkItemId(null);
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Gagal memperbarui item pekerjaan.");
    } finally {
      setWorkItemBusy(false);
    }
  }

  async function handleDeleteWorkItem(item: WorkItemSummary) {
    if (
      !window.confirm(`Hapus item pekerjaan "${item.name}"? Hanya bisa dihapus jika belum ada kasus terkait.`)
    ) {
      return;
    }
    setDeletingWorkItemId(item.id);
    setError(null);
    try {
      await institutionApi.deleteWorkItem(id, item.id);
      setSuccess(`Item pekerjaan "${item.name}" dihapus.`);
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Gagal menghapus item pekerjaan.");
    } finally {
      setDeletingWorkItemId(null);
    }
  }

  if (error && !data) return <ErrorBanner message={error} />;
  if (!data) return <LoadingState label="Memuat data proyek..." />;

  const p = data.project;

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/institution/projects"
        className="inline-flex items-center gap-1 font-label text-label-md text-teal self-start"
      >
        <Icon name="arrow_back" className="text-title-md" />
        Kembali ke Kelola Anggaran
      </Link>

      <PageHeader eyebrow={p.projectCode} title={p.name} subtitle="Informasi proyek dan item pekerjaannya." />

      {error && <ErrorBanner message={error} />}
      {success && <SuccessBanner message={success} />}

      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-md text-navy">Informasi Proyek</h2>
          <span
            className={`shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 font-label text-label-sm ${
              p.publicationStatus === "APPROVED"
                ? "bg-status-green-bg text-status-green-text"
                : "bg-status-gray-bg text-status-gray-text"
            }`}
          >
            {p.publicationStatus === "APPROVED" ? "Dipublikasikan" : "Draf"}
          </span>
        </div>
        <p className="font-body text-body-md text-charcoal">{p.description}</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 font-body text-body-sm text-light-on-surface-variant">
          <span className="flex items-center gap-1.5">
            <Icon name="location_on" className="text-body-md text-teal" />
            {p.location}
          </span>
          <span className="flex items-center gap-1.5">
            <Icon name="account_balance" className="text-body-md text-teal" />
            {p.fundingSource}
          </span>
          <span className="flex items-center gap-1.5">
            <Icon name="event" className="text-body-md text-teal" />
            {formatDate(p.startDate)} &ndash; {formatDate(p.endDate)}
          </span>
          <span className="flex items-center gap-1.5">
            <Icon name={p.budgetLocked ? "lock" : "lock_open"} className="text-body-md text-teal" />
            {p.budgetLocked ? `Alokasi terkunci: ${formatCurrency(p.budget)}` : "Anggaran belum dialokasikan"}
          </span>
        </div>
        <p className="font-body text-body-sm text-light-on-surface-variant border-t border-light-outline-variant pt-3">
          Informasi umum proyek dan status publikasi dikelola oleh admin. Alokasi anggaran dapat ditetapkan
          dari halaman{" "}
          <Link href="/institution/projects" className="text-teal underline">
            Kelola Anggaran
          </Link>
          .
        </p>
      </Card>

      <Reveal as="section" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-sm text-navy">
            Item Pekerjaan / Sub Masalah ({data.workItems.length})
          </h2>
          {!addingWorkItem && (
            <Button icon="add_circle" variant="secondary" onClick={() => setAddingWorkItem(true)}>
              Tambah Item
            </Button>
          )}
        </div>

        {addingWorkItem && (
          <WorkItemForm
            initial={{ ...EMPTY_WORK_ITEM, displayOrder: data.workItems.length + 1 }}
            onCancel={() => setAddingWorkItem(false)}
            onSubmit={handleCreateWorkItem}
            submitting={workItemBusy}
          />
        )}

        {data.workItems.length === 0 && !addingWorkItem && (
          <EmptyState icon="construction" title="Belum ada item pekerjaan" />
        )}

        <div className="flex flex-col gap-3">
          {data.workItems.map((item) =>
            editingWorkItemId === item.id ? (
              <WorkItemForm
                key={item.id}
                initial={{
                  code: item.code,
                  name: item.name,
                  description: item.description,
                  locationDescription: item.locationDescription ?? "",
                  plannedScope: item.plannedScope ?? "",
                  displayOrder: item.displayOrder,
                }}
                onCancel={() => setEditingWorkItemId(null)}
                onSubmit={(payload) => handleUpdateWorkItem(item.id, payload)}
                submitting={workItemBusy}
              />
            ) : (
              <Card key={item.id} className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">{item.code}</span>
                    <h3 className="font-title text-title-md text-navy">{item.name}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">{item.description}</p>
                  </div>
                </div>
                <div className="flex gap-2 pt-2 border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => setEditingWorkItemId(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container px-3.5 py-1.5 font-label text-label-sm text-light-primary hover:bg-accent-soft transition-colors"
                  >
                    <Icon name="edit" className="text-body-md" />
                    Ubah
                  </button>
                  <button
                    type="button"
                    disabled={deletingWorkItemId === item.id}
                    onClick={() => handleDeleteWorkItem(item)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-red/30 bg-status-red-bg px-3.5 py-1.5 font-label text-label-sm text-brand-red hover:bg-brand-red hover:text-white transition-colors disabled:opacity-50"
                  >
                    <Icon name="delete" className="text-body-md" />
                    {deletingWorkItemId === item.id ? "..." : "Hapus"}
                  </button>
                </div>
              </Card>
            ),
          )}
        </div>
      </Reveal>
    </div>
  );
}

export default function InstitutionProjectEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <RoleGuard allow={["INSTITUTION"]}>
      <ProjectEditor id={id} />
    </RoleGuard>
  );
}
