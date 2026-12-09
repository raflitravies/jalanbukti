import type { CaseStatus, ClosureOutcome, PublicationStatus } from "@/types/api";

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

function Pill({ bg, text, label }: { bg: string; text: string; label: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full ${bg} ${text} px-3 py-1 font-label text-label-md whitespace-nowrap`}
    >
      {label}
    </span>
  );
}

export function CaseStatusBadge({ status }: { status: CaseStatus }) {
  const meta = CASE_STATUS_META[status];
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
    <span className="inline-flex items-center gap-1 rounded-full bg-navy border border-dark-outline px-3 py-1 font-label text-label-md text-dark-on-surface-variant">
      <span className="material-symbols-outlined text-body-sm text-amber" aria-hidden="true">
        science
      </span>
      {label}
    </span>
  );
}
