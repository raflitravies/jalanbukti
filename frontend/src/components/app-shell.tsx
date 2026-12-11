"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth, roleHome } from "@/lib/auth-context";
import { Icon } from "@/components/ui";

interface NavItem {
  href: string;
  label: string;
  icon: string;
}

const CITIZEN_NAV: NavItem[] = [
  { href: "/dashboard", label: "Beranda", icon: "home" },
  { href: "/projects", label: "Proyek", icon: "folder_open" },
  { href: "/cases/new", label: "Buat Laporan", icon: "add" },
  { href: "/cases/my", label: "Laporan", icon: "description" },
  { href: "/account", label: "Profil", icon: "person" },
];

const REVIEWER_NAV: NavItem[] = [
  { href: "/reviewer", label: "Antrian", icon: "fact_check" },
  { href: "/projects", label: "Proyek", icon: "folder_open" },
  { href: "/account", label: "Akun", icon: "person" },
];

const INSTITUTION_NAV: NavItem[] = [
  { href: "/institution", label: "Tugas Dinas", icon: "account_balance" },
  { href: "/projects", label: "Proyek", icon: "folder_open" },
  { href: "/account", label: "Akun", icon: "person" },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Sistem", icon: "admin_panel_settings" },
  { href: "/projects", label: "Proyek", icon: "folder_open" },
  { href: "/account", label: "Akun", icon: "person" },
];

function navForRole(role: string | undefined): NavItem[] {
  switch (role) {
    case "CITIZEN":
      return CITIZEN_NAV;
    case "REVIEWER":
      return REVIEWER_NAV;
    case "INSTITUTION":
      return INSTITUTION_NAV;
    case "ADMIN":
      return ADMIN_NAV;
    default:
      return [];
  }
}

function isFormOrWorkspaceRoute(pathname: string): boolean {
  if (pathname === "/cases/new") return true;
  if (pathname.startsWith("/cases/") && pathname !== "/cases/my") return true;
  if (pathname.startsWith("/reviewer/cases/")) return true;
  if (pathname.startsWith("/institution/cases/")) return true;
  return false;
}

function getBackDestination(pathname: string, homeHref: string): { href: string; label: string } {
  if (pathname.startsWith("/reviewer/cases/")) {
    return { href: "/reviewer", label: "Kembali ke Antrian" };
  }
  if (pathname.startsWith("/institution/cases/")) {
    return { href: "/institution", label: "Kembali ke Tugas Dinas" };
  }
  if (pathname.startsWith("/cases/") && pathname !== "/cases/new") {
    return { href: "/cases/my", label: "Kembali ke Laporan" };
  }
  return { href: homeHref, label: "Kembali ke Beranda" };
}

