"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authApi, ApiError } from "@/lib/api";
import { Icon } from "@/components/ui";

function ResetPasswordForm() {
    const searchParams = useSearchParams();
    const token = searchParams.get("token") ?? "";

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (!token) {
            setError("Token pengaturan ulang kata sandi tidak ditemukan di URL.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setError("Konfirmasi kata sandi tidak cocok.");
            return;
        }
        setBusy(true);
        setError(null);
        try {
            const res = await authApi.resetPassword(token, newPassword);
            setSuccess(res.message);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Gagal memperbarui kata sandi.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="rounded-xl bg-light-surface-container text-charcoal p-6 card-shadow">
            {success ? (
                <div className="flex flex-col gap-4 items-center text-center">
                    <Icon name="check_circle" className="text-display-sm text-teal" />
                    <p className="font-body text-body-md text-charcoal">{success}</p>
                    <Link
                        href="/login"
                        className="w-full min-h-12 rounded-full bg-teal hover:bg-[#1D6662] text-white px-6 py-3 font-label text-label-lg flex items-center justify-center"
                    >
                        Masuk Sekarang
                    </Link>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    {error && (
                        <div role="alert" className="rounded-lg bg-status-red-bg border border-brand-red/30 px-3.5 py-2.5 text-status-red-text font-body text-body-sm">
                            {error}
                        </div>
                    )}
                    <label className="flex flex-col gap-1.5">
                        <span className="font-label text-label-md text-navy">Kata Sandi Baru (min. 8 karakter)</span>
                        <input
                            type="password"
                            required
                            minLength={8}
                            maxLength={72}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full min-h-12 rounded-DEFAULT border border-light-outline px-4 py-2.5 font-body text-body-md text-charcoal focus:border-teal focus:outline-none"
                        />
                    </label>
                    <label className="flex flex-col gap-1.5">
                        <span className="font-label text-label-md text-navy">Konfirmasi Kata Sandi Baru</span>
                        <input
                            type="password"
                            required
                            minLength={8}
                            maxLength={72}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full min-h-12 rounded-DEFAULT border border-light-outline px-4 py-2.5 font-body text-body-md text-charcoal focus:border-teal focus:outline-none"
                        />
                    </label>
                    <button
                        type="submit"
                        disabled={busy}
                        className="w-full min-h-12 rounded-full bg-teal hover:bg-[#1D6662] disabled:opacity-60 text-white px-6 py-3 font-label text-label-lg transition-colors cursor-pointer"
                    >
                        {busy ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
                    </button>
                </form>
            )}
        </section>
    );
}

export default function ResetPasswordPage() {
    return (
        <div className="min-h-screen flex flex-col justify-center bg-deep-navy px-5 py-10">
            <main className="w-full max-w-sm mx-auto flex flex-col gap-6">
                <h1 className="font-headline text-headline-md text-dark-on-surface text-center">
                    Buat Kata Sandi Baru
                </h1>
                <Suspense fallback={<div className="text-dark-on-surface text-center">Memuat...</div>}>
                    <ResetPasswordForm />
                </Suspense>
            </main>
        </div>
    );
}