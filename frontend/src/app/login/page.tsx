"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { UserResponse } from "@/types/jalanbukti";

const DEMO_ACCOUNTS = [
    {
        role: "CITIZEN",
        title: "Warga Pelapor (Citizen)",
        email: "citizen@jalanbukti.demo",
        desc: "Mengirim laporan kerusakan jalan, mengunggah bukti foto/PDF, dan menjawab permintaan info.",
    },
    {
        role: "REVIEWER",
        title: "Internal Reviewer",
        email: "reviewer@jalanbukti.demo",
        desc: "Melakukan screening, meneruskan ke institusi, meminta koreksi, menyetujui publikasi, dan menutup kasus.",
    },
    {
        role: "INSTITUTION",
        title: "Perwakilan Institusi",
        email: "institution@jalanbukti.demo",
        desc: "Memberikan tanggapan institusi serta mengunggah tindakan korektif dan bukti tindak lanjut.",
    },
    {
        role: "ADMIN",
        title: "Administrator",
        email: "admin@jalanbukti.demo",
        desc: "Akses pengelolaan akun demonstrasi dan referensi data.",
    },
];

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("citizen@jalanbukti.demo");
    const [password, setPassword] = useState("Demo1234!");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function executeLogin(targetEmail: string, targetPassword: string) {
        setLoading(true);
        setError(null);
        try {
            const user = await apiFetch<UserResponse>("/api/v1/auth/login", {
                method: "POST",
                body: JSON.stringify({ email: targetEmail, password: targetPassword }),
            });

            if (user.role === "CITIZEN") router.push("/dashboard/citizen");
            else if (user.role === "REVIEWER") router.push("/dashboard/reviewer");
            else if (user.role === "INSTITUTION") router.push("/dashboard/institution");
            else if (user.role === "ADMIN") router.push("/dashboard/admin");
            else router.push("/projects");

            router.refresh();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Gagal login.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="mx-auto max-w-4xl space-y-8">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="rounded bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
          SIMULATION ENVIRONMENT — DEMO ACCOUNTS
        </span>
                <h1 className="mt-3 text-2xl font-bold text-slate-900">
                    Masuk ke Workspace JalanBukti
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                    Gunakan salah satu akun demonstrasi di bawah ini untuk menjalankan alur akuntabilitas end-to-end.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {DEMO_ACCOUNTS.map((acc) => (
                        <div
                            key={acc.email}
                            className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50 p-4"
                        >
                            <div>
                                <p className="text-sm font-bold text-slate-900">{acc.title}</p>
                                <p className="font-mono text-xs text-blue-900">{acc.email}</p>
                                <p className="mt-2 text-xs text-slate-600">{acc.desc}</p>
                            </div>
                            <button
                                type="button"
                                disabled={loading}
                                onClick={() => executeLogin(acc.email, "Demo1234!")}
                                className="mt-4 w-full rounded bg-blue-900 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                            >
                                Quick Login sebagai {acc.role}
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    executeLogin(email, password);
                }}
                className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
            >
                <h2 className="text-base font-bold text-slate-900">Login Manual</h2>
                {error && (
                    <div className="rounded border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                        {error}
                    </div>
                )}
                <div>
                    <label className="block text-xs font-semibold text-slate-700">Email</label>
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm"
                    />
                </div>
                <div>
                    <label className="block text-xs font-semibold text-slate-700">Password</label>
                    <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm"
                    />
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded bg-slate-900 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                    {loading ? "Memproses..." : "Masuk"}
                </button>
            </form>
        </div>
    );
}