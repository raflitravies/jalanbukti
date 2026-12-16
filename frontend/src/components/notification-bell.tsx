"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { notificationApi } from "@/lib/api";
import { Icon } from "@/components/ui";

export function NotificationBell() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let alive = true;
    const load = () => {
      notificationApi
        .unreadCount()
        .then((r) => {
          if (alive) setCount(r.count);
        })
        .catch(() => {});
    };
    load();
    const timer = window.setInterval(load, 30000);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => {
      alive = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  return (
    <Link
      href="/notifications"
      aria-label={count > 0 ? `Notifikasi, ${count} belum dibaca` : "Notifikasi"}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container text-light-primary transition-colors duration-state-change hover:bg-accent-soft"
    >
      <Icon name="notifications" className="text-title-lg" />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-red px-1 font-label text-[11px] font-bold leading-none text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
