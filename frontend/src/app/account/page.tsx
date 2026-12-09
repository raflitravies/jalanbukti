"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { AppShell } from "@/components/app-shell";
import { Button, Card, Icon, LoadingState, PageHeader } from "@/components/ui";

function AccountContent() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) return <LoadingState label="Memuat akun..." />;

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <div className="flex flex-col gap-6 max-w-lg mx-auto">
      <PageHeader eyebrow="Akun" title="Profil Saya" />

      <Card className="flex items-center gap-4">
        <span className="w-14 h-14 rounded-full bg-status-teal-bg text-status-teal-text flex items-center justify-center font-headline text-headline-sm">
          {user.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="flex flex-col">
          <span className="font-title text-title-md text-navy">{user.name}</span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">{user.email}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-status-gray-bg text-status-gray-text px-2.5 py-0.5 font-label text-label-sm mt-1 w-fit">
            {user.role}
          </span>
        </div>
      </Card>

      <Card className="flex items-start gap-3 bg-status-amber-bg border-none">
        <Icon name="science" className="text-title-md text-status-amber-text shrink-0" />
        <p className="font-body text-body-sm text-status-amber-text">
          Ini adalah akun simulasi demonstrasi untuk TECHCOMFEST 2027, bukan data produksi.
        </p>
      </Card>

      <Button variant="danger" icon="logout" onClick={handleLogout}>
        Keluar
      </Button>
    </div>
  );
}

export default function AccountPage() {
  return (
    <AppShell>
      <AccountContent />
    </AppShell>
  );
}
