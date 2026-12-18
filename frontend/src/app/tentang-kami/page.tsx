"use client";

import { useAuth } from "@/lib/auth-context";
import { AppShell } from "@/components/app-shell";
import { PublicNav } from "@/components/public-nav";
import { EvidenceInspector } from "@/components/evidence-inspector";
import { RoleSandbox } from "@/components/role-sandbox";

export default function TentangKamiPage() {
  const { user, loading } = useAuth();

  const content = (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 pt-1">
      <h1 className="font-headline text-headline-lg md:text-display-lg-mobile text-navy">
        Tentang Pantau Publik
      </h1>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <EvidenceInspector />
        <RoleSandbox />
      </div>
    </div>
  );

  if (!loading && user) {
    return <AppShell>{content}</AppShell>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-light-surface">
      <PublicNav />
      <main
        className={`${loading ? "page-hold" : "page-enter"} mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-10`}
      >
        {content}
      </main>
    </div>
  );
}
