"use client";

import { LocationPicker } from "@/components/map/location-picker";
import type { LatLng } from "@/components/map/map-types";
import { useEffect, useMemo, useRef, useState } from "react";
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

type ProblemTypeOption = { label: string; desc: string };

// Jenis permasalahan spesifik per kategori pemeliharaan (kode work item proyek
// "Pemeliharaan Infrastruktur Berkala" di DemoDataSeeder: WI-201..WI-205).
// Opsi ini murni UI (tidak mengubah skema database/API) — lihat handleSubmit
// untuk bagaimana nilainya diteruskan ke backend lewat deskripsi laporan.
const CATEGORY_PROBLEM_TYPES: Record<string, ProblemTypeOption[]> = {
  "WI-201": [
    { label: "Pelapisan Ulang Permukaan Jalan", desc: "Pelapisan ulang aspal pada badan jalan utama." },
    { label: "Penambalan Lubang dan Kerusakan Lokal", desc: "Penanganan lubang, ambles, dan titik-titik rusak pada badan jalan." },
    { label: "Perbaikan Jalan Retak", desc: "Perbaikan permukaan jalan yang mengalami retakan." },
    { label: "Lainnya / Belum Diketahui", desc: "Reviewer akan membantu menentukan bagian yang tepat." },
  ],
  "WI-202": [
    { label: "Saluran Tersumbat", desc: "Saluran air tidak lancar karena sampah atau endapan." },
    { label: "Penutup Drainase Rusak", desc: "Tutup saluran rusak, hilang, atau tidak rapat." },
    { label: "Saluran Rusak", desc: "Dinding atau struktur saluran mengalami kerusakan." },
    { label: "Air Meluap", desc: "Air meluap dari saluran saat hujan atau debit tinggi." },
    { label: "Lainnya / Belum Diketahui", desc: "Reviewer akan membantu menentukan bagian yang tepat." },
  ],
  "WI-203": [
    { label: "Ubin Trotoar Rusak", desc: "Ubin trotoar pecah, terangkat, atau tidak rata." },
    { label: "Trotoar Terhalang", desc: "Jalur pejalan kaki terhalang oleh benda atau aktivitas tertentu." },
    { label: "Ramp Difabel Rusak", desc: "Fasilitas akses bagi penyandang disabilitas mengalami kerusakan." },
    { label: "Fasilitas Pejalan Kaki Rusak", desc: "Fasilitas pendukung pejalan kaki mengalami kerusakan." },
    { label: "Lainnya / Belum Diketahui", desc: "Reviewer akan membantu menentukan bagian yang tepat." },
  ],
  "WI-204": [
    { label: "Lampu Jalan Mati", desc: "Lampu penerangan jalan tidak menyala." },
    { label: "Lampu Jalan Rusak", desc: "Unit atau komponen lampu mengalami kerusakan." },
    { label: "Tiang PJU Rusak", desc: "Tiang penerangan jalan miring, keropos, atau rusak." },
    { label: "Penerangan Kurang", desc: "Area jalan memiliki pencahayaan yang tidak memadai." },
    { label: "Lainnya / Belum Diketahui", desc: "Reviewer akan membantu menentukan bagian yang tepat." },
  ],
  "WI-205": [
    { label: "Marka Jalan Pudar", desc: "Marka jalan mulai memudar atau tidak terlihat jelas." },
    { label: "Rambu Rusak", desc: "Rambu lalu lintas rusak atau tidak terbaca." },
    { label: "Rambu Hilang", desc: "Rambu lalu lintas tidak tersedia pada lokasi yang diperlukan." },
    { label: "Posisi Rambu Tidak Tepat", desc: "Posisi rambu tidak sesuai atau mengganggu fungsi informasinya." },
    { label: "Lainnya / Belum Diketahui", desc: "Reviewer akan membantu menentukan bagian yang tepat." },
  ],
};

