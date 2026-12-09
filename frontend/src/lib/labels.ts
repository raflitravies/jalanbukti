import { CaseStatus, ClosureOutcome, PublicationStatus, Role } from "@/types/jalanbukti";

export const CASE_STATUS_LABEL: Record<CaseStatus, string> = {
    SCREENING: "Menunggu Screening",
    NEEDS_INFO: "Perlu Info Tambahan",
    WAITING_INSTITUTION: "Menunggu Tanggapan Institusi",
    IN_REVIEW: "Dalam Pemeriksaan",
    CORRECTION: "Tindak Lanjut Korektif",
    CLOSED: "Kasus Ditutup",
};

export const CASE_STATUS_BADGE: Record<CaseStatus, string> = {
    SCREENING: "bg-slate-100 text-slate-800 border-slate-300",
    NEEDS_INFO: "bg-amber-50 text-amber-800 border-amber-300",
    WAITING_INSTITUTION: "bg-blue-50 text-blue-800 border-blue-300",
    IN_REVIEW: "bg-indigo-50 text-indigo-800 border-indigo-300",
    CORRECTION: "bg-orange-50 text-orange-800 border-orange-300",
    CLOSED: "bg-emerald-50 text-emerald-800 border-emerald-300",
};

export const OUTCOME_LABEL: Record<ClosureOutcome, string> = {
    RESOLVED_WITH_EVIDENCE: "Selesai Didukung Bukti",
    RESOLVED_WITH_LIMITATIONS: "Selesai dengan Keterbatasan",
    INSUFFICIENT_EVIDENCE: "Bukti Belum Mencukupi",
};

export const PUBLICATION_LABEL: Record<PublicationStatus, string> = {
    PENDING: "Menunggu Persetujuan Publikasi",
    APPROVED: "Disetujui Publik",
    REJECTED: "Publikasi Ditolak",
};

export const ROLE_LABEL: Record<Role, string> = {
    CITIZEN: "Warga Pelapor",
    REVIEWER: "Internal Reviewer",
    INSTITUTION: "Perwakilan Institusi",
    ADMIN: "Administrator",
};

export function formatDateTime(iso: string | null): string {
    if (!iso) return "-";
    return new Intl.DateTimeFormat("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(new Date(iso));
}

export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(amount);
}