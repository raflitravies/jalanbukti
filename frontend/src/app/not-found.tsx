import Link from "next/link";
import { Icon } from "@/components/ui";

export default function NotFound() {
    return (
        <div className="min-h-screen bg-light-surface flex flex-col items-center justify-center px-5 text-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-status-teal-bg text-teal flex items-center justify-center">
                <Icon name="wrong_location" className="text-display-sm" />
            </div>
            <p className="font-mono text-mono-md text-teal font-semibold">404</p>
            <h1 className="font-headline text-headline-md text-navy">Halaman Tidak Ditemukan</h1>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                Tautan yang Anda buka mungkin sudah dipindahkan atau nomor kasus tidak tersedia untuk publik.
            </p>
            <Link
                href="/"
                className="mt-2 rounded-full bg-teal hover:bg-[#1D6662] text-white px-6 py-3 font-label text-label-md transition-colors"
            >
                Kembali ke Beranda
            </Link>
        </div>
    );
}