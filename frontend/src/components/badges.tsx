import type { CaseStatus, ClosureOutcome, PublicationStatus, Role } from "@/types/api";

const CASE_STATUS_META: Record<CaseStatus, { label: string; bg: string; text: string }> = {
  SCREENING: { label: "Screening", bg: "bg-status-gray-bg", text: "text-status-gray-text" },
  NEEDS_INFO: { label: "Perlu Informasi", bg: "bg-status-amber-bg", text: "text-status-amber-text" },
  WAITING_INSTITUTION: {
    label: "Menunggu Institusi",
    bg: "bg-status-blue-bg",
    text: "text-status-blue-text",
  },
  IN_REVIEW: { label: "Dalam Peninjauan", bg: "bg-status-purple-bg", text: "text-status-purple-text" },
  CORRECTION: { label: "Tindakan Korektif", bg: "bg-status-amber-bg", text: "text-status-amber-text" },
  CLOSED: { label: "Ditutup", bg: "bg-status-green-bg", text: "text-status-green-text" },
};

const PUBLICATION_META: Record<PublicationStatus, { label: string; bg: string; text: string }> = {
  PENDING: { label: "Menunggu Publikasi", bg: "bg-status-gray-bg", text: "text-status-gray-text" },
  APPROVED: { label: "Dipublikasikan", bg: "bg-status-teal-bg", text: "text-status-teal-text" },
  REJECTED: { label: "Tidak Dipublikasikan", bg: "bg-status-red-bg", text: "text-status-red-text" },
};

const OUTCOME_META: Record<ClosureOutcome, { label: string; bg: string; text: string }> = {
  RESOLVED_WITH_EVIDENCE: {
    label: "Terselesaikan dengan Bukti",
    bg: "bg-status-green-bg",
    text: "text-status-green-text",
  },
  RESOLVED_WITH_LIMITATIONS: {
    label: "Terselesaikan dengan Keterbatasan",
    bg: "bg-status-amber-bg",
    text: "text-status-amber-text",
  },
  INSUFFICIENT_EVIDENCE: {
    label: "Bukti Tidak Memadai",
    bg: "bg-status-red-bg",
    text: "text-status-red-text",
  },
};

// Label peran untuk ditampilkan ke pengguna. "Warga" dipakai di seluruh aplikasi
// untuk peran CITIZEN, dan "Institusi" untuk INSTITUTION, supaya kode peran mentah
// dari backend (mis. "CITIZEN") tidak pernah bocor langsung ke tampilan.
const ROLE_META: Record<Role, { label: string; bg: string; text: string }> = {
  CITIZEN: { label: "Warga", bg: "bg-status-teal-bg", text: "text-status-teal-text" },
  REVIEWER: { label: "Reviewer", bg: "bg-status-blue-bg", text: "text-status-blue-text" },
  INSTITUTION: { label: "Institusi", bg: "bg-status-purple-bg", text: "text-status-purple-text" },
  ADMIN: { label: "Admin", bg: "bg-status-gray-bg", text: "text-status-gray-text" },
};

export function roleLabel(role: string): string {
  return (ROLE_META as Record<string, { label: string }>)[role]?.label ?? role;
}

function Pill({ bg, text, label }: { bg: string; text: string; label: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full ${bg} ${text} px-3 py-1 font-label text-label-sm whitespace-nowrap`}
    >
      {label}
    </span>
  );
}

/**
 * "Dalam Peninjauan" dipakai untuk dua tahap berbeda. Bila diketahui apakah kasus sudah diteruskan
 * ke dinas (`forwarded`), labelnya dibuat spesifik supaya tidak membingungkan.
 */
export function CaseStatusBadge({ status, forwarded }: { status: CaseStatus; forwarded?: boolean }) {
  const meta = CASE_STATUS_META[status];
  if (status === "IN_REVIEW" && forwarded !== undefined) {
    return <Pill {...meta} label={forwarded ? "Menilai Tanggapan Dinas" : "Diperiksa Reviewer"} />;
  }
  return <Pill {...meta} />;
}

export function PublicationBadge({ status }: { status: PublicationStatus }) {
  const meta = PUBLICATION_META[status];
  return <Pill {...meta} />;
}

export function OutcomeBadge({ outcome }: { outcome: ClosureOutcome }) {
  const meta = OUTCOME_META[outcome];
  return <Pill {...meta} />;
}

export function SimulatedBadge({ label = "Data Simulasi" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft border border-light-outline-variant px-3 py-1 font-label text-label-sm text-light-primary">
      <span className="material-symbols-outlined text-body-sm text-accent" aria-hidden="true">
        science
      </span>
      {label}
    </span>
  );
}

const CASE_STATUS_HINT: Record<CaseStatus, { text: string; action: boolean }> = {
  SCREENING: { text: "Reviewer sedang memeriksa laporan Anda. Belum perlu tindakan.", action: false },
  NEEDS_INFO: { text: "Reviewer butuh jawaban Anda. Buka laporan dan kirim informasi tambahan.", action: true },
  WAITING_INSTITUTION: { text: "Sudah diteruskan ke dinas terkait. Menunggu tanggapan mereka.", action: false },
  IN_REVIEW: { text: "Reviewer sedang meninjau laporan Anda. Belum perlu tindakan.", action: false },
  CORRECTION: { text: "Dinas diminta memperbaiki dan mengunggah bukti perbaikan.", action: false },
  CLOSED: { text: "Laporan selesai. Lihat hasil dan bukti penyelesaian.", action: false },
};

export function caseStatusHint(status: CaseStatus, forwarded?: boolean) {
  if (status === "IN_REVIEW" && forwarded !== undefined) {
    return {
      text: forwarded
        ? "Reviewer sedang menilai tanggapan dan perbaikan dari dinas. Belum perlu tindakan."
        : "Reviewer sedang memeriksa laporan Anda lebih lanjut sebelum meneruskannya ke dinas. Belum perlu tindakan.",
      action: false,
    };
  }
  return CASE_STATUS_HINT[status];
}

export function caseStatusLabel(status: string): string {
  return CASE_STATUS_META[status as CaseStatus]?.label ?? status;
}
