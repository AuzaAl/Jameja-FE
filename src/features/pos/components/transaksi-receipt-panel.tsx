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
  return (
    <aside className="flex w-full shrink-0 flex-col gap-4 overflow-y-auto lg:w-[380px]">
      <div className="border-specular-neutral flex shrink-0 flex-col gap-3 rounded-[16px] bg-white p-6">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-semibold tracking-wide text-[#71717A] uppercase">
            E-RECEIPT RESMI
          </span>
          {order.status === "lunas" ? (
            <span className="inline-flex h-[23px] items-center rounded-full bg-[#ECFDF5] px-2.5 text-[12px] font-semibold text-[#065F46]">
              Lunas
            </span>
          ) : order.status === "void" ? (
            <span className="inline-flex h-[23px] items-center rounded-full bg-[#FFE4E6] px-2.5 text-[12px] font-semibold text-[#9F1239]">
              Void
            </span>
          ) : (
            <span className="inline-flex h-[23px] items-center rounded-full bg-[#EFF6FF] px-2.5 text-[12px] font-semibold text-[#2563EB]">
              Open Bill
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <h2 className="text-[18px] font-semibold tracking-tight text-[#09090B]">
            Order {order.orderCode}
          </h2>
          <p className="text-[12px] font-normal text-[#71717A]">
            {order.tableShort} · {order.guestName} · {order.timeWib}
          </p>
        </div>

        <Separator />

        <div className="flex flex-col gap-2.5 text-[12px]">
          {order.items.map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-2">
              <span className="truncate text-[#64748B]">{item.label}</span>
              <span className="shrink-0 font-medium text-[#09090B] tabular-nums">
                {formatRp(item.amountRp)}
              </span>
            </div>
          ))}
        </div>

        <Separator />

        <div className="flex flex-col gap-2.5 text-[12px]">
          <div className="flex items-center justify-between">
            <span className="text-[#64748B]">Subtotal ({order.itemCount} item)</span>
            <span className="font-medium text-[#09090B] tabular-nums">
              {formatRp(order.subtotalRp)}
            </span>
          </div>

          {order.discountRp > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Diskon Member ({order.discountPercent}%)</span>
              <span className="font-medium text-[#2563EB] tabular-nums">
                -{formatRp(order.discountRp)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-[#64748B]">Service 5% + PB1 10%</span>
            <span className="font-medium text-[#09090B] tabular-nums">
              {formatRp(order.serviceAndTaxRp)}
            </span>
          </div>
        </div>

        <Separator />

        <div className="flex items-center justify-between">
          <span className="text-[13px] font-semibold text-[#09090B]">
            {order.status === "open-bill"
              ? "Total Tagihan"
              : order.status === "void"
                ? "Total Void"
                : `Total Lunas (${order.paymentShort})`}
          </span>
          <span className="text-[20px] font-semibold text-[#09090B] tabular-nums">
            {formatRp(order.totalRp)}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onPrimaryAction}
        className="border-specular-primary flex h-12 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[12px] text-[15px] font-semibold text-white shadow-sm transition hover:opacity-95 active:scale-[0.99]"
        style={{
          background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
        }}
      >
        <Printer className="size-4 text-white" />
        <span>{order.status === "open-bill" ? "Bayar Tagihan Sekarang" : "Cetak Ulang Struk"}</span>
      </button>

      <div className="grid shrink-0 grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onOpenDrawer}
          className="border-specular-neutral flex h-[44px] cursor-pointer items-center justify-center rounded-[10px] bg-white text-[13px] font-semibold text-[#09090B] transition hover:bg-zinc-50 active:scale-[0.98]"
        >
          Detail Drawer
        </button>

        <button
          type="button"
          onClick={onRequestVoid}
          className="border-specular-neutral flex h-[44px] cursor-pointer items-center justify-center rounded-[10px] bg-white text-[13px] font-semibold text-[#9F1239] transition hover:bg-rose-50/70 active:scale-[0.98]"
        >
          Ajukan Void
        </button>
      </div>
    </aside>
  );
}
