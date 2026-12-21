"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";

export type OperationalAlertAudience = "all" | "cashier" | "waiter" | "supervisor";

export interface OperationalAlertDto {
  id: string;
  rule:
    | "table.paid_overdue"
    | "table.idle_no_order"
    | "table.payment_overdue"
    | "order.ready_overdue"
    | "order.prep_overdue"
    | "service_request.overdue"
    | "payment.qris_expired"
    | string;
  severity: "critical" | "warning" | "info" | string;
  audience: string[];
  entity_type: string;
  entity_id: number;
  table_id: number | null;
  table_code: string | null;
  order_id: number | null;
  order_code: string | null;
  title: string;
  message: string;
  elapsed_minutes: number;
  threshold_minutes: number;
  occurred_at: string;
}

export async function fetchOperationalAlerts(
  audience?: OperationalAlertAudience,
): Promise<OperationalAlertDto[]> {
  return apiGet<OperationalAlertDto[]>("/operational-alerts", {
    params: audience ? { audience } : undefined,
  });
}

export function useOperationalAlerts(options?: {
  audience?: OperationalAlertAudience;
  enabled?: boolean;
}) {
  return useQuery({
    queryKey: queryKeys.alerts.list(options?.audience),
    queryFn: () => fetchOperationalAlerts(options?.audience),
    enabled: options?.enabled ?? true,
    refetchInterval: 30_000,
    staleTime: 15_000,
  });
}

/**
 * Ticks every 30s so relative elapsed durations stay live without forcing API refetches.
 */
export function useNowTicker(intervalMs = 30_000): number {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return nowMs;
}

export function computeElapsedMinutes(iso?: string | null, nowMs?: number): number {
  if (!iso) return 0;
  const target = new Date(iso).getTime();
  if (Number.isNaN(target)) return 0;
  const ref = nowMs ?? Date.now();
  return Math.max(0, Math.floor((ref - target) / 60_000));
}

export function formatElapsedLabel(iso?: string | null, nowMs?: number): string {
  if (!iso) return "Aktif";
  const mins = computeElapsedMinutes(iso, nowMs);
  if (mins <= 0) return "Baru saja";
  if (mins < 60) return `${mins} mnt`;
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hours} jam ${rem} mnt` : `${hours} jam`;
}

export function playSoftAlertChime(): boolean {
  if (typeof window === "undefined") return false;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return false;
  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const tones = [
      { freq: 659.25, start: now, duration: 0.1 },
      { freq: 880, start: now + 0.1, duration: 0.16 },
    ];
    for (const tone of tones) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(tone.freq, tone.start);
      gain.gain.setValueAtTime(0.001, tone.start);
      gain.gain.exponentialRampToValueAtTime(0.1, tone.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, tone.start + tone.duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(tone.start);
      osc.stop(tone.start + tone.duration + 0.02);
    }
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 350);
    return true;
  } catch {
    return false;
  }
}
