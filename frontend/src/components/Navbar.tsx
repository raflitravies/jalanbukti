"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { ROLE_LABEL } from "@/lib/labels";
import { UserResponse } from "@/types/jalanbukti";

export function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const [user, setUser] = useState<UserResponse | null>(null);

    useEffect(() => {
        apiFetch<UserResponse>("/api/v1/auth/me")
            .then(setUser)
            .catch(() => setUser(null));
    }, [pathname]);

    async function handleLogout() {
        await apiFetch("/api/v1/auth/logout", { method: "POST" }).catch(() => {});
        setUser(null);
        router.push("/login");
        router.refresh();
    }

    const dashboardHref =
        user?.role === "CITIZEN"
            ? "/dashboard/citizen"
            : user?.role === "REVIEWER"
                ? "/dashboard/reviewer"
                : user?.role === "INSTITUTION"
                    ? "/dashboard/institution"
                    : user?.role === "ADMIN"
                        ? "/dashboard/admin"
                        : "/projects";

    return (
        <header className="border-b border-slate-200 bg-white">
            <div className="bg-amber-50 border-b border-amber-200 px-4 py-1.5 text-center text-xs text-amber-900">
                <strong>MODE DEMONSTRASI (SIMULASI):</strong> Seluruh entitas proyek, laporan, dan tanggapan institusi adalah data simulasi kompetisi — bukan catatan resmi pemerintah.
            </div>
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
                <div className="flex items-center gap-6">
                    <Link href="/" className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-blue-900 text-sm font-bold text-white">
              JB
            </span>
                        <span className="text-lg font-bold tracking-tight text-slate-900">
              JalanBukti
            </span>
                    </Link>

                    <nav className="hidden sm:flex items-center gap-5 text-sm font-medium text-slate-600">
                        <Link href="/projects" className="hover:text-blue-900">
                            Proyek Infrastruktur
                        </Link>
                        {user && (
                            <Link href={dashboardHref} className="text-blue-900 font-semibold">
                                Workspace ({ROLE_LABEL[user.role]})
                            </Link>
                        )}
                    </nav>
                </div>

                <div className="flex items-center gap-3">
                    {user ? (
                        <>
              <span className="hidden md:inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                {user.name}
              </span>
                            <button
                                onClick={handleLogout}
                                className="rounded border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Keluar
                            </button>
                        </>
                    ) : (
                        <Link
                            href="/login"
                            className="rounded bg-blue-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                        >
                            Masuk Akun Demo
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}