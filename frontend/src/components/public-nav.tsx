"use client";

import Link from "next/link";
import { useAuth, roleHome } from "@/lib/auth-context";
import { LinkButton } from "@/components/ui";
import { BrandMark } from "@/components/brand";

export function PublicNav() {
  const { user, loading } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface-container">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-gutter-lg px-4 md:px-page-margin py-gutter-md">
        <BrandMark href="/" />
        <nav className="hidden sm:flex items-center gap-gutter-xl" aria-label="Navigasi utama">
          <Link
            href="/"
            className="font-label text-label-lg text-light-on-surface-variant transition-colors duration-state-change hover:text-light-primary"
          >
            Home
          </Link>
          <Link
            href="/projects"
            className="font-label text-label-lg text-light-on-surface-variant transition-colors duration-state-change hover:text-light-primary"
          >
            Jelajahi Proyek
          </Link>
          <Link
            href="/statistik"
            className="font-label text-label-lg text-light-on-surface-variant transition-colors duration-state-change hover:text-light-primary"
          >
            Statistik
          </Link>
          <Link
            href="/tentang-kami"
            className="font-label text-label-lg text-light-on-surface-variant transition-colors duration-state-change hover:text-light-primary"
          >
            Tentang Kami
          </Link>
        </nav>
        {!loading &&
          (user ? (
            <LinkButton href={roleHome(user.role)} className="!min-h-10 !py-2.5">
              Dasbor Saya
            </LinkButton>
          ) : (
            <LinkButton href="/login" className="!min-h-10 !py-2.5">
              Masuk
            </LinkButton>
          ))}
      </div>
    </header>
  );
}
