"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { RoleGuard } from "@/components/role-guard";
import { publicApi, citizenApi, ApiError } from "@/lib/api";
import type { ProjectSummary, WorkItemSummary } from "@/types/api";
import { Button, Card, ErrorBanner, Field, Icon, inputClass, textareaClass } from "@/components/ui";

const WORK_ITEM_ICONS: Record<number, string> = {
  0: "directions_walk",
  1: "water_drop",
  2: "add_road",
};

function CancelButton({
                        onClick,
                        disabled,
                      }: {
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
      <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          className="inline-flex items-center justify-center gap-1.5 min-h-12 rounded-full bg-status-red-bg hover:bg-brand-red text-brand-red hover:text-white border border-brand-red/30 px-5 py-2.5 font-label text-label-md transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
      >
        <Icon name="close" className="text-title-md" />
        <span>Batal</span>
      </button>
  );
}

function SubmitReportFlow() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [projectId, setProjectId] = useState<string>("");
  const [workItems, setWorkItems] = useState<WorkItemSummary[]>([]);
  const [workItemId, setWorkItemId] = useState<string>("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);

  const [confirmTruth, setConfirmTruth] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ caseNumber: string } | null>(null);

  useEffect(() => {
    publicApi
        .listProjects()
        .then((ps) => {
          setProjects(ps);
          if (ps.length > 0) setProjectId(ps[0].id);
        })
        .catch((e) => setLoadError(e.message ?? "Gagal memuat daftar proyek."));
  }, []);

  useEffect(() => {
    if (!projectId) return;
    publicApi
        .listWorkItems(projectId)
        .then((items) => {
          setWorkItems(items);
          setWorkItemId(items[0]?.id ?? "");
        })
        .catch(() => setWorkItems([]));
  }, [projectId]);

  const selectedProject = useMemo(
      () => projects.find((p) => p.id === projectId),
      [projects, projectId]
  );
  const selectedWorkItem = useMemo(
      () => workItems.find((w) => w.id === workItemId),
      [workItems, workItemId]
  );

  function handleCancel() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/dashboard");
    }
  }

  function handleFiles(files: FileList | null) {
    if (!files) return;
    const arr = Array.from(files).slice(0, 5 - photos.length);
    setPhotos((prev) => [...prev, ...arr].slice(0, 5));
  }

  async function handleSubmit() {
    setSubmitError(null);
    setSubmitting(true);
    try {
      const created = await citizenApi.submitCase({
        projectId,
        workItemId,
        title: title.trim(),
        description: description.trim(),
      });
      for (const file of photos) {
        try {
          await citizenApi.uploadEvidence(created.id, file);
        } catch {
          // evidence upload failures don't block the report itself; surfaced via case detail later
        }
      }
      setDone({ caseNumber: created.caseNumber });
    } catch (e) {
      setSubmitError(e instanceof ApiError ? e.message : "Gagal mengirim laporan.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
        <div className="flex flex-col items-center text-center gap-5 py-10 max-w-md mx-auto">
        <span className="w-20 h-20 rounded-full bg-status-green-bg text-status-green-text flex items-center justify-center">
          <Icon name="check_circle" className="text-display-lg" />
        </span>
          <h1 className="font-headline text-headline-lg text-navy">Laporan Berhasil Dikirim</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Laporan Anda dengan nomor kasus{" "}
            <span className="font-mono text-mono-md text-teal tabular-nums">{done.caseNumber}</span>{" "}
            telah diterima dan akan diperiksa oleh reviewer independen.
          </p>
          <div className="flex flex-col gap-2.5 w-full">
            <Button full onClick={() => router.push("/cases/my")}>
              Lihat Laporan Saya
            </Button>
            <Button full variant="secondary" onClick={() => router.push("/dashboard")}>
              Kembali ke Beranda
            </Button>
          </div>
        </div>
    );
  }

  return (
      <div className="flex flex-col gap-6 max-w-xl mx-auto">
        <header className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h1 className="font-headline text-headline-sm text-navy">Buat Laporan</h1>
            <span className="font-mono text-mono-sm text-teal tabular-nums">{step} / 3</span>
          </div>
          <div className="flex items-center gap-2" aria-label={`Langkah ${step} dari 3`}>
            {[1, 2, 3].map((s) => (
                <span
                    key={s}
                    className={`h-2 flex-1 rounded-full ${s <= step ? "bg-teal" : "bg-soft-gray"}`}
                />
            ))}
          </div>
        </header>

        {loadError && <ErrorBanner message={loadError} />}

        {step === 1 && (
            <>
              <Field label="1. Pilih Proyek Infrastruktur">
                <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className={inputClass}
                >
                  {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.projectCode} — {p.name}
                      </option>
                  ))}
                </select>
              </Field>

              <section className="flex flex-col gap-3">
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-label text-label-lg text-navy">2. Pilih Item Pekerjaan</h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Pilih komponen pekerjaan yang mengalami ketidaksesuaian.
                  </p>
                </div>
                <div className="flex flex-col gap-3" role="radiogroup" aria-label="Item pekerjaan">
                  {workItems.map((w, i) => (
                      <label
                          key={w.id}
                          className={`rounded-xl bg-light-surface-container border-2 p-4 card-shadow-sm flex items-start gap-3.5 cursor-pointer ${
                              workItemId === w.id ? "border-teal" : "border-soft-gray"
                          }`}
                      >
                        <input
                            type="radio"
                            name="workItem"
                            checked={workItemId === w.id}
                            onChange={() => setWorkItemId(w.id)}
                            className="mt-1 text-teal focus:ring-teal"
                        />
                        <div className="w-10 h-10 rounded-DEFAULT bg-status-teal-bg text-status-teal-text flex items-center justify-center shrink-0">
                          <Icon name={WORK_ITEM_ICONS[i % 3]} className="text-title-md" />
                        </div>
                        <div className="flex flex-col gap-0.5 flex-1">
                          <span className="font-title text-title-md text-navy">{w.name}</span>
                          <span className="font-body text-body-sm text-light-on-surface-variant">
                      {w.description}
                    </span>
                        </div>
                      </label>
                  ))}
                </div>
              </section>

              <div className="flex gap-3 pt-1">
                <CancelButton onClick={handleCancel} />
                <Button
                    full
                    icon="arrow_forward"
                    disabled={!projectId || !workItemId}
                    onClick={() => setStep(2)}
                >
                  Lanjutkan
                </Button>
              </div>
            </>
        )}

        {step === 2 && (
            <>
              <Card className="flex flex-col gap-4">
                <Field label="Judul Laporan">
                  <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Contoh: Paving trotoar amblas di depan ruko Jl. Merdeka"
                      className={inputClass}
                  />
                </Field>
                <Field label="Deskripsi Ketidaksesuaian">
              <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan kondisi lapangan secara rinci..."
                  className={textareaClass}
              />
                </Field>
              </Card>

              <Card className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-title-md text-navy">Foto Bukti Lapangan</h2>
                  <span className="font-mono text-mono-sm text-teal tabular-nums">
                {photos.length} / 5 Foto
              </span>
                </div>

                <label className="rounded-lg border-2 border-dashed border-teal bg-light-secondary-container/40 p-5 flex flex-col items-center text-center gap-3 cursor-pointer">
                  <div className="w-12 h-12 rounded-full bg-light-surface-container text-teal flex items-center justify-center shadow-sm">
                    <Icon name="photo_camera" className="text-headline-md" />
                  </div>
                  <p className="font-body text-body-sm text-charcoal">
                    Pilih foto dari perangkat Anda
                  </p>
                  <input
                      type="file"
                      accept="image/jpeg,image/png,application/pdf"
                      multiple
                      className="hidden"
                      onChange={(e) => handleFiles(e.target.files)}
                  />
                  <span className="inline-flex items-center justify-center gap-1.5 w-full min-h-12 rounded-full border border-navy bg-light-surface-container text-navy px-4 py-2.5 font-label text-label-md">
                <Icon name="photo_library" className="text-title-md" />
                Pilih Berkas
              </span>
                </label>

                {photos.length > 0 && (
                    <div className="grid grid-cols-2 gap-3">
                      {photos.map((f, i) => (
                          <div
                              key={i}
                              className="relative rounded-DEFAULT overflow-hidden border border-soft-gray h-24 bg-soft-gray flex items-center justify-center"
                          >
                    <span className="font-body text-body-sm text-light-on-surface-variant px-2 truncate">
                      {f.name}
                    </span>
                            <button
                                type="button"
                                aria-label={`Hapus foto ${i + 1}`}
                                onClick={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                                className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-deep-navy text-dark-on-surface flex items-center justify-center shadow-sm"
                            >
                              <Icon name="close" className="text-body-md" />
                            </button>
                          </div>
                      ))}
                    </div>
                )}

                <span className="font-body text-body-sm text-light-on-surface-variant">
              Maksimal 5MB per foto (JPG, PNG, atau PDF).
            </span>
              </Card>

              <div className="flex flex-wrap gap-3">
                <CancelButton onClick={handleCancel} />
                <Button variant="secondary" icon="arrow_back" onClick={() => setStep(1)}>
                  Kembali
                </Button>
                <Button
                    full
                    icon="arrow_forward"
                    disabled={!title.trim() || !description.trim()}
                    onClick={() => setStep(3)}
                >
                  Lanjutkan ke Tinjauan
                </Button>
              </div>
            </>
        )}

        {step === 3 && (
            <>
              {submitError && <ErrorBanner message={submitError} />}

              <Card className="flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-soft-gray pb-3">
                  <h2 className="font-headline text-headline-sm text-navy">Ringkasan Laporan</h2>
                  <span className="font-label text-label-md text-teal">Siap Dikirim</span>
                </div>
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-md text-light-on-surface-variant">Proyek</span>
                    <span className="font-body text-body-md text-navy">{selectedProject?.name}</span>
                    <span className="font-mono text-mono-sm text-teal tabular-nums">
                  {selectedProject?.projectCode}
                </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Item Pekerjaan
                </span>
                    <span className="font-body text-body-md text-navy">{selectedWorkItem?.name}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Judul &amp; Uraian
                </span>
                    <span className="font-title text-title-md text-navy">{title}</span>
                    <p className="font-body text-body-sm text-charcoal">{description}</p>
                  </div>
                  <div className="flex flex-col gap-1 pt-1">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Foto Terlampir ({photos.length})
                </span>
                  </div>
                </div>
              </Card>

              <label className="rounded-xl bg-light-surface-container border border-soft-gray p-4 card-shadow-sm flex items-start gap-3 cursor-pointer">
                <input
                    type="checkbox"
                    checked={confirmTruth}
                    onChange={(e) => setConfirmTruth(e.target.checked)}
                    className="mt-0.5 rounded text-teal focus:ring-teal"
                />
                <span className="font-body text-body-md text-navy">
              Saya menyatakan laporan ini sesuai kondisi sebenarnya di lapangan.
            </span>
              </label>

              <div className="flex items-center justify-center gap-2 text-light-on-surface-variant px-2">
                <Icon name="fingerprint" className="text-title-md text-status-teal-text" />
                <span className="font-body text-body-sm">
              Identitas pelapor dilindungi dan dienkripsi secara aman.
            </span>
              </div>

              <div className="flex flex-wrap gap-3">
                <CancelButton onClick={handleCancel} disabled={submitting} />
                <Button variant="secondary" icon="arrow_back" onClick={() => setStep(2)} disabled={submitting}>
                  Kembali
                </Button>
                <Button
                    full
                    icon="send"
                    variant="amber"
                    disabled={!confirmTruth || submitting}
                    onClick={handleSubmit}
                >
                  {submitting ? "Mengirim..." : "Kirim Laporan"}
                </Button>
              </div>
            </>
        )}
      </div>
  );
}

export default function NewCasePage() {
  return (
      <RoleGuard allow={["CITIZEN"]}>
        <SubmitReportFlow />
      </RoleGuard>
  );
}