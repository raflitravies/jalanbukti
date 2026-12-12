"use client";

import { Icon } from "@/components/ui";

export default function GlobalError({
                                        reset,
                                    }: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <div className="min-h-screen bg-light-surface flex flex-col items-center justify-center px-5 text-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-status-red-bg text-brand-red flex items-center justify-center">
                <Icon name="error_outline" className="text-display-sm" />
            </div>
            <h1 className="font-headline text-headline-md text-navy">Terjadi Gangguan Sistem</h1>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                Maaf, halaman gagal dimuat sementara waktu. Silakan coba muat ulang.
            </p>
            <button
                type="button"
                onClick={() => reset()}
                className="mt-2 rounded-full bg-teal hover:bg-[#1D6662] text-white px-6 py-3 font-label text-label-md transition-colors cursor-pointer"
            >
                Muat Ulang Halaman
            </button>
        </div>
    );
}