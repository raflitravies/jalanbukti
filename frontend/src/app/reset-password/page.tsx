"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { AuthLayout } from "@/components/auth-layout";
import { Button, ErrorBanner, Icon, SuccessBanner, inputClass } from "@/components/ui";
import { authApi, ApiError } from "@/lib/api";

const subscribe = () => () => {};

export default function ResetPasswordPage() {
  const token = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get("token") ?? "",
    () => "",
  );
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }
    if (password !== confirm) {
      setError("Konfirmasi kata sandi tidak sama.");
      return;
    }
    setSubmitting(true);
    try {
      await authApi.resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal mengubah kata sandi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="flex flex-col gap-gutter-sm">
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
          Buat <span className="text-accent">Kata Sandi Baru.</span>
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Pilih kata sandi baru yang kuat untuk akun Anda.
        </p>
      </div>

      <section className="rounded-xl border border-light-outline-variant bg-light-surface-container p-gutter-xl shadow-card">
        {done ? (
          <div className="flex flex-col gap-gutter-md">
            <SuccessBanner message="Kata sandi berhasil diubah. Silakan masuk dengan kata sandi baru." />
            <Link href="/login" className="inline-flex">
              <Button full>Ke Halaman Masuk</Button>
            </Link>
          </div>
        ) : !token ? (
          <div className="flex flex-col gap-gutter-md">
            <ErrorBanner message="Tautan atur ulang tidak lengkap. Minta tautan baru dari halaman lupa kata sandi." />
            <Link
              href="/forgot-password"
              className="inline-flex items-center gap-2 font-label text-label-lg text-accent hover:text-light-primary"
            >
              <Icon name="mail" className="text-title-md" />
              Minta tautan baru
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            {error && <ErrorBanner message={error} />}
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface">Kata Sandi Baru</span>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Tampilkan atau sembunyikan kata sandi"
                  className="absolute right-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-light-on-surface-variant transition-colors hover:bg-accent-soft hover:text-light-primary cursor-pointer"
                >
                  <Icon name={showPassword ? "visibility_off" : "visibility"} className="text-title-md" />
                </button>
              </div>
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface">Ulangi Kata Sandi Baru</span>
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Ulangi kata sandi"
                className={inputClass}
              />
            </label>
            <Button type="submit" full disabled={submitting}>
              {submitting ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
            </Button>
          </form>
        )}
      </section>
    </AuthLayout>
  );
}
