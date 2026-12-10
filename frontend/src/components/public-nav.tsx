"use client";

import Link from "next/link";
import { useAuth, roleHome } from "@/lib/auth-context";
import { LinkButton } from "@/components/ui";

export function PublicNav() {
  const { user, loading } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-deep-navy text-dark-on-surface">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 md:px-10 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/jalanbukti-logo.png" alt="JalanBukti" className="w-8 h-8 rounded-md shrink-0" />
          <span className="font-headline text-headline-sm">JalanBukti</span>
        </Link>
        <nav className="hidden sm:flex items-center gap-6 font-label text-label-lg text-dark-on-surface-variant">
          <Link href="/projects" className="hover:text-dark-on-surface">
            Proyek
          </Link>
          <Link href="/tentang-kami" className="hover:text-dark-on-surface">
            Tentang Kami
          </Link>
        </nav>
        {!loading && (
          user ? (
            <LinkButton href={roleHome(user.role)} variant="amber" className="!min-h-10 !py-2">
              Dasbor Saya
            </LinkButton>
          ) : (
            <LinkButton href="/login" variant="amber" className="!min-h-10 !py-2">
              Masuk
            </LinkButton>
          )
        )}
      </div>
    </header>
  );
}
