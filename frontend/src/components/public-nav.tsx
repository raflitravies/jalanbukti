"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth, roleHome } from "@/lib/auth-context";
import { LinkButton } from "@/components/ui";
import { BrandMark } from "@/components/brand";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Jelajahi Proyek", href: "/projects" },
  { label: "Statistik", href: "/statistik" },
  { label: "Tentang Kami", href: "/tentang-kami" },
];

export function PublicNav() {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
      <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface-container">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-gutter-lg px-4 md:px-page-margin py-gutter-md">
          <BrandMark href="/" />
          <nav className="hidden sm:flex items-center gap-gutter-xl" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                  <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative py-1.5 font-label text-label-lg transition-colors duration-state-change ${
                          active
                              ? "text-light-primary font-semibold"
                              : "text-light-on-surface-variant hover:text-light-primary"
                      }`}
                  >
                    {item.label}
                    {active && (
                        <span className="absolute inset-x-0 -bottom-1 h-[2.5px] rounded-full bg-accent" />
                    )}
                  </Link>
              );
            })}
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
