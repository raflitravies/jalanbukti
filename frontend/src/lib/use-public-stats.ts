"use client";

import { useEffect, useState } from "react";
import { publicApi } from "@/lib/api";
import type { PublicStatsResponse } from "@/types/api";

/** Statistik publik asli dari backend. `null` selama memuat atau bila gagal. */
export function usePublicStats(): PublicStatsResponse | null {
  const [stats, setStats] = useState<PublicStatsResponse | null>(null);
  useEffect(() => {
    let alive = true;
    publicApi
      .stats()
      .then((s) => {
        if (alive) setStats(s);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return stats;
}

export function percent(part: number, total: number): string {
  if (total <= 0) return "–";
  return `${Math.round((part * 100) / total)}%`;
}
