"use client";

import { Printer } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { formatRp, type PosOrderRecord } from "@/features/pos/transaksi-data";

interface TransaksiReceiptPanelProps {
  order: PosOrderRecord;
  onPrimaryAction: () => void;
  onOpenDrawer: () => void;
  onRequestVoid: () => void;
}

export function TransaksiReceiptPanel({
  order,
  onPrimaryAction,
  onOpenDrawer,
  onRequestVoid,
}: TransaksiReceiptPanelProps) {
  const isVoided = order.status === "void";

  return (
    <aside className="flex w-full shrink-0 flex-col gap-4 overflow-visible lg:w-[380px] lg:overflow-y-auto">
      <div className="border-specular-neutral flex shrink-0 flex-col gap-3 rounded-[16px] bg-card p-6 text-card-foreground">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            E-RECEIPT RESMI
          </span>
          {order.status === "lunas" ? (
            <span className="inline-flex h-6 items-center rounded-full bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
              Lunas
            </span>
          ) : order.status === "void" ? (
            <span className="inline-flex h-6 items-center rounded-full bg-rose-100 px-2.5 text-xs font-semibold text-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
              Void
            </span>
          ) : (
            <span className="inline-flex h-6 items-center rounded-full bg-blue-50 px-2.5 text-xs font-semibold text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
              Open Bill
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Order {order.orderCode}
          </h2>
          <p className="text-xs font-normal text-muted-foreground">
            {order.tableShort} · {order.guestName} · {order.timeWib}
          </p>
        </div>

        <Separator />

        <div className="flex flex-col gap-2.5 text-xs">
          {order.items.map((item, idx) => (
            <div key={`${item.label}-${idx}`} className="flex items-center justify-between gap-2">
              <span className="truncate text-muted-foreground">{item.label}</span>
              <span className="shrink-0 font-medium text-foreground tabular-nums">
                {formatRp(item.amountRp)}
              </span>
            </div>
          ))}
        </div>

        <Separator />

        <div className="flex flex-col gap-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Subtotal ({order.itemCount} item)</span>
            <span className="font-medium text-foreground tabular-nums">
              {formatRp(order.subtotalRp)}
            </span>
          </div>

          {order.discountRp > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                Diskon Member ({order.discountPercent}%)
              </span>
              <span className="font-medium text-blue-600 tabular-nums dark:text-blue-400">
                -{formatRp(order.discountRp)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Service 5% + PB1 10%</span>
            <span className="font-medium text-foreground tabular-nums">
              {formatRp(order.serviceAndTaxRp)}
            </span>
          </div>
        </div>

        <Separator />

        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-foreground">
            {order.status === "open-bill"
              ? "Total Tagihan"
              : order.status === "void"
                ? "Total Void"
                : `Total Lunas (${order.paymentShort})`}
          </span>
          <span className="text-[22px] font-bold tracking-tight text-foreground tabular-nums">
            {formatRp(order.totalRp)}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onPrimaryAction}
        className="border-specular-primary flex h-12 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-primary text-base font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-[0.99]"
      >
        <Printer className="size-4" />
        <span>{order.status === "open-bill" ? "Bayar Tagihan Sekarang" : "Cetak Ulang Struk"}</span>
      </button>

      <div className="grid shrink-0 grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onOpenDrawer}
          className="border-specular-neutral flex h-11 cursor-pointer items-center justify-center rounded-[10px] bg-card text-sm font-semibold text-foreground transition hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-[0.98]"
        >
          Detail Drawer
        </button>

        <button
          type="button"
          onClick={onRequestVoid}
          disabled={isVoided}
          className="border-specular-neutral flex h-11 cursor-pointer items-center justify-center rounded-[10px] bg-card text-sm font-semibold text-rose-800 transition hover:bg-rose-50/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 motion-safe:active:scale-[0.98] dark:text-rose-300 dark:hover:bg-rose-950/40"
        >
          {isVoided ? "Sudah Void" : "Ajukan Void"}
        </button>
      </div>
    </aside>
  );
}
