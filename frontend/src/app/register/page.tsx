"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";
import { Button, ErrorBanner, Icon } from "@/components/ui";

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
      router.push("/login?registered=1");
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
      <div className="min-h-screen flex flex-col bg-deep-navy px-5 pt-8 pb-10 relative overflow-hidden">
        <svg
            className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
            viewBox="0 0 390 844"
            fill="none"
            aria-hidden="true"
        >
          <path d="M-40 60 C 80 10, 190 120, 430 45" stroke="#2DD4BF" strokeWidth="1" />
          <path d="M-40 95 C 95 45, 205 155, 430 80" stroke="#2DD4BF" strokeWidth="1" />
          <path d="M-40 600 C 80 540, 210 660, 430 585" stroke="#2DD4BF" strokeWidth="1" />
          <path d="M-40 635 C 95 575, 225 695, 430 620" stroke="#2DD4BF" strokeWidth="1" />
        </svg>

        <main className="relative z-10 flex flex-col gap-6 w-full max-w-sm mx-auto">
          <header className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/jalanbukti-logo.png" alt="JalanBukti" className="w-8 h-8 rounded-md shrink-0" />
              <span className="font-headline text-headline-sm text-dark-on-surface">
              JalanBukti
            </span>
            </div>
            <h1 className="font-headline text-display-lg-mobile text-dark-on-surface text-balance">
              Buat Akun
              <span className="text-teal-bright block">Warga Pelapor.</span>
            </h1>
          </header>

          <section className="rounded-xl bg-light-surface-container text-charcoal p-6 card-shadow flex flex-col gap-4">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {error && <ErrorBanner message={error} />}

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-navy">Nama Lengkap</span>
                <input
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama Anda"
                    className="w-full min-h-12 rounded-DEFAULT border border-light-outline bg-light-surface-container px-4 py-2.5 font-body text-body-md text-charcoal placeholder:text-light-on-surface-variant focus:border-teal focus-visible:ring-2 focus-visible:ring-teal focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-navy">Email</span>
                <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full min-h-12 rounded-DEFAULT border border-light-outline bg-light-surface-container px-4 py-2.5 font-body text-body-md text-charcoal placeholder:text-light-on-surface-variant focus:border-teal focus-visible:ring-2 focus-visible:ring-teal focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-navy">Kata Sandi</span>
                <div className="relative flex items-center">
                  <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimal 8 karakter"
                      className="w-full min-h-12 rounded-DEFAULT border border-light-outline bg-light-surface-container pl-4 pr-12 py-2.5 font-body text-body-md text-charcoal placeholder:text-light-on-surface-variant focus:border-teal focus-visible:ring-2 focus-visible:ring-teal focus:outline-none"
                  />
                  <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label="Tampilkan atau sembunyikan kata sandi"
                      className="absolute right-2 w-10 h-10 rounded-full flex items-center justify-center text-light-on-surface-variant hover:text-navy cursor-pointer"
                  >
                    <Icon name={showPassword ? "visibility_off" : "visibility"} className="text-title-md" />
                  </button>
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-navy">Konfirmasi Kata Sandi</span>
                <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi"
                    className="w-full min-h-12 rounded-DEFAULT border border-light-outline bg-light-surface-container px-4 py-2.5 font-body text-body-md text-charcoal placeholder:text-light-on-surface-variant focus:border-teal focus-visible:ring-2 focus-visible:ring-teal focus:outline-none"
                />
              </label>

              <Button type="submit" disabled={submitting} full>
                {submitting ? "Memproses..." : "Daftar"}
              </Button>
            </form>
          </section>

          <p className="text-center font-body text-body-sm text-dark-on-surface-variant">
            Sudah punya akun?{" "}
            <Link href="/login" className="text-teal-bright font-label">
              Masuk di sini
            </Link>
          </p>
        </main>
      </div>
  );
}