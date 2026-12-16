"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";
import { Button, ErrorBanner, Icon, inputClass } from "@/components/ui";
import { AuthLayout } from "@/components/auth-layout";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    if (password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }

    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next ? `/login?registered=1&next=${encodeURIComponent(next)}` : "/login?registered=1");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Gagal mendaftar. Periksa koneksi Anda dan coba lagi.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="flex flex-col gap-gutter-sm">
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
          Buat Akun <span className="text-accent">Warga Pelapor.</span>
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Daftar untuk mengirim bukti lapangan dan memantau tindak lanjut laporan Anda.
        </p>
      </div>

      <section className="rounded-xl border border-light-outline-variant bg-light-surface-container p-gutter-xl shadow-sm">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {error && <ErrorBanner message={error} />}

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface">Nama Lengkap</span>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama Anda"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface">Kata Sandi</span>
            <div className="relative flex items-center">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className={`${inputClass} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Tampilkan atau sembunyikan kata sandi"
                className="absolute right-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-light-on-surface-variant transition-colors duration-state-change hover:bg-accent-soft hover:text-light-primary"
              >
                <Icon name={showPassword ? "visibility_off" : "visibility"} className="text-title-md" />
              </button>
            </div>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface">Konfirmasi Kata Sandi</span>
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi"
              className={inputClass}
            />
          </label>

          <Button type="submit" disabled={submitting} full className="mt-gutter-xs">
            {submitting ? "Memproses..." : "Daftar"}
          </Button>
        </form>
      </section>

      <p className="text-center font-body text-body-md text-light-on-surface-variant">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-label text-label-lg text-accent hover:text-light-primary">
          Masuk di sini
        </Link>
      </p>
    </AuthLayout>
  );
}
