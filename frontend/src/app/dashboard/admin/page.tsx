"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { formatDateTime } from "@/lib/labels";

interface AdminUserItem {
    id: string;
    name: string;
    email: string;
    role: string;
    active: boolean;
    createdAt: string;
}

interface AuditLogItem {
    id: string;
    caseNumber: string | null;
    actorName: string;
    actorRole: string;
    eventType: string;
    description: string;
    previousStatus: string | null;
    newStatus: string | null;
    visibility: string;
    createdAt: string;
}

export default function AdminDashboardPage() {
    const [users, setUsers] = useState<AdminUserItem[]>([]);
    const [logs, setLogs] = useState<AuditLogItem[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        Promise.all([
            apiFetch<AdminUserItem[]>("/api/v1/admin/users"),
            apiFetch<AuditLogItem[]>("/api/v1/admin/audit-logs"),
        ])
            .then(([u, l]) => {
                if (!active) return;
                setUsers(u);
                setLogs(l);
            })
            .catch((err: unknown) => {
                if (!active) return;
                setError(err instanceof Error ? err.message : "Gagal memuat data admin.");
            });

        return () => {
            active = false;
        };
    }, []);

    async function reloadData() {
        const [u, l] = await Promise.all([
            apiFetch<AdminUserItem[]>("/api/v1/admin/users"),
            apiFetch<AuditLogItem[]>("/api/v1/admin/audit-logs"),
        ]);
        setUsers(u);
        setLogs(l);
    }

    async function handleToggle(userId: string) {
        setError(null);
        setNotice(null);
        try {
            await apiFetch(`/api/v1/admin/users/${userId}/toggle-active`, {
                method: "PATCH",
            });
            setNotice("Status aktif akun berhasil diperbarui dan dicatat di audit log.");
            await reloadData();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Gagal mengubah status akun.");
        }
    }

    return (
        <div className="space-y-8">
            <div>
        <span className="rounded bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-800">
          ADMINISTRATOR & AUDIT TRAIL
        </span>
                <h1 className="mt-2 text-2xl font-bold text-slate-900">
                    Manajemen Akun Demo & Log Aktivitas Sistem
                </h1>
                <p className="mt-1 text-xs text-slate-600">
                    Boundary: Administrator tidak dapat mengubah hasil temuan reviewer maupun menghapus riwayat peristiwa kasus.
                </p>
            </div>

            {notice && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
                    {notice}
                </div>
            )}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                    {error}
                </div>
            )}

            {/* Demo Users Table */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-bold text-slate-900">Akun Terdaftar (Simulasi)</h2>
                <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 text-slate-500">
                        <tr>
                            <th className="py-2 pr-4">Nama</th>
                            <th className="py-2 pr-4">Email</th>
                            <th className="py-2 pr-4">Role</th>
                            <th className="py-2 pr-4">Status</th>
                            <th className="py-2">Aksi</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                        {users.map((u) => (
                            <tr key={u.id}>
                                <td className="py-2.5 pr-4 font-semibold text-slate-900">{u.name}</td>
                                <td className="py-2.5 pr-4 font-mono text-slate-600">{u.email}</td>
                                <td className="py-2.5 pr-4">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold">
                      {u.role}
                    </span>
                                </td>
                                <td className="py-2.5 pr-4">
                    <span
                        className={`font-semibold ${
                            u.active ? "text-emerald-700" : "text-red-700"
                        }`}
                    >
                      {u.active ? "AKTIF" : "NONAKTIF"}
                    </span>
                                </td>
                                <td className="py-2.5">
                                    {u.role !== "ADMIN" && (
                                        <button
                                            onClick={() => handleToggle(u.id)}
                                            className="rounded border border-slate-300 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                                        >
                                            {u.active ? "Nonaktifkan" : "Aktifkan"}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Immutable Audit Log */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-bold text-slate-900">
                    Append-Only Audit Trail ({logs.length} Event Terbaru)
                </h2>
                <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 text-slate-500">
                        <tr>
                            <th className="py-2 pr-3">Waktu</th>
                            <th className="py-2 pr-3">Kasus</th>
                            <th className="py-2 pr-3">Aktor</th>
                            <th className="py-2 pr-3">Event</th>
                            <th className="py-2 pr-3">Transisi</th>
                            <th className="py-2 pr-3">Visibilitas</th>
                            <th className="py-2">Deskripsi</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                        {logs.map((log) => (
                            <tr key={log.id}>
                                <td className="py-2.5 pr-3 whitespace-nowrap text-slate-500">
                                    {formatDateTime(log.createdAt)}
                                </td>
                                <td className="py-2.5 pr-3 font-bold text-blue-900">{log.caseNumber ?? "—"}</td>
                                <td className="py-2.5 pr-3">
                                    {log.actorName} <span className="text-slate-400">({log.actorRole})</span>
                                </td>
                                <td className="py-2.5 pr-3 font-mono text-[11px]">{log.eventType}</td>
                                <td className="py-2.5 pr-3 text-slate-600">
                                    {log.previousStatus || "-"} → {log.newStatus || "-"}
                                </td>
                                <td className="py-2.5 pr-3">
                    <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            log.visibility === "PUBLIC"
                                ? "bg-emerald-50 text-emerald-800"
                                : "bg-slate-100 text-slate-700"
                        }`}
                    >
                      {log.visibility}
                    </span>
                                </td>
                                <td className="py-2.5 text-slate-700">{log.description}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}