const CATEGORY_ICON: Record<string, string> = {
  "WI-201": "construction",
  "WI-202": "water_drop",
  "WI-203": "directions_walk",
  "WI-204": "light_mode",
  "WI-205": "signpost",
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
  const [problemType, setProblemType] = useState<string>("");
  const preselectedItem = useRef<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [position, setPosition] = useState<LatLng | null>(null);
  const [locationText, setLocationText] = useState("");

  const [confirmTruth, setConfirmTruth] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ caseNumber: string } | null>(null);
  const [failedUploads, setFailedUploads] = useState<string[]>([]);
  const [rejectedPhotos, setRejectedPhotos] = useState<string[]>([]);

  useEffect(() => {
    publicApi
        .listProjects()
        .then((ps) => {
          setProjects(ps);
          const sp = new URLSearchParams(window.location.search);
          const qProject = sp.get("projectId");
          const qItem = sp.get("workItemId");
          const initial = ps.find((p) => p.id === qProject) ?? ps[0];
          if (initial) {
            setProjectId(initial.id);
            if (qItem && initial.id === qProject) preselectedItem.current = qItem;
          }
        })
        .catch((e) => setLoadError(e.message ?? "Gagal memuat daftar proyek."));
  }, []);

  useEffect(() => {
    if (!projectId) return;
    publicApi
        .listWorkItems(projectId)
        .then((items) => {
          setWorkItems(items);
          const wanted = items.find((i) => i.id === preselectedItem.current);
          // Tidak ada pilihan default: warga harus memilih sendiri bagian jalan yang
          // bermasalah (kecuali item sudah ditentukan lewat tautan khusus/deep link).
          setWorkItemId(wanted?.id ?? "");
          setProblemType("");
          if (wanted) setStep(2);
          preselectedItem.current = null;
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
  // Pilihan "jenis permasalahan" yang berlaku untuk bagian/kategori yang sedang
  // dipilih. undefined kalau bagian ini tidak punya sub-kategori (mis. proyek
  // ruas jalan spesifik yang bagiannya sudah cukup rinci sendiri).
  const problemTypeOptions = selectedWorkItem ? CATEGORY_PROBLEM_TYPES[selectedWorkItem.code] : undefined;

  function handleSelectWorkItem(id: string) {
    setWorkItemId(id);
    setProblemType(""); // reset: jangan simpan pilihan jenis permasalahan dari kategori sebelumnya
  }

  function handleCancel() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/dashboard");
    }
  }

  const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

  function handleFiles(files: FileList | null) {
    if (!files) return;
    const candidates = Array.from(files).slice(0, 5 - photos.length);
    const accepted: File[] = [];
    const rejected: string[] = [];
    for (const f of candidates) {
      if (f.size > MAX_PHOTO_BYTES) {
        rejected.push(f.name);
      } else {
        accepted.push(f);
      }
    }
    setRejectedPhotos(rejected);
    if (accepted.length > 0) {
      setPhotos((prev) => [...prev, ...accepted].slice(0, 5));
    }
  }

  async function handleSubmit() {
    setSubmitError(null);
    setSubmitting(true);
    try {
      // Backend belum punya kolom tersendiri untuk "jenis permasalahan spesifik",
      // jadi disertakan sebagai baris tambahan pada deskripsi supaya tetap tercatat
      // dan terlihat oleh reviewer/dinas, tanpa perlu ubah skema database/API.
      const fullDescription = problemType
          ? `${description.trim()}\n\nJenis permasalahan spesifik: ${problemType}`
          : description.trim();
      const created = await citizenApi.submitCase({
        projectId,
        workItemId,
        title: title.trim(),
        description: fullDescription,
        latitude: position ? position.lat : null,
        longitude: position ? position.lng : null,
        locationText: locationText.trim() || null,
      });
      // Laporan tetap terkirim walau ada foto yang gagal diunggah, tapi warga harus
      // langsung diberi tahu foto mana yang gagal, bukan didiamkan begitu saja.
      const failed: string[] = [];
      for (const file of photos) {
        try {
          await citizenApi.uploadEvidence(created.id, file);
        } catch {
          failed.push(file.name);
        }
      }
      setFailedUploads(failed);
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
          {failedUploads.length > 0 && (
            <div className="w-full rounded-lg border border-status-amber-text/40 bg-status-amber-bg p-3.5 text-left flex flex-col gap-1">
              <span className="font-label text-label-md text-status-amber-text">
                {failedUploads.length} foto gagal diunggah: {failedUploads.join(", ")}
              </span>
              <span className="font-body text-body-sm text-status-amber-text">
                Laporan Anda tetap terkirim. Silakan unggah ulang foto ini dari halaman detail laporan.
              </span>
            </div>
          )}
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
                  <h2 className="font-label text-label-lg text-navy">2. Bagian jalan yang bermasalah</h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Pilih yang paling sesuai. Tidak yakin? Pilih "Lainnya / Belum Diketahui", nanti reviewer yang mengarahkannya ke bagian yang tepat.
                  </p>
                </div>
                <div className="flex flex-col gap-3" role="radiogroup" aria-label="Bagian jalan yang bermasalah">
                  {workItems.map((w, i) => (
                      <label
                          key={w.id}
                          className={`rounded-xl bg-light-surface-container border-2 p-4 card-shadow-sm flex items-start gap-3.5 cursor-pointer ${
                              workItemId === w.id ? "border-teal" : w.code === "WI-099" ? "border-dashed border-light-outline" : "border-soft-gray"
                          }`}
                      >
                        <input
                            type="radio"
                            name="workItem"
                            checked={workItemId === w.id}
                            onChange={() => handleSelectWorkItem(w.id)}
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

              {problemTypeOptions && (
                  <section className="flex flex-col gap-3">
                    <div className="flex flex-col gap-0.5">
                      <h2 className="font-label text-label-lg text-navy">3. Jenis Permasalahan</h2>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Pilih jenis permasalahan yang paling sesuai dengan kondisi di lapangan untuk kategori{" "}
                        <span className="font-label">{selectedWorkItem?.name}</span>.
                      </p>
                    </div>
                    <div className="flex flex-col gap-3" role="radiogroup" aria-label="Jenis permasalahan">
                      {problemTypeOptions.map((opt) => {
                        const isOther = opt.label.startsWith("Lainnya");
                        return (
                            <label
                                key={opt.label}
                                className={`rounded-xl bg-light-surface-container border-2 p-4 card-shadow-sm flex items-start gap-3.5 cursor-pointer ${
                                    problemType === opt.label
                                        ? "border-teal"
                                        : isOther
                                            ? "border-dashed border-light-outline"
                                            : "border-soft-gray"
                                }`}
                            >
                              <input
                                  type="radio"
                                  name="problemType"
                                  checked={problemType === opt.label}
                                  onChange={() => setProblemType(opt.label)}
                                  className="mt-1 text-teal focus:ring-teal"
                              />
                              <div className="w-10 h-10 rounded-DEFAULT bg-status-teal-bg text-status-teal-text flex items-center justify-center shrink-0">
                                <Icon
                                    name={isOther ? "help" : CATEGORY_ICON[selectedWorkItem!.code] ?? "report"}
                                    className="text-title-md"
                                />
                              </div>
                              <div className="flex flex-col gap-0.5 flex-1">
                                <span className="font-title text-title-md text-navy">{opt.label}</span>
                                <span className="font-body text-body-sm text-light-on-surface-variant">{opt.desc}</span>
                              </div>
                            </label>
                        );
                      })}
                    </div>
                  </section>
              )}

              <div className="flex gap-3 pt-1">
                <CancelButton onClick={handleCancel} />
                <Button
                    full
                    icon="arrow_forward"
                    disabled={!projectId || !workItemId || (!!problemTypeOptions && !problemType)}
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
                <div className="flex flex-col gap-1">
                  <h2 className="font-title text-title-md text-navy">Lokasi Kerusakan</h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Tunjukkan di mana jalan atau bagian yang bermasalah berada, supaya reviewer dan dinas bisa
                    menemukannya. Isi alamat atau tandai titik di peta (lebih baik keduanya).
                  </p>
                </div>
                <LocationPicker
                  value={position}
                  onChange={setPosition}
                  text={locationText}
                  onTextChange={setLocationText}
                />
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

                {rejectedPhotos.length > 0 && (
                    <p className="font-body text-body-sm text-status-red-text">
                      {rejectedPhotos.length === 1
                          ? `Foto "${rejectedPhotos[0]}" `
                          : `${rejectedPhotos.length} foto (${rejectedPhotos.join(", ")}) `}
                      melebihi 5MB dan tidak ditambahkan. Kompres atau pilih foto lain.
                    </p>
                )}

                <span className="font-body text-body-sm text-light-on-surface-variant">
              Maksimal 5MB per foto (JPG, PNG, atau PDF).
            </span>
              </Card>

              {!(position || locationText.trim().length >= 5) && (
                <p className="font-body text-body-sm text-status-amber-text">
                  Lokasi wajib diisi: tulis alamat/patokan (minimal 5 huruf) atau tandai titik di peta.
                </p>
              )}

              <div className="flex flex-wrap gap-3">
                <CancelButton onClick={handleCancel} />
                <Button variant="secondary" icon="arrow_back" onClick={() => setStep(1)}>
                  Kembali
                </Button>
                <Button
                    full
                    icon="arrow_forward"
                    disabled={!title.trim() || !description.trim() || !(position || locationText.trim().length >= 5)}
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
                  {problemType && (
                      <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Jenis Permasalahan
                    </span>
                        <span className="font-body text-body-md text-navy">{problemType}</span>
                      </div>
                  )}
                  <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Judul &amp; Uraian
                </span>
                    <span className="font-title text-title-md text-navy">{title}</span>
                    <p className="font-body text-body-sm text-charcoal">{description}</p>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-md text-light-on-surface-variant">Lokasi</span>
                    <span className="font-body text-body-md text-navy">
                      {locationText.trim() || "Tanpa keterangan alamat"}
                    </span>
                    {position && (
                      <span className="font-mono text-mono-sm text-teal tabular-nums">
                        {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
                      </span>
                    )}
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