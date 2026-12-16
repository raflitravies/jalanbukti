"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AuthLayout } from "@/components/auth-layout";
import { Button, ErrorBanner, Icon, SuccessBanner, inputClass } from "@/components/ui";
import { authApi, ApiError } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await authApi.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal mengirim permintaan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="flex flex-col gap-gutter-sm">
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
          Lupa <span className="text-accent">Kata Sandi?</span>
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat kata sandi baru.
        </p>
      </div>

      <section className="rounded-xl border border-light-outline-variant bg-light-surface-container p-gutter-xl shadow-card">
        {sent ? (
          <div className="flex flex-col gap-gutter-md">
            <SuccessBanner message="Jika email terdaftar, tautan atur ulang kata sandi sudah dikirim. Cek kotak masuk dan folder spam. Tautan berlaku 30 menit." />
            <Link
              href="/login"
              className="inline-flex items-center gap-2 font-label text-label-lg text-accent hover:text-light-primary"
            >
              <Icon name="arrow_back" className="text-title-md" />
              Kembali ke halaman masuk
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            {error && <ErrorBanner message={error} />}
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface">Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className={inputClass}
              />
            </label>
            <Button type="submit" full disabled={submitting}>
              {submitting ? "Mengirim..." : "Kirim Tautan Atur Ulang"}
            </Button>
          </form>
        )}
      </section>

      {!sent && (
        <p className="text-center font-body text-body-md text-light-on-surface-variant">
          Ingat kata sandi?{" "}
          <Link href="/login" className="font-label text-label-lg text-accent hover:text-light-primary">
            Masuk di sini
          </Link>
        </p>
      )}
    </AuthLayout>
  );
}
