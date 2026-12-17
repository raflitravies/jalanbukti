"use client";

import { useEffect, useMemo, useState } from "react";
import { ErrorBanner, Icon, SuccessBanner, textareaClass, inputClass } from "@/components/ui";
import { useAuth } from "@/lib/auth-context";
import { ApiError, reviewerApi } from "@/lib/api";
import type { CaseSummaryDto, InstitutionResponse, Resolution } from "@/types/api";

function clip(text: string, max = 500) {
  const t = text.trim().replace(/\s+/g, " ");
  return t.length > max ? t.slice(0, max).trimEnd() + "..." : t;
}

interface Draft {
  stage: string;
  subject: string;
  body: string;
}

/** Teks email otomatis sesuai tahap penanganan terakhir. */
function buildDraft(
    c: CaseSummaryDto,
    responses: InstitutionResponse[],
    resolutions: Resolution[],
    reporterName: string,
    reviewerName: string,
    origin: string
): Draft {
  const lastResponse = responses[responses.length - 1];
  const lastResolution = resolutions[resolutions.length - 1];

  let stage: string;
  let line: string;
  let quote: string | null;

  if (c.status === "CLOSED") {
    stage = "Laporan selesai ditangani";
    line = "Laporan Anda telah selesai ditinjau dan ditutup.";
    quote = c.closureReason;
  } else if (lastResolution) {
    stage = "Perbaikan telah dilaksanakan";
    line = "Dinas terkait melaporkan bahwa perbaikan atas laporan Anda sudah dilaksanakan dan kini sedang kami tinjau.";
    quote = lastResolution.description;
  } else if (c.status === "CORRECTION") {
    stage = "Perbaikan sedang dikerjakan";
    line = "Kami telah meminta dinas terkait melakukan tindakan korektif, dan perbaikan sedang dikerjakan.";
    quote = lastResponse?.responseText ?? null;
  } else {
    stage = "Dinas mulai menangani";
    line = "Dinas terkait telah menanggapi dan mulai menangani laporan Anda.";
    quote = lastResponse?.responseText ?? null;
  }

  const lines = [
    `Yth. ${reporterName},`,
    "",
    "Kami dari tim reviewer Pantau Publik ingin mengabarkan perkembangan laporan Anda:",
    `${c.caseNumber}: ${c.title}`,
  ];
  if (c.locationText) lines.push(`Lokasi: ${c.locationText}`);
  lines.push("", line);
  if (quote) lines.push("", `Keterangan dari penanganan: "${clip(quote)}"`);
  lines.push(
      "",
      "Anda bisa memantau perkembangan lengkapnya di:",
      `${origin}/cases/${c.id}`,
      "",
      "Terima kasih sudah ikut mengawasi infrastruktur publik.",
      "",
      "Salam,",
      reviewerName,
      "Reviewer Pantau Publik"
  );

  return {
    stage,
    subject: `[Pantau Publik] Pembaruan laporan ${c.caseNumber}: ${stage}`,
    body: lines.join("\n"),
  };
}

