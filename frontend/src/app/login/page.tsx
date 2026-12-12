"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, roleHome } from "@/lib/auth-context";
import { authApi, ApiError } from "@/lib/api";
import type { UserResponse } from "@/types/api";
import { Icon } from "@/components/ui";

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
  const [error, setError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendNotice, setResendNotice] = useState<string | null>(null);
  const [dismissedRegistered, setDismissedRegistered] = useState(false);
  const [verifiedUser, setVerifiedUser] = useState<UserResponse | null>(null);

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
        router.push(roleHome(user.role));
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

  return (
      <div className="min-h-screen flex flex-col justify-center bg-deep-navy px-5 pt-8 pb-36 relative overflow-hidden">
        {/* Topographic ambient lines */}
        <svg
            className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
            viewBox="0 0 1440 900"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
        >
          <path d="M-80 120 C 320 40, 740 240, 1520 90" stroke="#2DD4BF" strokeWidth="1.2" />
          <path d="M-80 190 C 360 110, 780 310, 1520 160" stroke="#2DD4BF" strokeWidth="1" />
          <path d="M-80 540 C 340 460, 760 660, 1520 510" stroke="#2DD4BF" strokeWidth="1" />
        </svg>

        {/* FULL-WIDTH BACKGROUND ROAD & TRAFFIC SCENE */}
        <div
            className="pointer-events-none fixed inset-x-0 bottom-0 h-48 z-0 overflow-hidden select-none"
            aria-hidden="true"
        >
          {/* Ambient horizon glow reflecting signal color */}
          <div
              className="absolute inset-x-0 bottom-11 h-36 transition-all duration-500 opacity-40 blur-2xl"
              style={{
                background:
                    signal === "GREEN"
                        ? "radial-gradient(ellipse at 65% 80%, rgba(45,212,191,0.55), transparent 65%)"
                        : signal === "RED"
                            ? "radial-gradient(ellipse at 65% 80%, rgba(200,62,58,0.55), transparent 65%)"
                            : "radial-gradient(ellipse at 65% 80%, rgba(231,166,91,0.45), transparent 65%)",
              }}
          />

          {/* City / infrastructure silhouette */}
          <svg
              className="absolute inset-x-0 bottom-11 w-full h-32 opacity-25"
              viewBox="0 0 1440 128"
              fill="none"
              preserveAspectRatio="none"
          >
            <path
                d="M0 128 V84 H90 V54 H150 V84 H260 V42 H320 V68 H380 V84 H540 V62 H620 V84 H880 V48 H950 V84 H1120 V58 H1200 V84 H1340 V66 H1440 V128 Z"
                fill="#173B57"
            />
          </svg>

          {/* Larger Traffic Light Structure */}
          <div className="absolute bottom-11 left-[68%] sm:left-[64%] flex flex-col items-center">
            <div className="relative flex items-center">
              <div className="rounded-xl bg-[#0A1420] border-2 border-dark-outline px-3 py-2 flex items-center gap-2.5 shadow-xl">
              <span
                  className={`w-4 h-4 rounded-full transition-all duration-300 ${
                      signal === "RED"
                          ? "bg-brand-red shadow-[0_0_18px_#C83E3A]"
                          : "bg-brand-red/20"
                  }`}
              />
                <span
                    className={`w-4 h-4 rounded-full transition-all duration-300 ${
                        signal === "YELLOW"
                            ? "bg-amber shadow-[0_0_18px_#E7A65B]"
                            : "bg-amber/20"
                    }`}
                />
                <span
                    className={`w-4 h-4 rounded-full transition-all duration-300 ${
                        signal === "GREEN"
                            ? "bg-teal-bright shadow-[0_0_18px_#2DD4BF]"
                            : "bg-teal-bright/20"
                    }`}
                />
              </div>
              <div className="w-7 h-1.5 bg-dark-outline" />
            </div>
            <div className="self-end mr-1.5 w-1.5 h-16 bg-dark-outline" />
          </div>

          {/* White Stop Line on Road */}
          <div
              className={`absolute bottom-11 left-[62%] sm:left-[59%] w-1.5 h-5 rounded-full transition-opacity duration-300 ${
                  signal === "GREEN" ? "opacity-25 bg-teal-bright" : "opacity-85 bg-white"
              }`}
          />

          {/* Car only renders when RED (enters & stops) or GREEN (enters & passes through) */}
          {signal !== "YELLOW" && (
              <div
                  key={`${signal}-${animCycle}`}
                  className={`absolute bottom-11 left-[calc(62%-132px)] sm:left-[calc(59%-136px)] ${
                      signal === "GREEN" ? "animate-bg-car-go" : "animate-bg-car-stop"
                  }`}
              >
                <svg width="116" height="46" viewBox="0 0 116 46" fill="none">
                  <path
                      d="M108 23 L164 8 L164 38 Z"
                      fill={
                        signal === "GREEN"
                            ? "rgba(45,212,191,0.24)"
                            : "rgba(200,62,58,0.22)"
                      }
                  />
                  <path
                      d="M12 29 L21 14.5 C23 11.5 26 10.5 30 10.5 L65 10.5 C69 10.5 72.5 12 75 15.2 L84 21.5 L102 23.8 C105.5 24.4 108 27 108 30.5 L108 35 C108 36.7 106.7 38 105 38 L10.5 38 C8.8 38 7.5 36.7 7.5 35 L7.5 32.3 C7.5 30.8 9.3 29 12 29 Z"
                      fill="#173B57"
                      stroke="#2DD4BF"
                      strokeWidth="1.8"
                  />
                  <path
                      d="M31 14 L63 14 L73 21.8 L26.5 21.8 Z"
                      fill="#0E1B2A"
                  />
                  <rect
                      x="7.5"
                      y="26"
                      width="5"
                      height="6"
                      rx="1.8"
                      fill={signal === "RED" ? "#FF5A54" : "#E7A65B"}
                  />
                  <circle cx="29" cy="38" r="7" fill="#0E1B2A" stroke="#A9CAEC" strokeWidth="1.8" />
                  <circle cx="29" cy="38" r="2.5" fill="#2DD4BF" />
                  <circle cx="85" cy="38" r="7" fill="#0E1B2A" stroke="#A9CAEC" strokeWidth="1.8" />
                  <circle cx="85" cy="38" r="2.5" fill="#2DD4BF" />
                </svg>
              </div>
          )}

          {/* Full-Width Asphalt Road Strip (Static) */}
          <div className="absolute inset-x-0 bottom-0 h-11 bg-[#09121C] border-t border-dark-outline flex items-center">
            <div
                className="w-full h-[3px] opacity-40"
                style={{
                  backgroundImage:
                      "repeating-linear-gradient(to right, #2DD4BF 0, #2DD4BF 30px, transparent 30px, transparent 64px)",
                }}
            />
          </div>
        </div>

        {/* FOREGROUND LOGIN CARD */}
        <main className="relative z-10 flex flex-col gap-6 w-full max-w-sm mx-auto">
          <header className="flex flex-col gap-3">
            <Link href="/" className="flex items-center gap-2.5 w-fit">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                  src="/jalanbukti-logo.png"
                  alt="JalanBukti"
                  className="w-8 h-8 rounded-md shrink-0"
              />
              <span className="font-headline text-headline-sm text-dark-on-surface">
              JalanBukti
            </span>
            </Link>
            <h1 className="font-headline text-display-lg-mobile text-dark-on-surface text-balance">
              Masuk ke
              <span className="text-teal-bright block">Platform Akuntabilitas.</span>
            </h1>
          </header>

          <section
              key={signal === "RED" ? `err-${animCycle}` : "card"}
              className={`rounded-xl bg-light-surface-container text-charcoal p-6 card-shadow transition-shadow duration-300 ${
                  signal === "RED" ? "animate-shake ring-2 ring-brand-red/70" : ""
              }`}
          >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {justRegistered && !error && !verifiedUser && (
                  <div className="rounded-lg bg-status-green-bg border border-status-green-text/20 px-3.5 py-2.5 flex items-start gap-2.5 text-status-green-text">
                    <Icon name="mark_email_read" className="text-title-md shrink-0 mt-0.5" />
                    <p className="font-body text-body-sm leading-snug">
                      Akun berhasil dibuat. Silakan cek kotak masuk atau folder spam email Anda dan klik tautan verifikasi sebelum masuk.
                    </p>
                  </div>
              )}

              {resendNotice && !error && (
                  <div className="rounded-lg bg-status-green-bg border border-status-green-text/20 px-3.5 py-2.5 flex items-start gap-2.5 text-status-green-text">
                    <Icon name="check_circle" className="text-title-md shrink-0 mt-0.5" />
                    <p className="font-body text-body-sm leading-snug">{resendNotice}</p>
                  </div>
              )}

              {error && (
                  <div
                      role="alert"
                      className="rounded-lg bg-status-red-bg border border-brand-red/30 px-3.5 py-2.5 flex flex-col gap-2 text-status-red-text"
                  >
                    <div className="flex items-start gap-2.5">
                      <Icon name="error" className="text-title-md shrink-0 mt-0.5 text-brand-red" />
                      <p className="font-body text-body-sm leading-snug">{error}</p>
                    </div>
                    {unverifiedEmail && (
                        <button
                            type="button"
                            disabled={resending}
                            onClick={handleResendVerification}
                            className="self-start ml-7 font-label text-label-sm underline text-brand-red hover:opacity-80 disabled:opacity-50 cursor-pointer"
                        >
                          {resending ? "Mengirim ulang..." : "Kirim ulang tautan verifikasi"}
                        </button>
                    )}
                  </div>
              )}

              {verifiedUser && (
                  <div className="rounded-lg bg-status-teal-bg border border-teal/30 px-3.5 py-2.5 flex items-center gap-2.5 text-status-teal-text">
                    <Icon name="check_circle" className="text-title-md shrink-0 text-teal" />
                    <p className="font-body text-body-sm">
                      Berhasil masuk sebagai <span className="font-semibold">{verifiedUser.name}</span>.
                    </p>
                  </div>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-navy">Email</span>
                <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      resetToReady();
                    }}
                    placeholder="nama@email.com"
                    className={`w-full min-h-12 rounded-DEFAULT border bg-light-surface-container px-4 py-2.5 font-body text-body-md text-charcoal placeholder:text-light-on-surface-variant transition-colors focus:outline-none ${
                        signal === "RED"
                            ? "border-brand-red focus:border-brand-red focus-visible:ring-2 focus-visible:ring-brand-red/30"
                            : "border-light-outline focus:border-teal focus-visible:ring-2 focus-visible:ring-teal"
                    }`}
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="login-password" className="font-label text-label-md text-navy">
                    Kata Sandi
                  </label>
                  <Link
                      href="/forgot-password"
                      className="font-label text-label-sm text-teal hover:underline"
                  >
                    Lupa kata sandi?
                  </Link>
                </div>
                <div className="relative flex items-center">
                  <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        resetToReady();
                      }}
                      placeholder="Masukkan kata sandi"
                      className={`w-full min-h-12 rounded-DEFAULT border bg-light-surface-container pl-4 pr-12 py-2.5 font-body text-body-md text-charcoal placeholder:text-light-on-surface-variant transition-colors focus:outline-none ${
                          signal === "RED"
                              ? "border-brand-red focus:border-brand-red focus-visible:ring-2 focus-visible:ring-brand-red/30"
                              : "border-light-outline focus:border-teal focus-visible:ring-2 focus-visible:ring-teal"
                      }`}
                  />
                  <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label="Tampilkan atau sembunyikan kata sandi"
                      className="absolute right-2 w-10 h-10 rounded-full flex items-center justify-center text-light-on-surface-variant hover:text-navy transition-colors cursor-pointer"
                  >
                    <Icon
                        name={showPassword ? "visibility_off" : "visibility"}
                        className="text-title-md"
                    />
                  </button>
                </div>
              </div>

              <button
                  type="submit"
                  disabled={submitting || Boolean(verifiedUser)}
                  className="w-full min-h-12 rounded-full bg-teal hover:bg-[#1D6662] active:bg-[#17524F] disabled:opacity-60 text-white px-6 py-3 font-label text-label-lg shadow-sm transition-colors cursor-pointer"
              >
                {verifiedUser
                    ? "Mengalihkan..."
                    : submitting
                        ? "Memverifikasi..."
                        : "Masuk"}
              </button>
            </form>
          </section>

          <p className="text-center font-body text-body-sm text-dark-on-surface-variant">
            Belum punya akun?{" "}
            <Link href="/register" className="text-teal-bright font-label hover:underline">
              Daftar di sini
            </Link>
          </p>
        </main>
      </div>
  );
}