package com.jalanbukti.casework.domain;

public enum ClosureOutcome {
    RESOLVED_WITH_EVIDENCE,
    RESOLVED_WITH_LIMITATIONS,
    INSUFFICIENT_EVIDENCE;

    /**
     * Label berbahasa Indonesia yang aman ditampilkan ke warga/publik. Dipakai di
     * tempat-tempat yang menyusun teks linimasa kasus (mis. event CASE_CLOSED) supaya
     * kode enum mentah seperti "INSUFFICIENT_EVIDENCE" tidak pernah bocor ke publik.
     */
    public String label() {
        return switch (this) {
            case RESOLVED_WITH_EVIDENCE -> "Terselesaikan dengan Bukti";
            case RESOLVED_WITH_LIMITATIONS -> "Terselesaikan dengan Keterbatasan";
            case INSUFFICIENT_EVIDENCE -> "Bukti Tidak Memadai";
        };
    }
}