"use client";

import { useEffect } from "react";
import { Button, Icon, LinkButton } from "@/components/ui";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-gutter-md bg-light-background px-4 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-status-red-bg text-brand-red">
        <Icon name="error" className="text-headline-md" />
      </span>
      <h1 className="font-headline text-headline-md text-light-primary">Terjadi kesalahan</h1>
      <p className="max-w-md font-body text-body-md text-light-on-surface-variant text-pretty">
        Maaf, halaman ini gagal dimuat. Coba muat ulang. Jika masalah berlanjut, kembali ke halaman utama.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
        <Button icon="refresh" onClick={() => reset()}>
          Coba Lagi
        </Button>
        <LinkButton href="/" variant="secondary" icon="home">
          Ke Home
        </LinkButton>
      </div>
    </div>
  );
}
