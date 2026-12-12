"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { authApi, ApiError } from "@/lib/api";
import { Icon } from "@/components/ui";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
            const res = await authApi.forgotPassword(email.trim());
            setMessage(res.message);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Gagal memproses permintaan.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="min-h-screen flex flex-col justify-center bg-deep-navy px-5 py-10">
            <main className="w-full max-w-sm mx-auto flex flex-col gap-6">
                <header className="flex flex-col gap-2">
                    <Link href="/login" className="inline-flex items-center gap-1.5 font-label text-label-md text-teal-bright hover:underline w-fit">
                        <Icon name="arrow_back" className="text-body-md" />
                        <span>Kembali ke Masuk</span>
                    </Link>
                    <h1 className="font-headline text-headline-md text-dark-on-surface">
                        Lupa Kata Sandi
                    </h1>
                    <p className="font-body text-body-sm text-dark-on-surface-variant">
                        Masukkan email akun Anda untuk menerima tautan pengaturan ulang kata sandi.
                    </p>
                </header>

                <section className="rounded-xl bg-light-surface-container text-charcoal p-6 card-shadow">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        {message && (
                            <div className="rounded-lg bg-status-green-bg border border-status-green-text/20 px-3.5 py-2.5 flex items-start gap-2.5 text-status-green-text">
                                <Icon name="mark_email_read" className="text-title-md shrink-0 mt-0.5" />
                                <p className="font-body text-body-sm">{message}</p>
                            </div>
                        )}
                        {error && (
                            <div role="alert" className="rounded-lg bg-status-red-bg border border-brand-red/30 px-3.5 py-2.5 text-status-red-text font-body text-body-sm">
                                {error}
                            </div>
                        )}
                        <label className="flex flex-col gap-1.5">
                            <span className="font-label text-label-md text-navy">Email Terdaftar</span>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="nama@email.com"
                                className="w-full min-h-12 rounded-DEFAULT border border-light-outline bg-light-surface-container px-4 py-2.5 font-body text-body-md text-charcoal focus:border-teal focus:outline-none"
                            />
                        </label>
                        <button
                            type="submit"
                            disabled={busy}
                            className="w-full min-h-12 rounded-full bg-teal hover:bg-[#1D6662] disabled:opacity-60 text-white px-6 py-3 font-label text-label-lg transition-colors cursor-pointer"
                        >
                            {busy ? "Mengirim..." : "Kirim Tautan Reset"}
                        </button>
                    </form>
                </section>
            </main>
        </div>
    );
}