"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { RoleGuard } from "@/components/role-guard";
import { adminApi, ApiError, type AdminUserItem, type AuditLogItem } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { ErrorBanner, Icon, LoadingState } from "@/components/ui";
import { roleLabel } from "@/components/badges";
import { formatDate } from "@/lib/format";

const ROLE_FILTERS = ["ALL", "CITIZEN", "REVIEWER", "INSTITUTION", "ADMIN"] as const;
const STAFF_ROLES = [
    { value: "REVIEWER" as const, label: "Reviewer (Pemeriksa Independen)" },
    { value: "INSTITUTION" as const, label: "Institusi (Perwakilan Dinas)" },
    { value: "ADMIN" as const, label: "Admin (Administrator Sistem)" },
];

function roleBadgeStyle(role: string) {
    switch (role) {
        case "CITIZEN":
            return "bg-status-teal-bg text-status-teal-text";
        case "REVIEWER":
            return "bg-status-blue-bg text-status-blue-text";
        case "INSTITUTION":
            return "bg-status-purple-bg text-status-purple-text";
        default:
            return "bg-status-gray-bg text-status-gray-text";
    }
}

function AdminControlCenter() {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState<AdminUserItem[] | null>(null);
    const [logs, setLogs] = useState<AuditLogItem[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

    // Create Staff Account form state
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newName, setNewName] = useState("");
    const [newEmail, setNewEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [newRole, setNewRole] = useState<"REVIEWER" | "INSTITUTION" | "ADMIN">("REVIEWER");
    const [creating, setCreating] = useState(false);

    // User filters & row action states
    const [userQuery, setUserQuery] = useState("");
    const [roleFilter, setRoleFilter] = useState<string>("ALL");
    const [busyUserId, setBusyUserId] = useState<string | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    // Audit log filters
    const [logQuery, setLogQuery] = useState("");
    const [logRoleFilter, setLogRoleFilter] = useState<string>("ALL");
    const LOG_PAGE_SIZE = 50;
    const [logPage, setLogPage] = useState(0);
    const [logHasMore, setLogHasMore] = useState(true);
    const [loadingMoreLogs, setLoadingMoreLogs] = useState(false);

    const loadData = useCallback(async () => {
        try {
            const [u, l] = await Promise.all([adminApi.listUsers(), adminApi.listAuditLogs(0, LOG_PAGE_SIZE)]);
            setUsers(u);
            setLogs(l);
            setLogPage(0);
            setLogHasMore(l.length === LOG_PAGE_SIZE);
            setError(null);
        } catch (e) {
            setError(e instanceof ApiError ? e.message : "Gagal memuat data administrasi.");
        }
    }, []);

    async function handleLoadMoreLogs() {
        setLoadingMoreLogs(true);
        try {
            const nextPage = logPage + 1;
            const more = await adminApi.listAuditLogs(nextPage, LOG_PAGE_SIZE);
            setLogs((prev) => [...(prev ?? []), ...more]);
            setLogPage(nextPage);
            setLogHasMore(more.length === LOG_PAGE_SIZE);
        } catch (e) {
            setError(e instanceof ApiError ? e.message : "Gagal memuat log tambahan.");
        } finally {
            setLoadingMoreLogs(false);
        }
    }

    useEffect(() => {
        loadData();
    }, [loadData]);

    function handleCopy(value: string, key: string) {
        navigator.clipboard?.writeText(value);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 1600);
    }

    async function handleCreateUser(e: FormEvent) {
        e.preventDefault();
        setFeedback(null);
        setCreating(true);
        try {
            const created = await adminApi.createUser({
                name: newName.trim(),
                email: newEmail.trim(),
                password: newPassword,
                role: newRole,
            });
            setNewName("");
            setNewEmail("");
            setNewPassword("");
            setNewRole("REVIEWER");
            setShowCreateForm(false);
            setFeedback({
                type: "ok",
                text: `Akun ${roleLabel(created.role)} (${created.email}) berhasil dibuat.`,
            });
            await loadData();
        } catch (err) {
            setFeedback({
                type: "err",
                text: err instanceof ApiError ? err.message : "Gagal membuat akun baru.",
            });
        } finally {
            setCreating(false);
        }
    }

    async function handleToggleFreeze(target: AdminUserItem) {
        setFeedback(null);
        setBusyUserId(target.id);
        try {
            const res = await adminApi.toggleUserActive(target.id);
            setFeedback({
                type: "ok",
                text: res.active
                    ? `Akun ${target.email} berhasil diaktifkan kembali.`
                    : `Akun ${target.email} telah dibekukan (freeze).`,
            });
            await loadData();
        } catch (e) {
            setFeedback({
                type: "err",
                text: e instanceof ApiError ? e.message : "Gagal mengubah status akun.",
            });
        } finally {
            setBusyUserId(null);
        }
    }

    async function handleDeleteUser(target: AdminUserItem) {
        setFeedback(null);
        setBusyUserId(target.id);
        try {
            await adminApi.deleteUser(target.id);
            setConfirmDeleteId(null);
            setFeedback({
                type: "ok",
                text: `Akun ${target.email} berhasil dihapus permanen.`,
            });
            await loadData();
        } catch (e) {
            setConfirmDeleteId(null);
            setFeedback({
                type: "err",
                text: e instanceof ApiError ? e.message : "Gagal menghapus akun.",
            });
        } finally {
            setBusyUserId(null);
        }
    }

    const stats = useMemo(() => {
        const list = users ?? [];
        return {
            totalUsers: list.length,
            activeUsers: list.filter((u) => u.active).length,
            frozenUsers: list.filter((u) => !u.active).length,
            totalLogs: (logs ?? []).length,
        };
    }, [users, logs]);

    const filteredUsers = useMemo(() => {
        if (!users) return [];
        const q = userQuery.trim().toLowerCase();
        return users.filter((u) => {
            const matchRole = roleFilter === "ALL" || u.role === roleFilter;
            const matchQuery =
                !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
            return matchRole && matchQuery;
        });
    }, [users, roleFilter, userQuery]);

    const filteredLogs = useMemo(() => {
        if (!logs) return [];
        const q = logQuery.trim().toLowerCase();
        return logs.filter((l) => {
            const matchRole = logRoleFilter === "ALL" || l.actorRole === logRoleFilter;
            const matchQuery =
                !q ||
                l.actorName.toLowerCase().includes(q) ||
                l.eventType.toLowerCase().includes(q) ||
                l.description.toLowerCase().includes(q) ||
                (l.caseNumber && l.caseNumber.toLowerCase().includes(q));
            return matchRole && matchQuery;
        });
    }, [logs, logRoleFilter, logQuery]);

    return (
        <div className="flex flex-col gap-6">
            {/* Hero Banner (Without Default Password Box) */}
            <section className="flex flex-col gap-gutter-lg border-b border-light-outline-variant pb-gutter-lg lg:flex-row lg:items-end lg:justify-between">
                <div className="relative z-10 flex flex-col gap-1.5 max-w-xl">
          <span className="inline-flex w-fit items-center rounded-full bg-accent-soft px-3 py-1 font-label text-label-sm text-light-primary uppercase tracking-wider">
            Pusat Kendali Administrator
          </span>
                    <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary">
                        Manajemen Pengguna & Audit Log
                    </h1>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                        Buat akun Reviewer, Institusi, atau Admin, kelola status akses pengguna, dan pantau rekam jejak aktivitas sistem.
                    </p>
                </div>

                <div className="relative z-10 flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                        type="button"
                        onClick={() => setShowCreateForm((v) => !v)}
                        className="inline-flex items-center gap-2 rounded-full bg-light-primary hover:bg-light-primary-container text-light-on-primary px-5 py-3 font-label text-label-md shadow-sm transition-all cursor-pointer"
                    >
                        <Icon name={showCreateForm ? "close" : "person_add"} className="text-body-md" />
                        <span>{showCreateForm ? "Tutup Form" : "Buat Akun"}</span>
                    </button>

                    <button
                        type="button"
                        onClick={loadData}
                        className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container hover:bg-accent-soft text-light-primary px-5 py-3 font-label text-label-md transition-colors cursor-pointer"
                    >
                        <Icon name="refresh" className="text-body-md" />
                        <span>Segarkan</span>
                    </button>
                </div>
            </section>

            {/* Collapsible Create Staff Account Panel (REVIEWER / INSTITUTION / ADMIN only) */}
            {showCreateForm && (
                <form
                    onSubmit={handleCreateUser}
                    className="rounded-lg bg-light-surface-container border-2 border-teal p-5 md:p-6 flex flex-col gap-4 card-shadow-sm"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="font-headline text-headline-sm text-navy">
                                Buat Akun Internal / Instansi
                            </h2>
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                                Khusus pembuatan akun peran Reviewer, Institusi, atau Admin.
                            </p>
                        </div>
                        <span className="w-10 h-10 rounded-md bg-status-teal-bg text-status-teal-text flex items-center justify-center shrink-0">
              <Icon name="person_add" className="text-title-md" />
            </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                        <label className="flex flex-col gap-1.5">
                            <span className="font-label text-label-sm text-navy">Peran Akun</span>
                            <select
                                value={newRole}
                                onChange={(e) =>
                                    setNewRole(e.target.value as "REVIEWER" | "INSTITUTION" | "ADMIN")
                                }
                                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-body-sm text-light-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent"
                            >
                                {STAFF_ROLES.map((r) => (
                                    <option key={r.value} value={r.value}>
                                        {r.label}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="flex flex-col gap-1.5">
                            <span className="font-label text-label-sm text-navy">Nama Lengkap / Instansi</span>
                            <input
                                type="text"
                                required
                                maxLength={120}
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                placeholder="Contoh: Pemeriksa Wilayah II"
                                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-body-sm text-light-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent"
                            />
                        </label>

                        <label className="flex flex-col gap-1.5">
                            <span className="font-label text-label-sm text-navy">Email</span>
                            <input
                                type="email"
                                required
                                maxLength={160}
                                value={newEmail}
                                onChange={(e) => setNewEmail(e.target.value)}
                                placeholder="nama@instansi.go.id"
                                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-body-sm text-light-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent"
                            />
                        </label>

                        <label className="flex flex-col gap-1.5">
                            <span className="font-label text-label-sm text-navy">Kata Sandi Awal</span>
                            <input
                                type="password"
                                required
                                minLength={8}
                                maxLength={72}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Minimal 8 karakter"
                                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-body-sm text-light-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent"
                            />
                        </label>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-1">
                        <button
                            type="button"
                            onClick={() => setShowCreateForm(false)}
                            className="rounded-full bg-status-red-bg hover:bg-brand-red text-brand-red hover:text-white px-4 py-2 font-label text-label-sm transition-colors cursor-pointer"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={creating}
                            className="inline-flex items-center gap-1.5 rounded-full bg-teal hover:bg-teal/90 disabled:opacity-50 text-white px-5 py-2 font-label text-label-sm transition-colors cursor-pointer"
                        >
                            <Icon name="check" className="text-body-md" />
                            <span>{creating ? "Menyimpan..." : "Simpan Akun"}</span>
                        </button>
                    </div>
                </form>
            )}

            {/* 4-Column KPI Bento Strip */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-4 flex items-center justify-between">
                    <div>
                        <p className="font-label text-label-sm text-light-on-surface-variant">Total Pengguna</p>
                        <p className="font-headline text-headline-lg text-navy tabular-nums mt-0.5">
                            {stats.totalUsers}
                        </p>
                    </div>
                    <span className="w-10 h-10 rounded-md bg-status-blue-bg text-status-blue-text flex items-center justify-center">
            <Icon name="group" className="text-title-md" />
          </span>
                </div>

                <div className="rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-4 flex items-center justify-between">
                    <div>
                        <p className="font-label text-label-sm text-light-on-surface-variant">Akun Aktif</p>
                        <p className="font-headline text-headline-lg text-teal tabular-nums mt-0.5">
                            {stats.activeUsers}
                        </p>
                    </div>
                    <span className="w-10 h-10 rounded-md bg-status-teal-bg text-status-teal-text flex items-center justify-center">
            <Icon name="verified_user" className="text-title-md" />
          </span>
                </div>

                <div className="rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-4 flex items-center justify-between">
                    <div>
                        <p className="font-label text-label-sm text-light-on-surface-variant">Dibekukan (Freeze)</p>
                        <p className="font-headline text-headline-lg text-status-amber-text tabular-nums mt-0.5">
                            {stats.frozenUsers}
                        </p>
                    </div>
                    <span className="w-10 h-10 rounded-md bg-status-amber-bg text-status-amber-text flex items-center justify-center">
            <Icon name="ac_unit" className="text-title-md" />
          </span>
                </div>

                <div className="rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-4 flex items-center justify-between">
                    <div>
                        <p className="font-label text-label-sm text-light-on-surface-variant">Catatan Audit</p>
                        <p className="font-headline text-headline-lg text-status-purple-text tabular-nums mt-0.5">
                            {stats.totalLogs}
                        </p>
                    </div>
                    <span className="w-10 h-10 rounded-md bg-status-purple-bg text-status-purple-text flex items-center justify-center">
            <Icon name="history" className="text-title-md" />
          </span>
                </div>
            </section>

            {error && <ErrorBanner message={error} />}

            {feedback && (
                <div
                    className={`rounded-lg px-4 py-3 flex items-center justify-between gap-3 border ${
                        feedback.type === "ok"
                            ? "bg-status-teal-bg border-teal/30 text-status-teal-text"
                            : "bg-status-red-bg border-brand-red/30 text-brand-red"
                    }`}
                >
                    <div className="flex items-center gap-2">
                        <Icon
                            name={feedback.type === "ok" ? "check_circle" : "error"}
                            className="text-title-md shrink-0"
                        />
                        <span className="font-body text-body-sm">{feedback.text}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => setFeedback(null)}
                        className="text-current opacity-70 hover:opacity-100 cursor-pointer"
                    >
                        <Icon name="close" className="text-body-md" />
                    </button>
                </div>
            )}

            {(!users || !logs) && !error && <LoadingState label="Memuat data pengguna dan log audit..." />}

            {/* SECTION 1: User Management Bento Grid */}
            {users && (
                <section className="rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-5 md:p-6 flex flex-col gap-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h2 className="font-headline text-headline-sm text-navy">Manajemen Akun Pengguna</h2>
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                                Bekukan sementara (Freeze) atau hapus akun pengguna. Akun demo sistem tetap dilindungi.
                            </p>
                        </div>

                        <div className="relative w-full md:w-72">
                            <Icon
                                name="search"
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant text-title-md"
                            />
                            <input
                                type="search"
                                value={userQuery}
                                onChange={(e) => setUserQuery(e.target.value)}
                                placeholder="Cari nama atau email..."
                                className="w-full rounded-full bg-light-surface border border-soft-gray focus:border-teal pl-10 pr-4 py-2 font-body text-body-sm text-navy focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Role Filter Pills */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {ROLE_FILTERS.map((r) => (
                            <button
                                key={r}
                                type="button"
                                onClick={() => setRoleFilter(r)}
                                className={`shrink-0 rounded-full px-3.5 py-1.5 font-label text-label-sm transition-colors cursor-pointer ${
                                    roleFilter === r
                                        ? "bg-light-primary text-light-on-primary"
                                        : "bg-light-surface border border-soft-gray text-light-on-surface-variant hover:border-teal hover:text-navy"
                                }`}
                            >
                                {r === "ALL" ? "Semua Peran" : roleLabel(r)}
                            </button>
                        ))}
                    </div>

                    {/* User Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        {filteredUsers.map((u) => {
                            const isDemo = u.email.endsWith("@jalanbukti.demo");
                            const isSelf = currentUser?.id === u.id;
                            const isBusy = busyUserId === u.id;
                            const isConfirmingDelete = confirmDeleteId === u.id;

                            return (
                                <div
                                    key={u.id}
                                    className={`rounded-lg border p-4 flex flex-col justify-between gap-4 transition-all ${
                                        u.active
                                            ? "bg-light-surface-container-low border-light-outline-variant"
                                            : "bg-status-amber-bg/40 border-status-amber-text/30"
                                    }`}
                                >
                                    <div className="flex flex-col gap-2.5">
                                        <div className="flex items-center justify-between gap-2">
                      <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${roleBadgeStyle(
                              u.role
                          )}`}
                      >
                        {roleLabel(u.role)}
                      </span>

                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                                                    u.active
                                                        ? "bg-status-green-bg text-status-green-text"
                                                        : "bg-status-amber-bg text-status-amber-text"
                                                }`}
                                            >
                        <Icon
                            name={u.active ? "check_circle" : "ac_unit"}
                            className="text-[13px]"
                        />
                                                {u.active ? "Aktif" : "Dibekukan"}
                      </span>
                                        </div>

                                        <div className="min-w-0">
                                            <p className="font-title text-title-md text-navy truncate">{u.name}</p>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                          {u.email}
                        </span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopy(u.email, u.id)}
                                                    className="text-light-on-surface-variant hover:text-teal shrink-0 cursor-pointer"
                                                    title="Salin email"
                                                >
                                                    <Icon
                                                        name={copiedKey === u.id ? "check" : "content_copy"}
                                                        className="text-[14px]"
                                                    />
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Footer */}
                                    <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                                        {isDemo || isSelf ? (
                                            <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant">
                        <Icon name="shield" className="text-body-md text-teal" />
                                                {isSelf ? "Akun Anda" : "Akun Demo Terlindungi"}
                      </span>
                                        ) : isConfirmingDelete ? (
                                            <div className="flex items-center justify-between gap-2 w-full">
                        <span className="font-label text-label-sm text-brand-red">
                          Hapus permanen?
                        </span>
                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => setConfirmDeleteId(null)}
                                                        className="rounded-full border border-soft-gray bg-light-surface-container px-2.5 py-1 font-label text-label-sm text-navy cursor-pointer"
                                                    >
                                                        Batal
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => handleDeleteUser(u)}
                                                        className="rounded-full bg-brand-red text-white px-3 py-1 font-label text-label-sm cursor-pointer disabled:opacity-50"
                                                    >
                                                        {isBusy ? "..." : "Ya, Hapus"}
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={() => handleToggleFreeze(u)}
                                                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-label text-label-sm transition-colors cursor-pointer disabled:opacity-50 ${
                                                        u.active
                                                            ? "bg-status-amber-bg hover:bg-status-amber-text text-status-amber-text hover:text-white"
                                                            : "bg-status-teal-bg hover:bg-teal text-status-teal-text hover:text-white"
                                                    }`}
                                                >
                                                    <Icon
                                                        name={u.active ? "ac_unit" : "lock_open"}
                                                        className="text-[15px]"
                                                    />
                                                    <span>{u.active ? "Bekukan" : "Aktifkan"}</span>
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={() => setConfirmDeleteId(u.id)}
                                                    className="inline-flex items-center gap-1 rounded-full bg-status-red-bg hover:bg-brand-red text-brand-red hover:text-white px-3 py-1.5 font-label text-label-sm transition-colors cursor-pointer disabled:opacity-50"
                                                >
                                                    <Icon name="delete" className="text-[15px]" />
                                                    <span>Hapus</span>
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* SECTION 2: Full User Activity Audit Log */}
            {logs && (
                <section className="rounded-lg bg-light-surface-container border border-light-outline-variant shadow-card p-5 md:p-6 flex flex-col gap-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h2 className="font-headline text-headline-sm text-navy">
                                Log Audit Aktivitas Pengguna
                            </h2>
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                                Rekam jejak peristiwa pelaporan, verifikasi, tanggapan institusi, dan tindakan administratif.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                            <select
                                value={logRoleFilter}
                                onChange={(e) => setLogRoleFilter(e.target.value)}
                                className="rounded-full bg-light-surface border border-soft-gray focus:border-teal px-3.5 py-2 font-label text-label-sm text-navy focus:outline-none"
                            >
                                <option value="ALL">Semua Peran Aktor</option>
                                <option value="CITIZEN">CITIZEN</option>
                                <option value="REVIEWER">REVIEWER</option>
                                <option value="INSTITUTION">INSTITUTION</option>
                                <option value="ADMIN">ADMIN</option>
                            </select>

                            <div className="relative w-full sm:w-64">
                                <Icon
                                    name="search"
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant text-title-md"
                                />
                                <input
                                    type="search"
                                    value={logQuery}
                                    onChange={(e) => setLogQuery(e.target.value)}
                                    placeholder="Cari aktor, kasus, atau aksi..."
                                    className="w-full rounded-full bg-light-surface border border-soft-gray focus:border-teal pl-10 pr-4 py-2 font-body text-body-sm text-navy focus:outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2.5 max-h-[540px] overflow-y-auto pr-1">
                        {filteredLogs.length === 0 ? (
                            <p className="font-body text-body-sm text-light-on-surface-variant py-6 text-center">
                                Tidak ada catatan audit yang cocok dengan filter.
                            </p>
                        ) : (
                            filteredLogs.map((log) => (
                                <div
                                    key={log.id}
                                    className="rounded-lg border border-soft-gray bg-light-surface/50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                >
                                    <div className="flex flex-col gap-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                      <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${roleBadgeStyle(
                              log.actorRole
                          )}`}
                      >
                        {roleLabel(log.actorRole)}
                      </span>
                                            <span className="font-title text-title-sm text-navy">
                        {log.actorName}
                      </span>
                                            <span className="font-mono text-mono-sm text-teal bg-status-teal-bg px-2 py-0.5 rounded">
                        {log.eventType}
                      </span>
                                            {log.caseNumber && (
                                                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                          • {log.caseNumber}
                        </span>
                                            )}
                                        </div>
                                        <p className="font-body text-body-sm text-charcoal">
                                            {log.description}
                                        </p>
                                    </div>

                                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 text-right">
                    <span
                        className={`rounded-full px-2 py-0.5 font-label text-[11px] ${
                            log.visibility === "PUBLIC"
                                ? "bg-status-teal-bg text-status-teal-text"
                                : "bg-status-gray-bg text-status-gray-text"
                        }`}
                    >
                      {log.visibility}
                    </span>
                                        <span className="font-mono text-[11px] text-light-on-surface-variant">
                      {log.createdAt ? formatDate(log.createdAt) : "-"}
                    </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {logHasMore && !logQuery.trim() && logRoleFilter === "ALL" && (
                        <div className="flex justify-center pt-1">
                            <button
                                type="button"
                                onClick={handleLoadMoreLogs}
                                disabled={loadingMoreLogs}
                                className="rounded-full border border-soft-gray px-4 py-2 font-label text-label-sm text-navy hover:bg-light-surface-container-low disabled:opacity-50"
                            >
                                {loadingMoreLogs ? "Memuat..." : "Muat Lebih Banyak"}
                            </button>
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}

export default function AdminPage() {
    return (
        <RoleGuard allow={["ADMIN"]}>
            <AdminControlCenter />
        </RoleGuard>
    );
}