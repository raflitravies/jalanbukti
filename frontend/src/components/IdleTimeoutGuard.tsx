"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

const IDLE_LIMIT_MS = 3 * 60 * 60 * 1000;
const CHECK_INTERVAL_MS = 60 * 1000;
const WRITE_THROTTLE_MS = 10 * 1000;
const STORAGE_KEY = "jb_last_activity_at";

export function IdleTimeoutGuard({ onLogout }: { onLogout: () => Promise<void> }) {
    const router = useRouter();
    const lastWriteRef = useRef(0);
    const isLoggingOutRef = useRef(false);

    useEffect(() => {
        const recordActivity = (force = false) => {
            const now = Date.now();
            if (!force && now - lastWriteRef.current < WRITE_THROTTLE_MS) return;
            lastWriteRef.current = now;
            localStorage.setItem(STORAGE_KEY, String(now));
        };

        recordActivity(true);

        const events: Array<keyof WindowEventMap> = [
            "mousedown",
            "keydown",
            "scroll",
            "touchstart",
        ];
        const handleActivity = () => recordActivity(false);
        events.forEach((ev) => window.addEventListener(ev, handleActivity, { passive: true }));

        const interval = window.setInterval(async () => {
            if (isLoggingOutRef.current) return;

            const last = Number(localStorage.getItem(STORAGE_KEY) ?? Date.now());
            if (Date.now() - last >= IDLE_LIMIT_MS) {
                isLoggingOutRef.current = true;
                localStorage.removeItem(STORAGE_KEY);
                await onLogout().catch(() => {});
                router.replace("/login?reason=idle");
            }
        }, CHECK_INTERVAL_MS);

        return () => {
            events.forEach((ev) => window.removeEventListener(ev, handleActivity));
            window.clearInterval(interval);
        };
    }, [onLogout, router]);

    return null;
}
