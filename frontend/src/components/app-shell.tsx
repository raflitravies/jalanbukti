"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Icon } from "@/components/ui";

interface NavItem {
  href: string;
  label: string;
  icon: string;
  filled?: boolean;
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
  { href: "/projects", label: "Proyek Publik", icon: "folder_open" },
  { href: "/account", label: "Akun", icon: "person" },
];

const INSTITUTION_NAV: NavItem[] = [
  { href: "/institution", label: "Dasbor", icon: "account_balance" },
  { href: "/projects", label: "Proyek Publik", icon: "folder_open" },
  { href: "/account", label: "Akun", icon: "person" },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Ringkasan", icon: "admin_panel_settings" },
  { href: "/projects", label: "Proyek Publik", icon: "folder_open" },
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

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const nav = navForRole(user?.role);

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-light-surface flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-deep-navy text-dark-on-surface px-4 py-6 gap-6">
        <Link href="/" className="flex items-center gap-2.5 px-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/jalanbukti-logo.png" alt="JalanBukti" className="w-8 h-8 rounded-md shrink-0" />
          <span className="font-headline text-headline-sm text-dark-on-surface">JalanBukti</span>
        </Link>
        <nav className="flex flex-col gap-1">
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 font-label text-label-lg transition-colors ${
                  active
                    ? "bg-navy text-dark-on-surface"
                    : "text-dark-on-surface-variant hover:bg-navy/60"
                }`}
              >
                <Icon name={item.icon} className="text-title-md" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex flex-col gap-2 border-t border-dark-outline pt-4">
          {user && (
            <div className="flex items-center gap-2 px-2">
              <span className="w-9 h-9 rounded-full bg-navy flex items-center justify-center font-label text-label-md">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-title text-title-md text-dark-on-surface truncate">
                  {user.name}
                </span>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant truncate">
                  {user.role}
                </span>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 font-label text-label-lg text-dark-on-surface-variant hover:bg-navy/60"
          >
            <Icon name="logout" className="text-title-md" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="md:hidden fixed top-0 inset-x-0 z-30 bg-deep-navy text-dark-on-surface px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/jalanbukti-logo.png" alt="JalanBukti" className="w-7 h-7 rounded-md shrink-0" />
          <span className="font-headline text-headline-sm">JalanBukti</span>
        </Link>
        {user && (
          <span className="inline-flex items-center gap-1 rounded-full bg-navy px-3 py-1 font-label text-label-sm text-dark-on-surface-variant">
            {user.role}
          </span>
        )}
      </header>

      <main className="flex-1 md:ml-64 pt-16 pb-24 md:pt-8 md:pb-10 px-4 md:px-10 max-w-6xl mx-auto w-full">
        {children}
      </main>

      {/* Mobile bottom nav */}
      <nav
        aria-label="Navigasi bawah"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container border-t border-soft-gray px-3 py-2 flex items-center justify-around"
      >
        {nav.map((item) => {
          const active = pathname === item.href;
          const isFab = item.icon === "add";
          if (isFab) {
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                className="-mt-7 w-14 h-14 rounded-full bg-amber text-on-amber shadow-lg flex items-center justify-center border-4 border-light-surface-container"
              >
                <Icon name="add" className="text-headline-md" />
              </Link>
            );
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-12 px-2 ${
                active ? "text-teal" : "text-light-on-surface-variant"
              }`}
            >
              <Icon name={item.icon} className="text-headline-sm" />
              <span className="font-label text-label-md">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
