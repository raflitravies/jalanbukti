"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, roleHome, DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/auth-context";
import { ApiError, authApi } from "@/lib/api";
import type { UserResponse } from "@/types/api";
import { Button, ErrorBanner, Icon, SuccessBanner, inputClass } from "@/components/ui";
import { AuthLayout } from "@/components/auth-layout";

type SignalState = "YELLOW" | "RED" | "GREEN";

const emptySubscribe = () => () => {};

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [signal, setSignal] = useState<SignalState>("YELLOW");
  const [animCycle, setAnimCycle] = useState(0);
  const [dismissedRegistered, setDismissedRegistered] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifiedUser, setVerifiedUser] = useState<UserResponse | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendNotice, setResendNotice] = useState<string | null>(null);

  const isRegisteredParam = useSyncExternalStore(
      emptySubscribe,
      () => new URLSearchParams(window.location.search).get("registered") === "1",
      () => false
  );
  const justRegistered = isRegisteredParam && !dismissedRegistered;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting || verifiedUser) return;

    setError(null);
    setUnverifiedEmail(false);
    setResendNotice(null);
    setDismissedRegistered(true);
    setSubmitting(true);
    setSignal("YELLOW");

    try {
      const user = await login(email.trim(), password);
      setVerifiedUser(user);
      setSignal("GREEN");
      setAnimCycle((c) => c + 1);

      setTimeout(() => {
        const next = new URLSearchParams(window.location.search).get("next");
        const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
        router.push(safeNext ?? roleHome(user.role));
      }, 1350);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setUnverifiedEmail(err.code === "EMAIL_NOT_VERIFIED");
      } else {
        setError("Email atau kata sandi tidak sesuai.");
        setUnverifiedEmail(false);
      }
      setSignal("RED");
      setAnimCycle((c) => c + 1);
      setSubmitting(false);
    }
  }

  async function handleResendVerification() {
    if (!email.trim() || resending) return;
    setResending(true);
    setResendNotice(null);
    try {
      const res = await authApi.resendVerification(email.trim());
      setResendNotice(res.message);
      setUnverifiedEmail(false);
      setError(null);
      setSignal("YELLOW");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal mengirim ulang tautan verifikasi.");
    } finally {
      setResending(false);
    }
  }

  function resetToReady() {
    if (error) {
      setError(null);
      setUnverifiedEmail(false);
      setSignal("YELLOW");
    }
  }

  function fillDemoAccount(demoEmail: string) {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    resetToReady();
  }

  const errRing = signal === "RED" ? "!border-brand-red focus:!ring-brand-red" : "";

  return (
      <AuthLayout>
        <div className="flex flex-col gap-gutter-sm">
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            Masuk ke <span className="text-accent">Platform Akuntabilitas.</span>
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Akses antrian peninjauan, pantau laporan warga, dan kelola tindak lanjut infrastruktur publik.
          </p>
        </div>

        <section
            key={signal === "RED" ? `err-${animCycle}` : "card"}
            className={`rounded-xl border border-light-outline-variant bg-light-surface-container p-gutter-xl shadow-sm ${
                signal === "RED" ? "animate-shake" : ""
            }`}
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            {error && (
                <div className="flex flex-col gap-gutter-xs">
                  <ErrorBanner message={error} />
                  {unverifiedEmail && (
                      <button
                          type="button"
                          disabled={resending}
                          onClick={handleResendVerification}
                          className="self-start font-label text-label-sm text-accent underline hover:text-light-primary disabled:opacity-50 cursor-pointer"
                      >
                        {resending ? "Mengirim ulang..." : "Kirim ulang tautan verifikasi"}
                      </button>
                  )}
                </div>
            )}
            {resendNotice && !error && <SuccessBanner message={resendNotice} />}
            {justRegistered && !error && !verifiedUser && (
                <SuccessBanner message="Akun berhasil dibuat. Cek kotak masuk atau folder spam email Anda, lalu klik tautan verifikasi sebelum masuk." />
            )}
            {verifiedUser && (
                <SuccessBanner message={`Berhasil masuk sebagai ${verifiedUser.name}.`} />
            )}

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface">Email</span>
              <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    resetToReady();
                  }}
                  placeholder="nama@email.com"
                  className={`${inputClass} ${errRing}`}
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface">Kata Sandi</span>
              <div className="relative flex items-center">
                <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      resetToReady();
                    }}
                    placeholder="Masukkan kata sandi"
                    className={`${inputClass} pr-12 ${errRing}`}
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

            <div className="-mt-gutter-xs flex justify-end">
              <Link
                  href="/forgot-password"
                  className="font-label text-label-md text-accent hover:text-light-primary"
              >
                Lupa kata sandi?
              </Link>
            </div>

            <Button type="submit" full disabled={submitting || Boolean(verifiedUser)} className="mt-gutter-xs">
              {verifiedUser ? "Mengalihkan..." : submitting ? "Memverifikasi..." : "Masuk"}
            </Button>
          </form>
        </section>

        <p className="text-center font-body text-body-md text-light-on-surface-variant">
          Belum punya akun?{" "}
          <Link href="/register" className="font-label text-label-lg text-accent hover:text-light-primary">
            Daftar di sini
          </Link>
        </p>

        <section className="rounded-xl border border-dashed border-light-outline-variant bg-light-surface-container-low p-gutter-lg flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs">
            <Icon name="science" className="text-title-md text-accent" />
            <h2 className="font-label text-label-lg text-light-on-surface">
              Akun Demo (Simulasi TECHCOMFEST 2027)
            </h2>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Klik salah satu peran di bawah untuk mengisi form otomatis, lalu tekan "Masuk". Semua akun demo
            memakai kata sandi yang sama: <span className="font-mono text-mono-sm text-accent">{DEMO_PASSWORD}</span>
          </p>
          <div className="grid grid-cols-2 gap-gutter-sm">
            {DEMO_ACCOUNTS.map((acc) => (
                <button
                    key={acc.email}
                    type="button"
                    onClick={() => fillDemoAccount(acc.email)}
                    className="flex items-center gap-gutter-xs rounded-lg border border-light-outline-variant bg-light-surface-container px-3 py-2.5 text-left transition-colors duration-state-change hover:border-accent hover:bg-accent-soft"
                >
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${acc.badgeBg} ${acc.badgeText}`}>
                <Icon name={acc.icon} className="text-title-sm" />
              </span>
                  <span className="flex flex-col min-w-0">
                <span className="font-label text-label-md text-light-on-surface truncate">{acc.label}</span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant truncate">{acc.email}</span>
              </span>
                </button>
            ))}
          </div>
        </section>
      </AuthLayout>
  );
}