"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth, roleHome } from "@/lib/auth-context";
import { Icon, LinkButton } from "@/components/ui";
import { BrandMark } from "@/components/brand";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Jelajahi Proyek", href: "/projects" },
  { label: "Statistik", href: "/statistik" },
  { label: "Tentang Kami", href: "/tentang-kami" },
];

export function PublicNav({ animateIn = false }: { animateIn?: boolean } = {}) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  const [openFor, setOpenFor] = useState<string | null>(null);
  const menuOpen = openFor === pathname;

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenFor(null);
    };

    const mq = window.matchMedia("(min-width: 640px)");
    const onChange = () => mq.matches && setOpenFor(null);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onChange);
    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onChange);
    };
  }, [menuOpen]);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header
      className={`sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface-container ${
        animateIn ? "enter-down" : ""
      }`}
    >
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
                {active && <span className="absolute inset-x-0 -bottom-1 h-[2.5px] rounded-full bg-accent" />}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-gutter-sm">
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
          <button
            type="button"
            onClick={() => setOpenFor(menuOpen ? null : pathname)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="sm:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-light-outline-variant text-light-primary transition-colors duration-state-change hover:bg-accent-soft active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 cursor-pointer"
          >
            <Icon name={menuOpen ? "close" : "menu"} className="text-headline-sm" />
          </button>
        </div>
      </div>

      {menuOpen && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Tutup menu navigasi"
            onClick={() => setOpenFor(null)}
            className="sm:hidden fixed inset-0 -z-10 cursor-default bg-brand-navy/30"
          />
          <nav
            id="mobile-nav"
            aria-label="Navigasi utama (mobile)"
            className="mobile-menu-panel sm:hidden absolute inset-x-0 top-full border-b border-light-outline-variant bg-light-surface-container shadow-card"
          >
            <ul className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-gutter-md">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpenFor(null)}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-12 items-center justify-between rounded-md px-4 font-label text-label-lg transition-colors duration-state-change ${
                        active
                          ? "bg-accent-soft text-light-primary font-semibold"
                          : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary"
                      }`}
                    >
                      {item.label}
                      <Icon
                        name="chevron_right"
                        className={`text-title-lg ${active ? "text-accent" : "text-light-outline"}`}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}
