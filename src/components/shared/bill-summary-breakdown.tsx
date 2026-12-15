"use client";

import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export interface BillExtraRow {
  label: string;
  value: string;
  tone?: "default" | "discount" | "muted";
}

export interface BillSummaryBreakdownProps {
  subtotal: number;
  subtotalLabel?: string;
  serviceCharge?: number;
  serviceChargePercent?: number;
  tax?: number;
  taxPercent?: number;
  discount?: number;
  discountLabel?: string;
  extraRows?: BillExtraRow[];
  totalDue: number;
  totalLabel?: string;
  taxIncludedHint?: string;
  formatMoney?: (amount: number) => string;
  className?: string;
}

function defaultFormatMoney(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export function BillSummaryBreakdown({
  subtotal,
  subtotalLabel = "Subtotal",
  serviceCharge,
  serviceChargePercent = 3,
  tax,
  taxPercent = 5,
  discount = 0,
  discountLabel = "Discount",
  extraRows = [],
  totalDue,
  totalLabel = "Total due",
  taxIncludedHint = "incl. tax",
  formatMoney = defaultFormatMoney,
  className,
}: BillSummaryBreakdownProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex flex-col gap-1.5 text-[length:var(--fs-pos-bill)]">
        <div className="flex items-center justify-between text-[#64748B] dark:text-zinc-400">
          <span>{subtotalLabel}</span>
          <span className="font-medium text-[#09090B] tabular-nums dark:text-zinc-100">
            {formatMoney(subtotal)}
          </span>
        </div>

        {discount > 0 && (
          <div className="flex items-center justify-between font-semibold text-emerald-600 dark:text-emerald-400">
            <span>{discountLabel}</span>
            <span className="tabular-nums">-{formatMoney(discount)}</span>
          </div>
        )}

        {typeof serviceCharge === "number" && (
          <div className="flex items-center justify-between text-[#64748B] dark:text-zinc-400">
            <span>Service charge ({serviceChargePercent}%)</span>
            <span className="font-medium text-[#09090B] tabular-nums dark:text-zinc-100">
              {formatMoney(serviceCharge)}
            </span>
          </div>
        )}

        {extraRows.map((row) => (
          <div
            key={row.label}
            className={cn(
              "flex items-center justify-between",
              row.tone === "discount"
                ? "font-semibold text-emerald-600 dark:text-emerald-400"
                : "text-[#64748B] dark:text-zinc-400",
            )}
          >
            <span>{row.label}</span>
            <span
              className={cn(
                "font-medium tabular-nums",
                row.tone === "discount"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : row.tone === "muted"
                    ? "text-[#64748B] dark:text-zinc-400"
                    : "text-[#09090B] dark:text-zinc-100",
              )}
            >
              {row.value}
            </span>
          </div>
        ))}

        {typeof tax === "number" && (
          <div className="flex items-center justify-between text-[#64748B] dark:text-zinc-400">
            <span>Tax ({taxPercent}%)</span>
            <span className="font-medium text-[#09090B] tabular-nums dark:text-zinc-100">
              {formatMoney(tax)}
            </span>
          </div>
        )}
      </div>

      <Separator className="my-2.5" />

      <div className="flex items-baseline justify-between">
        <div className="flex flex-col">
          <span className="text-[length:var(--fs-pos-xs)] font-normal text-[#71717A] dark:text-zinc-400">
            {totalLabel}
          </span>
          <span className="text-[length:var(--fs-pos-display)] leading-tight font-semibold tracking-[-0.03em] text-[#09090B] tabular-nums dark:text-zinc-100">
            {formatMoney(totalDue)}
          </span>
        </div>
        {taxIncludedHint && (
          <span className="text-[length:var(--fs-pos-2xs)] font-normal text-[#71717A] dark:text-zinc-400">
            {taxIncludedHint}
          </span>
        )}
      </div>
    </div>
  );
}
