"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authApi, ApiError } from "@/lib/api";
import { Icon } from "@/components/ui";

export default function VerifyEmailPage() {
    const [status, setStatus] = useState<"LOADING" | "SUCCESS" | "ERROR">("LOADING");
    const [message, setMessage] = useState("Memverifikasi tautan email Anda...");

    useEffect(() => {
        const token = new URLSearchParams(window.location.search).get("token");
        if (!token) {
            setStatus("ERROR");
            setMessage("Token verifikasi tidak ditemukan pada tautan.");
            return;
        }
        authApi
            .verifyEmail(token)
            .then((res) => {
                setStatus("SUCCESS");
                setMessage(res.message);
            })
            .catch((err) => {
                setStatus("ERROR");
                setMessage(err instanceof ApiError ? err.message : "Tautan verifikasi tidak valid.");
            });
    }, []);

    return (
        <div className="min-h-screen flex items-center justify-center bg-deep-navy px-5">
            <div className="w-full max-w-sm rounded-xl bg-light-surface-container p-6 card-shadow flex flex-col items-center text-center gap-4">
        <span
            className={`w-12 h-12 rounded-full flex items-center justify-center ${
                status === "SUCCESS"
                    ? "bg-status-green-bg text-status-green-text"
                    : status === "ERROR"
                        ? "bg-status-red-bg text-brand-red"
                        : "bg-status-teal-bg text-teal"
            }`}
        >
          <Icon
              name={status === "SUCCESS" ? "check_circle" : status === "ERROR" ? "error" : "mail"}
              className="text-headline-sm"
          />
        </span>
                <h1 className="font-headline text-headline-sm text-navy">
                    {status === "SUCCESS"
                        ? "Email Terverifikasi"
                        : status === "ERROR"
                            ? "Verifikasi Gagal"
                            : "Memverifikasi Email"}
                </h1>
                <p className="font-body text-body-sm text-charcoal">{message}</p>
                <Link
                    href="/login"
                    className="w-full min-h-11 rounded-full bg-teal hover:bg-[#1D6662] text-white font-label text-label-md flex items-center justify-center"
                >
                    Lanjut ke Halaman Masuk
                </Link>
            </div>
        </div>
    );
}