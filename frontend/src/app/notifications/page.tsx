"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RoleGuard } from "@/components/role-guard";
import { Button, EmptyState, ErrorBanner, Icon, LoadingState, PageHeader } from "@/components/ui";
import { notificationApi } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { NotificationDto } from "@/types/api";

const ICONS: Record<string, string> = {
  CASE_SUBMITTED: "inbox",
  ADDITIONAL_INFO_SUBMITTED: "reply",
  CASE_SCREENED: "fact_check",
  INFORMATION_REQUESTED: "help",
  CASE_FORWARDED: "forward_to_inbox",
  INSTITUTION_RESPONDED: "mark_chat_read",
  CORRECTION_REQUESTED: "build",
  CORRECTIVE_ACTION_SUBMITTED: "construction",
  CASE_CLOSED: "task_alt",
};

function NotificationsWorkspace() {
  const router = useRouter();
  const [items, setItems] = useState<NotificationDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    notificationApi
      .list()
      .then(setItems)
      .catch((e) => setError(e.message ?? "Gagal memuat notifikasi."));
  }, []);

  const unread = (items ?? []).filter((n) => !n.read).length;

  async function open(n: NotificationDto) {
    if (!n.read) {
      setItems((prev) => (prev ?? []).map((x) => (x.id === n.id ? { ...x, read: true } : x)));
      notificationApi.markRead(n.id).catch(() => {});
    }
    if (n.link) router.push(n.link);
  }

  async function markAll() {
    setItems((prev) => (prev ?? []).map((x) => ({ ...x, read: true })));
    notificationApi.markAllRead().catch(() => {});
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Pemberitahuan"
        title="Notifikasi"
        subtitle="Pembaruan status laporan dan permintaan yang perlu ditindaklanjuti."
        actions={
          unread > 0 ? (
            <Button variant="secondary" icon="done_all" onClick={markAll}>
              Tandai semua dibaca
            </Button>
          ) : undefined
        }
      />

      {error && <ErrorBanner message={error} />}
      {!items && !error && <LoadingState label="Memuat notifikasi..." />}

      {items && items.length === 0 && (
        <EmptyState
          icon="notifications_off"
          title="Belum ada notifikasi"
          description="Pembaruan tentang laporan Anda akan muncul di sini dan dikirim ke email Anda."
        />
      )}

      {items && items.length > 0 && (
        <ul className="stagger flex flex-col gap-2">
          {items.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => open(n)}
                className={`card-lift flex w-full cursor-pointer items-start gap-3 rounded-lg border p-4 text-left shadow-card ${
                  n.read
                    ? "border-light-outline-variant bg-light-surface-container"
                    : "border-accent bg-accent-soft"
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${
                    n.read
                      ? "bg-light-surface-container-low text-light-on-surface-variant"
                      : "bg-light-primary text-light-on-primary"
                  }`}
                >
                  <Icon name={ICONS[n.type] ?? "notifications"} className="text-title-md" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-title text-title-md text-light-primary">{n.title}</span>
                    {!n.read && (
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent"
                        aria-label="Belum dibaca"
                      />
                    )}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">{n.message}</span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {formatDateTime(n.createdAt)}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <RoleGuard allow={["CITIZEN", "REVIEWER", "INSTITUTION", "ADMIN"]}>
      <NotificationsWorkspace />
    </RoleGuard>
  );
}