export function NotifyReporterCard({
                                     caseInfo,
                                     institutionResponses,
                                     resolutions,
                                   }: {
  caseInfo: CaseSummaryDto;
  institutionResponses: InstitutionResponse[];
  resolutions: Resolution[];
}) {
  const { user } = useAuth();
  const [contact, setContact] = useState<{ name: string; email: string } | null>(null);
  const [contactError, setContactError] = useState(false);
  const [subject, setSubject] = useState<string | null>(null);
  const [body, setBody] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentMsg, setSentMsg] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    reviewerApi
        .reporterContact(caseInfo.id)
        .then((c) => {
          if (alive) setContact(c);
        })
        .catch(() => {
          if (alive) setContactError(true);
        });
    return () => {
      alive = false;
    };
  }, [caseInfo.id]);

  const draft = useMemo(
      () =>
          contact
              ? buildDraft(
                  caseInfo,
                  institutionResponses,
                  resolutions,
                  contact.name,
                  user?.name ?? "Tim Reviewer",
                  typeof window !== "undefined" ? window.location.origin : ""
              )
              : null,
      [caseInfo, institutionResponses, resolutions, contact, user?.name]
  );

  if (contactError) {
    return (
        <section className="flex items-center gap-3 rounded-lg border border-light-outline-variant bg-light-surface-container-low p-4">
          <Icon name="mail_lock" className="text-title-lg text-light-on-surface-variant" />
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Email pelapor belum bisa dimuat, jadi tombol kabar email belum tersedia. Muat ulang halaman ini; jika
            masih sama, pastikan server backend sudah versi terbaru.
          </p>
        </section>
    );
  }
  if (!contact || !draft) return null;

  // teks yang tampil = hasil edit reviewer, atau draf otomatis bila belum diubah
  const subjectValue = subject ?? draft.subject;
  const bodyValue = body ?? draft.body;

  async function handleSendEmail() {
    if (!subjectValue.trim() || !bodyValue.trim()) {
      setSendError("Subjek dan isi email tidak boleh kosong.");
      return;
    }
    setSending(true);
    setSentMsg(null);
    setSendError(null);
    try {
      await reviewerApi.notifyReporter(caseInfo.id, subjectValue.trim(), bodyValue.trim());
      setSentMsg(`Email berhasil dikirim ke ${contact?.email}.`);
    } catch (e) {
      setSendError(e instanceof ApiError ? e.message : "Gagal mengirim email ke pelapor.");
    } finally {
      setSending(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(`Kepada: ${contact?.email}\nSubjek: ${subjectValue}\n\n${bodyValue}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
      <section className="flex flex-col gap-4 rounded-lg border border-accent bg-accent-soft p-5 shadow-card">
        <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-light-primary text-light-on-primary">
          <Icon name="forward_to_inbox" className="text-title-md" />
        </span>
          <div className="flex flex-col gap-0.5">
            <h2 className="font-title text-title-md text-light-primary">Kabari Pelapor lewat Email</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Tahap saat ini: <strong className="text-light-primary">{draft.stage}</strong>. Teks email sudah
              disiapkan otomatis. Periksa atau ubah bila perlu, lalu klik tombol di bawah untuk mengirim langsung
              ke email pelapor melalui sistem.
            </p>
          </div>
        </div>

        {sentMsg && <SuccessBanner message={sentMsg} />}
        {sendError && <ErrorBanner message={sendError} />}

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border border-light-outline-variant bg-light-surface-container px-4 py-3">
          <span className="font-label text-label-sm text-light-on-surface-variant">Tujuan:</span>
          <span className="font-body text-body-md text-light-primary">{contact.name}</span>
          <span className="font-mono text-mono-sm text-accent">&lt;{contact.email}&gt;</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
              type="button"
              onClick={handleSendEmail}
              disabled={sending || !subjectValue.trim() || !bodyValue.trim()}
              className="inline-flex items-center gap-2 rounded-full bg-light-primary px-6 py-3 font-label text-label-lg text-light-on-primary shadow-sm transition-colors hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Icon name={sending ? "hourglass_top" : "send"} className="text-title-md" />
            {sending ? "Mengirim..." : "Kirim Email ke Pelapor"}
          </button>
          <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-2 rounded-full px-4 py-3 font-label text-label-lg text-light-primary transition-colors hover:bg-light-surface-container cursor-pointer"
          >
            <Icon name={copied ? "check" : "content_copy"} className="text-title-md text-accent" />
            {copied ? "Tersalin" : "Salin teks"}
          </button>
        </div>

        <details className="group rounded-md border border-light-outline-variant bg-light-surface-container">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-label text-label-lg text-light-primary">
            <span>Lihat atau ubah teks email (opsional)</span>
            <Icon name="expand_more" className="text-title-md transition-transform group-open:rotate-180" />
          </summary>
          <div className="flex flex-col gap-3 border-t border-light-outline-variant p-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">Subjek</span>
              <input value={subjectValue} onChange={(e) => setSubject(e.target.value)} className={inputClass} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">Isi email</span>
              <textarea
                  value={bodyValue}
                  onChange={(e) => setBody(e.target.value)}
                  rows={12}
                  className={textareaClass}
              />
            </label>
          </div>
        </details>

        <p className="font-body text-body-sm text-light-on-surface-variant">
          Email dikirim langsung oleh sistem melalui Brevo ke alamat pelapor yang terdaftar.
        </p>
      </section>
  );
}
