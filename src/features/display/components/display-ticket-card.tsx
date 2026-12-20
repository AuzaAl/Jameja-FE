"use client";

import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DisplayOrderItem {
  name: string;
  qty: number;
  modifier?: string;
}

export interface DisplayTicketCardProps {
  orderNumber: string;
  source: string;
  status: "new" | "preparing" | "ready" | "served";
  elapsedSeconds: number;
  isLate?: boolean;
  items: DisplayOrderItem[];
  actionLabel: string;
  actionDisabled?: boolean;
  onAction: () => void;
}

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

const STATUS_STYLES = {
  new: {
    headerBg:
      "bg-gradient-to-br from-blue-100 via-blue-200 to-blue-100 dark:from-blue-950/90 dark:via-blue-900/80 dark:to-blue-950/90",
    headerText: "text-blue-950 dark:text-blue-100",
    chip: "bg-white text-blue-950 dark:bg-blue-950 dark:text-blue-100",
  },
  preparing: {
    headerBg:
      "bg-gradient-to-br from-amber-100 via-amber-200 to-amber-100 dark:from-amber-950/90 dark:via-amber-900/80 dark:to-amber-950/90",
    headerText: "text-amber-950 dark:text-amber-100",
    chip: "bg-white text-amber-950 dark:bg-amber-950 dark:text-amber-100",
  },
  ready: {
    headerBg:
      "bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-50 dark:from-emerald-950/90 dark:via-emerald-900/80 dark:to-emerald-950/90",
    headerText: "text-emerald-950 dark:text-emerald-100",
    chip: "bg-white text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100",
  },
  served: {
    headerBg: "bg-muted",
    headerText: "text-foreground",
    chip: "bg-card text-foreground",
  },
} as const;

/**
 * Distance-readable ticket card shared by KDS and BDS boards.
 * Calibrated for 1–3m viewing distance with fluid `--fs-kds-*` tokens,
 * high-contrast modifiers, scrollable item body, and `.border-urgent-solid` SLA alerts.
 */
export function DisplayTicketCard({
  orderNumber,
  source,
  status,
  elapsedSeconds,
  isLate = false,
  items,
  actionLabel,
  actionDisabled = false,
  onAction,
}: DisplayTicketCardProps) {
  const timerStr = formatTimer(elapsedSeconds);
  const styles = STATUS_STYLES[status];

  return (
    <article
      className={cn(
        "flex h-full min-h-[520px] w-[350px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-card to-muted/70 p-2.5 shadow-sm transition duration-150 sm:w-[380px] dark:from-zinc-900 dark:to-zinc-950",
        isLate ? "border-urgent-solid" : "border-specular-neutral",
      )}
    >
      {/* 1. Ticket Header */}
      <div
        className={cn(
          "flex min-h-[72px] shrink-0 items-center justify-between gap-2 rounded-xl px-4 py-3",
          styles.headerBg,
        )}
      >
        <div className="flex min-w-0 flex-col leading-tight">
          <span
            className={cn(
              "truncate text-[length:var(--fs-kds-order)] font-bold tracking-[-0.02em] tabular-nums",
              styles.headerText,
            )}
          >
            {orderNumber}
          </span>
          <span
            className={cn(
              "mt-0.5 truncate text-[length:var(--fs-kds-meta)] font-semibold",
              styles.headerText,
            )}
          >
            {source}
          </span>
        </div>

        {/* Timer Chip */}
        <div
          className={cn(
            "flex shrink-0 items-center rounded-full px-3 py-1 text-[length:var(--fs-kds-timer)] font-bold tracking-wide tabular-nums shadow-2xs",
            isLate && status === "preparing"
              ? "bg-red-600 text-white dark:bg-red-500"
              : styles.chip,
          )}
        >
          {isLate && status === "preparing" ? `${timerStr} LATE` : timerStr}
        </div>
      </div>

      {/* 2. Ticket Body (Scrollable item list for long orders) */}
      <div className="my-2.5 flex flex-1 flex-col gap-3 overflow-y-auto rounded-xl bg-card p-4 text-card-foreground">
        {items.map((item, idx) => (
          <div key={`${item.name}-${idx}`} className="flex flex-col leading-snug">
            <div className="flex items-baseline gap-2.5">
              <span className="inline-flex shrink-0 items-center justify-center rounded-md bg-muted px-2 py-0.5 text-[length:var(--fs-kds-item)] font-bold text-foreground tabular-nums">
                {item.qty}×
              </span>
              <span className="text-[length:var(--fs-kds-item)] font-semibold text-foreground">
                {item.name}
              </span>
            </div>
            {item.modifier && (
              <span className="mt-1 pl-10 text-[length:var(--fs-kds-modifier)] font-medium text-amber-900 dark:text-amber-300">
                · {item.modifier}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* 3. Action Button */}
      <button
        type="button"
        disabled={actionDisabled}
        onClick={actionDisabled ? undefined : onAction}
        style={
          actionDisabled
            ? undefined
            : {
                background: "linear-gradient(135deg, #525252 1%, #0A0A0A 58%)",
              }
        }
        className={cn(
          "flex h-[60px] w-full shrink-0 items-center justify-center gap-1.5 rounded-xl text-[length:var(--fs-kds-cta)] font-semibold transition select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          actionDisabled
            ? "cursor-not-allowed bg-muted text-muted-foreground"
            : "border-specular-primary cursor-pointer text-white shadow-[0_2px_6px_rgba(10,10,10,0.18)] hover:brightness-110 motion-safe:active:scale-[0.99]",
        )}
      >
        <span>{actionLabel}</span>
        {!actionDisabled && <ChevronRight className="size-5" aria-hidden="true" />}
      </button>
    </article>
  );
}
