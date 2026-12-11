"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi, ApiError } from "@/lib/api";
import { useAuth, roleHome } from "@/lib/auth-context";
import { AppShell } from "@/components/app-shell";
import { Icon, LoadingState } from "@/components/ui";

export default function AccountPage() {
    const { user, loading, logout, refresh } = useAuth();
    const router = useRouter();

    // Edit Profile state
    const [name, setName] = useState("");
    const [savingProfile, setSavingProfile] = useState(false);
    const [profileMsg, setProfileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

    // Change Password state
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [savingPwd, setSavingPwd] = useState(false);
    const [pwdMsg, setPwdMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

    useEffect(() => {
        if (!loading && !user) {
            router.replace("/login");
        } else if (user) {

            setName(user.name);
        }
    }, [loading, user, router]);

    if (loading || !user) {
        return (
            <AppShell>
                <LoadingState label="Memuat profil akun..." />
            </AppShell>
        );
    }

    const isDemo = user.email.endsWith("@jalanbukti.demo");

    async function handleSaveProfile(e: FormEvent) {
        e.preventDefault();
        setProfileMsg(null);
        if (!name.trim()) {
            setProfileMsg({ type: "err", text: "Nama tidak boleh kosong." });
            return;
        }

        setSavingProfile(true);
        try {
            await authApi.updateProfile(name.trim());
            await refresh();
            setProfileMsg({ type: "ok", text: "Profil berhasil diperbarui." });
        } catch (err) {
            setProfileMsg({
                type: "err",
                text: err instanceof ApiError ? err.message : "Gagal memperbarui profil.",
            });
        } finally {
            setSavingProfile(false);
        }
    }

    async function handleChangePassword(e: FormEvent) {
        e.preventDefault();
        setPwdMsg(null);

        if (newPassword.length < 8) {
            setPwdMsg({ type: "err", text: "Kata sandi baru minimal 8 karakter." });
            return;
        }
        if (newPassword !== confirmPassword) {
            setPwdMsg({ type: "err", text: "Konfirmasi kata sandi baru tidak cocok." });
            return;
        }

        setSavingPwd(true);
        try {
            await authApi.changePassword(currentPassword, newPassword);
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setPwdMsg({ type: "ok", text: "Kata sandi berhasil diperbarui." });
        } catch (err) {
            setPwdMsg({
                type: "err",
                text: err instanceof ApiError ? err.message : "Gagal mengubah kata sandi.",
            });
        } finally {
            setSavingPwd(false);
        }
    }

    async function handleLogout() {
        await logout();
        router.push("/login");
    }

    return (
        <AppShell>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Identity Card (5 Cols) */}
                <section className="lg:col-span-5 relative overflow-hidden rounded-2xl bg-deep-navy text-dark-on-surface p-6 md:p-8 flex flex-col gap-6">
                    <div
                        className="pointer-events-none absolute -right-12 -bottom-12 w-60 h-60 rounded-full opacity-25 blur-3xl"
                        style={{ background: "radial-gradient(circle, #2DD4BF 0%, transparent 70%)" }}
                        aria-hidden="true"
                    />

                    <div className="relative z-10 flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-teal text-white flex items-center justify-center font-headline text-display-lg-mobile shadow-md shrink-0">
                            {user.name.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="min-w-0">
              <span className="inline-flex items-center rounded-full bg-teal/20 border border-teal-bright/30 text-teal-bright px-3 py-0.5 font-mono text-mono-sm">
                {user.role}
              </span>
                            <h1 className="font-headline text-headline-md text-white truncate mt-1.5">
                                {user.name}
                            </h1>
                            <p className="font-mono text-mono-sm text-dark-on-surface-variant truncate">
                                {user.email}
                            </p>
                        </div>
                    </div>

                    <div className="relative z-10 pt-4 border-t border-dark-outline flex items-center justify-between text-body-sm">
                        <span className="text-dark-on-surface-variant">Status Akun</span>
                        <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-teal-bright">
              <span className="w-2 h-2 rounded-full bg-teal-bright" />
              Aktif
            </span>
                    </div>

                    <div className="relative z-10 flex flex-wrap gap-2.5 pt-1">
                        <Link
                            href={roleHome(user.role)}
                            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-teal hover:bg-teal/90 text-white px-4 py-2.5 font-label text-label-md transition-colors"
                        >
                            <Icon name="space_dashboard" className="text-body-md" />
                            Ke Ruang Kerja
                        </Link>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex items-center justify-center gap-2 rounded-full border border-dark-outline hover:border-brand-red/60 hover:bg-brand-red/15 text-dark-on-surface-variant hover:text-white px-4 py-2.5 font-label text-label-md transition-colors cursor-pointer"
                        >
                            <Icon name="logout" className="text-body-md" />
                            Keluar
                        </button>
                    </div>
                </section>

                {/* Right Forms (7 Cols) */}
                <div className="lg:col-span-7 flex flex-col gap-5">
                    {isDemo && (
                        <div className="rounded-xl bg-status-amber-bg border border-amber/50 px-4 py-3 flex items-center gap-2.5">
                            <Icon name="lock" className="text-title-md text-status-amber-text shrink-0" />
                            <p className="font-body text-body-sm text-status-amber-text">
                                Akun demo dilindungi dari perubahan profil dan kata sandi. Daftar akun baru untuk menguji fitur edit profil.
                            </p>
                        </div>
                    )}

                    {/* Edit Profile Card */}
                    <form
                        onSubmit={handleSaveProfile}
                        className="rounded-2xl bg-light-surface-container border border-soft-gray p-6 flex flex-col gap-4"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="font-headline text-headline-sm text-navy">Edit Profil</h2>
                                <p className="font-body text-body-sm text-light-on-surface-variant">
                                    Perbarui nama tampilan Anda di dalam sistem.
                                </p>
                            </div>
                            <span className="w-10 h-10 rounded-xl bg-status-teal-bg text-status-teal-text flex items-center justify-center shrink-0">
                <Icon name="person" className="text-title-md" />
              </span>
                        </div>

                        {profileMsg && (
                            <div
                                className={`rounded-xl px-4 py-2.5 font-body text-body-sm ${
                                    profileMsg.type === "ok"
                                        ? "bg-status-teal-bg text-status-teal-text"
                                        : "bg-status-red-bg text-brand-red"
                                }`}
                            >
                                {profileMsg.text}
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <label className="flex flex-col gap-1.5">
                                <span className="font-label text-label-md text-navy">Nama Lengkap</span>
                                <input
                                    type="text"
                                    value={name}
                                    disabled={isDemo || savingProfile}
                                    onChange={(e) => setName(e.target.value)}
                                    maxLength={120}
                                    required
                                    className="rounded-xl border border-soft-gray bg-light-surface px-3.5 py-2.5 font-body text-body-md text-navy focus:border-teal focus:outline-none disabled:opacity-60"
                                />
                            </label>

                            <label className="flex flex-col gap-1.5">
                                <span className="font-label text-label-md text-navy">Email</span>
                                <input
                                    type="email"
                                    value={user.email}
                                    disabled
                                    className="rounded-xl border border-soft-gray bg-light-surface/60 px-3.5 py-2.5 font-mono text-mono-sm text-light-on-surface-variant opacity-75 cursor-not-allowed"
                                />
                            </label>
                        </div>

                        <div className="flex justify-end pt-1">
                            <button
                                type="submit"
                                disabled={isDemo || savingProfile || name.trim() === user.name}
                                className="inline-flex items-center gap-2 rounded-full bg-teal hover:bg-teal/90 disabled:opacity-50 text-white px-5 py-2.5 font-label text-label-md transition-all cursor-pointer disabled:cursor-not-allowed"
                            >
                                <Icon name="save" className="text-body-md" />
                                {savingProfile ? "Menyimpan..." : "Simpan Profil"}
                            </button>
                        </div>
                    </form>

                    {/* Reset / Change Password Card */}
                    <form
                        onSubmit={handleChangePassword}
                        className="rounded-2xl bg-light-surface-container border border-soft-gray p-6 flex flex-col gap-4"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="font-headline text-headline-sm text-navy">Ubah Kata Sandi</h2>
                                <p className="font-body text-body-sm text-light-on-surface-variant">
                                    Gunakan kata sandi baru minimal 8 karakter untuk keamanan akun.
                                </p>
                            </div>
                            <span className="w-10 h-10 rounded-xl bg-status-amber-bg text-status-amber-text flex items-center justify-center shrink-0">
                <Icon name="key" className="text-title-md" />
              </span>
                        </div>

                        {pwdMsg && (
                            <div
                                className={`rounded-xl px-4 py-2.5 font-body text-body-sm ${
                                    pwdMsg.type === "ok"
                                        ? "bg-status-teal-bg text-status-teal-text"
                                        : "bg-status-red-bg text-brand-red"
                                }`}
                            >
                                {pwdMsg.text}
                            </div>
                        )}

                        <div className="flex flex-col gap-3.5">
                            <label className="flex flex-col gap-1.5">
                                <span className="font-label text-label-md text-navy">Kata Sandi Saat Ini</span>
                                <input
                                    type="password"
                                    value={currentPassword}
                                    disabled={isDemo || savingPwd}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    required
                                    placeholder="Masukkan kata sandi lama"
                                    className="rounded-xl border border-soft-gray bg-light-surface px-3.5 py-2.5 font-body text-body-md text-navy focus:border-teal focus:outline-none disabled:opacity-60"
                                />
                            </label>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <label className="flex flex-col gap-1.5">
                                    <span className="font-label text-label-md text-navy">Kata Sandi Baru</span>
                                    <input
                                        type="password"
                                        value={newPassword}
                                        disabled={isDemo || savingPwd}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        minLength={8}
                                        maxLength={72}
                                        required
                                        placeholder="Minimal 8 karakter"
                                        className="rounded-xl border border-soft-gray bg-light-surface px-3.5 py-2.5 font-body text-body-md text-navy focus:border-teal focus:outline-none disabled:opacity-60"
                                    />
                                </label>

                                <label className="flex flex-col gap-1.5">
                                    <span className="font-label text-label-md text-navy">Konfirmasi Kata Sandi Baru</span>
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        disabled={isDemo || savingPwd}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        minLength={8}
                                        maxLength={72}
                                        required
                                        placeholder="Ulangi kata sandi baru"
                                        className="rounded-xl border border-soft-gray bg-light-surface px-3.5 py-2.5 font-body text-body-md text-navy focus:border-teal focus:outline-none disabled:opacity-60"
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="flex justify-end pt-1">
                            <button
                                type="submit"
                                disabled={isDemo || savingPwd || !currentPassword || !newPassword || !confirmPassword}
                                className="inline-flex items-center gap-2 rounded-full bg-deep-navy hover:bg-navy disabled:opacity-50 text-white px-5 py-2.5 font-label text-label-md transition-all cursor-pointer disabled:cursor-not-allowed"
                            >
                                <Icon name="lock_reset" className="text-body-md" />
                                {savingPwd ? "Memperbarui..." : "Perbarui Kata Sandi"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppShell>
    );
}