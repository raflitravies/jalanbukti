"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, roleHome } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";
import { Button, ErrorBanner, Icon } from "@/components/ui";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function doLogin(loginEmail: string, loginPassword: string): Promise<void> {
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(loginEmail, loginPassword);
      router.push(roleHome(user.role));
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
      } else {
        setError("Gagal masuk. Periksa koneksi Anda dan coba lagi.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    doLogin(email, password);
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
            Masuk ke
            <span className="text-teal-bright block">Platform Akuntabilitas.</span>
          </h1>
        </header>

        <section className="rounded-xl bg-light-surface-container text-charcoal p-6 card-shadow flex flex-col gap-4">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && <ErrorBanner message={error} />}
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full min-h-12 rounded-DEFAULT border border-light-outline bg-light-surface-container pl-4 pr-12 py-2.5 font-body text-body-md text-charcoal focus:border-teal focus-visible:ring-2 focus-visible:ring-teal focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Tampilkan atau sembunyikan kata sandi"
                  className="absolute right-2 w-10 h-10 rounded-full flex items-center justify-center text-light-on-surface-variant hover:text-navy"
                >
                  <Icon name={showPassword ? "visibility_off" : "visibility"} className="text-title-md" />
                </button>
              </div>
            </label>

            <Button type="submit" disabled={submitting} full>
              {submitting ? "Memproses..." : "Masuk"}
            </Button>
          </form>
        </section>

        <p className="text-center font-body text-body-sm text-dark-on-surface-variant">
          Belum punya akun?{" "}
          <Link href="/register" className="text-teal-bright font-label">
            Daftar di sini
          </Link>
        </p>
      </main>
    </div>
  );
}
