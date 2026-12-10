"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, roleHome } from "@/lib/auth-context";
import { AppShell } from "@/components/app-shell";
import { LoadingState } from "@/components/ui";
import type { Role } from "@/types/api";

export function RoleGuard({
  allow,
  children,
}: {
  allow: Role[];
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!allow.includes(user.role)) {
      router.replace(roleHome(user.role));
    }
  }, [loading, user, allow, router]);

  if (loading || !user || !allow.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface">
        <LoadingState label="Memeriksa sesi..." />
      </div>
    );
  }

  return <AppShell>{children}</AppShell>;
}
