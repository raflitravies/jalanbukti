"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth, roleHome } from "@/lib/auth-context";
import { Icon } from "@/components/ui";
import { BrandMark } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { NotificationBell } from "@/components/notification-bell";
import { IdleTimeoutGuard } from "@/components/IdleTimeoutGuard";

interface NavItem {
  href: string;
  label: string;
  icon: string;
}

const CITIZEN_NAV: NavItem[] = [
  { href: "/dashboard", label: "Dasbor", icon: "space_dashboard" },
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
  { href: "/institution/projects", label: "Kelola Proyek", icon: "edit_road" },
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

function getBackDestination(pathname: string, homeHref: string): { href: string; label: string } {
  if (pathname.startsWith("/reviewer/cases/")) return { href: "/reviewer", label: "Kembali ke Antrian" };
  if (pathname.startsWith("/institution/cases/"))
    return { href: "/institution", label: "Kembali ke Tugas Dinas" };
  if (pathname.startsWith("/cases/") && pathname !== "/cases/new")
    return { href: "/cases/my", label: "Kembali ke Laporan" };
  return { href: homeHref, label: "Kembali ke Beranda" };
}

function isFormOrWorkspaceRoute(pathname: string): boolean {
  if (pathname === "/cases/new") return true;
  if (pathname.startsWith("/cases/") && pathname !== "/cases/my") return true;
  if (pathname.startsWith("/reviewer/cases/")) return true;
  if (pathname.startsWith("/institution/cases/")) return true;
  return false;
}

export function AppShell({ children, hideNav }: { children: React.ReactNode; hideNav?: boolean }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const nav = navForRole(user?.role);
  const dashboardHref = user ? roleHome(user.role) : "/";
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const backDest = getBackDestination(pathname, dashboardHref);
  const focusMode = hideNav ?? isFormOrWorkspaceRoute(pathname);

  async function handleConfirmLogout() {
    setLoggingOut(true);
    try {
      await logout();
      localStorage.removeItem("jb_last_activity_at");
      setConfirmLogoutOpen(false);
      router.push("/login");
    } finally {
      setLoggingOut(false);
    }
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    const isRootRole =
        href === "/dashboard" || href === "/reviewer" || href === "/institution" || href === "/admin";
    return isRootRole ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  }

  const homeActive = isActive("/");

  return (
      <div className="min-h-screen bg-light-background flex flex-col">
        {user && <IdleTimeoutGuard onLogout={logout} />}

        <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface-container">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-gutter-lg px-4 md:px-page-margin py-gutter-md">
            <BrandMark href="/" subtitle="Akuntabilitas Publik" />

            {!focusMode && nav.length > 0 && (
                <nav className="hidden md:flex items-center gap-gutter-xl" aria-label="Navigasi ruang kerja">
                  <Link
                      href="/"
                      aria-current={homeActive ? "page" : undefined}
                      className={`relative inline-flex items-center gap-gutter-xs py-1.5 font-label text-label-lg transition-colors duration-state-change ${
                          homeActive
                              ? "text-light-primary font-semibold"
                              : "text-light-on-surface-variant hover:text-light-primary"
                      }`}
                  >
                    <Icon name="home" className="text-title-md" />
                    <span>Home</span>
                    {homeActive && (
                        <span className="absolute inset-x-0 -bottom-1 h-[2.5px] rounded-full bg-accent" />
                    )}
                  </Link>
                  {nav.map((item) => {
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={`relative inline-flex items-center gap-gutter-xs py-1.5 font-label text-label-lg transition-colors duration-state-change ${
                                active
                                    ? "text-light-primary font-semibold"
                                    : "text-light-on-surface-variant hover:text-light-primary"
                            }`}
                        >
                          <Icon name={item.icon} className="text-title-md" />
                          <span>{item.label}</span>
                          {active && (
                              <span className="absolute inset-x-0 -bottom-1 h-[2.5px] rounded-full bg-accent" />
                          )}
                        </Link>
                    );
                  })}
                </nav>
            )}

            {focusMode && (
                <div className="flex items-center gap-gutter-sm">
                  <Link
                      href={backDest.href}
                      className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container px-4 py-2 font-label text-label-lg text-light-primary transition-colors duration-state-change hover:bg-accent-soft"
                  >
                    <Icon name="arrow_back" className="text-title-md text-accent" />
                    <span>{backDest.label}</span>
                  </Link>
                  <Link
                      href="/"
                      title="Home"
                      className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container px-4 py-2 font-label text-label-lg text-light-on-surface-variant transition-colors duration-state-change hover:bg-accent-soft hover:text-light-primary"
                  >
                    <Icon name="home" className="text-title-md" />
                    <span className="hidden sm:inline">Home</span>
                  </Link>
                </div>
            )}

            {!focusMode && (
                <div className="flex items-center gap-gutter-sm">
                  {user && <NotificationBell />}
                  <button
                      type="button"
                      onClick={() => setConfirmLogoutOpen(true)}
                      title="Keluar"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container px-4 py-2 font-label text-label-lg text-light-primary transition-colors duration-state-change hover:bg-accent-soft cursor-pointer"
                  >
                    <Icon name="logout" className="text-title-md" />
                    <span className="hidden sm:inline">Keluar</span>
                  </button>
                </div>
            )}
          </div>

          {!focusMode && nav.length > 0 && (
              <nav
                  aria-label="Navigasi ruang kerja (ponsel)"
                  className="md:hidden flex items-center gap-1 overflow-x-auto border-t border-light-outline-variant px-3 py-2"
              >
                <Link
                    href="/"
                    aria-current={homeActive ? "page" : undefined}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 font-label text-label-md transition-colors ${
                        homeActive
                            ? "bg-light-primary text-light-on-primary"
                            : "text-light-on-surface-variant hover:bg-accent-soft hover:text-light-primary"
                    }`}
                >
                  <Icon name="home" className="text-body-md" />
                  <span>Home</span>
                </Link>
                {nav.map((item) => {
                  const active = isActive(item.href);
                  return (
                      <Link
                          key={item.href}
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 font-label text-label-md transition-colors ${
                              active
                                  ? "bg-light-primary text-light-on-primary"
                                  : "text-light-on-surface-variant hover:bg-accent-soft hover:text-light-primary"
                          }`}
                      >
                        <Icon name={item.icon} className="text-body-md" />
                        <span>{item.label}</span>
                      </Link>
                  );
                })}
              </nav>
          )}
        </header>

        <main
            key={pathname}
            className="page-enter flex-1 mx-auto w-full max-w-7xl px-4 md:px-page-margin py-gutter-xl pb-section"
        >
          {children}
        </main>

        <SiteFooter />
        {confirmLogoutOpen && (
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/60 p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="logout-modal-title"
                onClick={() => !loggingOut && setConfirmLogoutOpen(false)}
            >
              <div
                  className="w-full max-w-sm rounded-lg bg-light-surface-container border border-light-outline-variant p-gutter-lg shadow-md flex flex-col gap-gutter-md"
                  onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start gap-gutter-md">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-status-red-bg text-brand-red">
                <Icon name="logout" className="text-title-md" />
              </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <h2 id="logout-modal-title" className="font-headline text-title-lg text-light-primary">
                      Konfirmasi Keluar
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Apakah Anda yakin ingin keluar dari akun{" "}
                      {user?.name ? <strong className="text-light-primary">{user.name}</strong> : "ini"}?
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
                  <button
                      type="button"
                      disabled={loggingOut}
                      onClick={() => setConfirmLogoutOpen(false)}
                      className="rounded-full border border-light-outline-variant bg-light-surface-container px-5 py-2 font-label text-label-lg text-light-primary transition-colors hover:bg-accent-soft cursor-pointer disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button
                      type="button"
                      disabled={loggingOut}
                      onClick={handleConfirmLogout}
                      className="inline-flex items-center gap-2 rounded-full bg-brand-red px-5 py-2 font-label text-label-lg text-white shadow-sm transition-all hover:brightness-90 cursor-pointer disabled:opacity-50"
                  >
                    <Icon name="logout" className="text-title-md" />
                    <span>{loggingOut ? "Keluar..." : "Ya, Keluar"}</span>
                  </button>
                </div>
              </div>
            </div>
        )}
      </div>
  );
}