export function AppShell({
                           children,
                           hideNav,
                         }: {
  children: React.ReactNode;
  hideNav?: boolean;
}) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const nav = navForRole(user?.role);
  const homeHref = user ? roleHome(user.role) : "/";
  const focusMode = hideNav ?? isFormOrWorkspaceRoute(pathname);
  const backDest = getBackDestination(pathname, homeHref);

  async function handleConfirmLogout() {
    setLoggingOut(true);
    try {
      await logout();
      setConfirmLogoutOpen(false);
      router.push("/login");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
      <div className="min-h-screen bg-light-surface flex flex-col">
        {/* Clean Minimalist Top Bar */}
        <header className="max-w-7xl mx-auto w-full px-4 md:px-10 pt-5 pb-2 flex items-center justify-between gap-4">
          <Link href={homeHref} className="flex items-center gap-2.5 group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src="/jalanbukti-logo.png"
                alt="JalanBukti"
                className="w-9 h-9 rounded-xl shrink-0 shadow-sm transition-transform group-hover:scale-105"
            />
            <div className="flex flex-col">
            <span className="font-headline text-headline-sm text-navy leading-none">
              JalanBukti
            </span>
              <span className="font-mono text-[10px] text-teal tracking-wider uppercase mt-0.5">
              Akuntabilitas Publik
            </span>
            </div>
          </Link>

          {/* Right Controls */}
          {focusMode ? (
              <div className="flex items-center gap-2">
                <Link
                    href={backDest.href}
                    className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container border border-soft-gray hover:border-teal hover:bg-light-secondary-container/40 text-navy px-4 py-2 font-label text-label-sm transition-colors card-shadow-sm"
                >
                  <Icon name="arrow_back" className="text-body-md text-teal" />
                  <span>{backDest.label}</span>
                </Link>
                {backDest.href !== homeHref && (
                    <Link
                        href={homeHref}
                        title="Beranda"
                        className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container border border-soft-gray hover:border-teal text-light-on-surface-variant hover:text-navy px-3.5 py-2 font-label text-label-sm transition-colors card-shadow-sm"
                    >
                      <Icon name="home" className="text-body-md" />
                      <span className="hidden sm:inline">Beranda</span>
                    </Link>
                )}
              </div>
          ) : (
              <div className="flex items-center gap-2">
                {user && (
                    <Link
                        href="/account"
                        className="flex items-center gap-2.5 rounded-full bg-light-surface-container border border-soft-gray hover:border-teal pl-1.5 pr-3.5 py-1 transition-all card-shadow-sm"
                    >
                <span className="w-7 h-7 rounded-full bg-deep-navy text-teal-bright flex items-center justify-center font-label text-label-sm">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                      <div className="hidden sm:flex flex-col text-left leading-tight">
                  <span className="font-label text-label-sm text-navy max-w-[150px] truncate">
                    {user.name}
                  </span>
                        <span className="font-mono text-[10px] text-teal">
                    {user.role}
                  </span>
                      </div>
                    </Link>
                )}

                <button
                    type="button"
                    onClick={() => setConfirmLogoutOpen(true)}
                    title="Keluar"
                    className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container border border-soft-gray hover:border-brand-red/50 hover:bg-status-red-bg text-light-on-surface-variant hover:text-brand-red px-3.5 py-2 font-label text-label-sm transition-colors cursor-pointer card-shadow-sm"
                >
                  <Icon name="logout" className="text-body-md" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </div>
          )}
        </header>

        {/* Main Content Workspace */}
        <main
            className={`flex-1 pt-4 md:pt-6 px-4 md:px-10 max-w-7xl mx-auto w-full ${
                focusMode ? "pb-12" : "pb-28 md:pb-32"
            }`}
        >
          {children}
        </main>

        {/* Floating Glass Pill Navigation Dock (Hidden on Form/Workspace Pages) */}
        {!focusMode && nav.length > 0 && (
            <div className="fixed bottom-5 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
              <nav
                  aria-label="Navigasi ruang kerja"
                  className="pointer-events-auto inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-deep-navy/95 backdrop-blur-xl border border-white/15 p-1.5 shadow-[0_20px_50px_rgba(14,27,42,0.35)]"
              >
                {nav.map((item) => {
                  const isRootRole =
                      item.href === "/dashboard" ||
                      item.href === "/reviewer" ||
                      item.href === "/institution" ||
                      item.href === "/admin";
                  const active = isRootRole
                      ? pathname === item.href
                      : pathname === item.href || pathname.startsWith(item.href);
                  const isCta = item.href === "/cases/new";

                  if (isCta) {
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="inline-flex items-center gap-1.5 rounded-full bg-amber hover:brightness-105 text-on-amber px-4 py-2.5 font-label text-label-md shadow-sm transition-all"
                        >
                          <Icon name="add" className="text-body-md" />
                          <span>{item.label}</span>
                        </Link>
                    );
                  }

                  return (
                      <Link
                          key={item.href}
                          href={item.href}
                          className={`inline-flex items-center gap-2 rounded-full px-3.5 sm:px-4 py-2.5 font-label text-label-md transition-all ${
                              active
                                  ? "bg-teal text-white shadow-sm"
                                  : "text-dark-on-surface-variant hover:text-white hover:bg-white/10"
                          }`}
                      >
                        <Icon name={item.icon} className="text-body-md" />
                        <span className="hidden xs:inline sm:inline">{item.label}</span>
                      </Link>
                  );
                })}
              </nav>
            </div>
        )}

        {/* Modal Konfirmasi Logout */}
        {confirmLogoutOpen && (
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-deep-navy/60 backdrop-blur-xs p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="logout-modal-title"
                onClick={() => !loggingOut && setConfirmLogoutOpen(false)}
            >
              <div
                  className="w-full max-w-sm rounded-2xl bg-light-surface-container border border-soft-gray p-6 shadow-2xl flex flex-col gap-4"
                  onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-full bg-status-red-bg text-brand-red flex items-center justify-center shrink-0">
                <Icon name="logout" className="text-title-md" />
              </span>
                  <div className="flex flex-col gap-1">
                    <h2 id="logout-modal-title" className="font-headline text-headline-sm text-navy">
                      Konfirmasi Keluar
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Apakah Anda yakin ingin keluar dari akun{" "}
                      {user?.name ? <strong className="text-navy">{user.name}</strong> : "ini"}?
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                      type="button"
                      disabled={loggingOut}
                      onClick={() => setConfirmLogoutOpen(false)}
                      className="rounded-full bg-light-surface border border-soft-gray hover:bg-light-secondary-container/40 text-navy px-4 py-2 font-label text-label-sm transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button
                      type="button"
                      disabled={loggingOut}
                      onClick={handleConfirmLogout}
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand-red hover:brightness-105 text-white px-4 py-2 font-label text-label-sm shadow-sm transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Icon name="logout" className="text-body-md" />
                    <span>{loggingOut ? "Keluar..." : "Ya, Keluar"}</span>
                  </button>
                </div>
              </div>
            </div>
        )}
      </div>
  );
}