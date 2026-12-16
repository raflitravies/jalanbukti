"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth-context";
import { AppShell } from "@/components/app-shell";
import { PublicNav } from "@/components/public-nav";
import { SiteFooter } from "@/components/site-footer";

/**
 * Bingkai untuk halaman yang bisa dilihat publik maupun pengguna login.
 * Pengguna login tetap melihat menu sesuai role (dan tombol Keluar),
 * pengunjung biasa melihat menu publik.
 */
export function PageFrame({
  children,
  width = "wide",
}: {
  children: ReactNode;
  width?: "wide" | "narrow";
}) {
  const { user, loading } = useAuth();

  const inner = (
    <div
      className={`flex flex-col gap-6 ${width === "narrow" ? "mx-auto w-full max-w-3xl" : ""}`}
    >
      {children}
    </div>
  );

  if (!loading && user) return <AppShell>{inner}</AppShell>;

  return (
    <div className="min-h-screen bg-light-background flex flex-col">
      <PublicNav />
      <main className="animate-fade-up flex-1 mx-auto w-full max-w-7xl px-4 md:px-page-margin py-gutter-xl pb-section">
        {inner}
      </main>
      <SiteFooter />
    </div>
  );
}
