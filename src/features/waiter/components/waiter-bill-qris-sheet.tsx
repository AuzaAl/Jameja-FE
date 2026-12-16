"use client";

import type { CSSProperties } from "react";
import { X } from "lucide-react";

import type { OrderDto } from "@/features/pos/api";
import { WAITER_PRIMARY_BTN_STYLE } from "./waiter-mobile-shell";

const SHEET_SURFACE_BORDER: CSSProperties = {
  background:
    "linear-gradient(#F8F8FA, #F8F8FA) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
  border: "1px solid transparent",
};

export interface WaiterBillQrisSheetProps {
  isOpen: boolean;
  tableCode?: string;
  order?: OrderDto | null;
  onClose: () => void;
  onSendToCashier: (tableCode: string) => void;
}

function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export function WaiterBillQrisSheet({
  isOpen,
  tableCode = "-",
  order = null,
  onClose,
  onSendToCashier,
}: WaiterBillQrisSheetProps) {
  if (!isOpen) return null;

  const activeItems = (order?.items ?? []).filter((it) => !it.voided_at);
  const itemCount = activeItems.reduce((sum, it) => sum + Number(it.quantity ?? 1), 0);
  const subtotal = Number(order?.subtotal ?? 0);
  const discount = Number(order?.discount_amount ?? 0);
  const servicePercent = Number(order?.service_charge_percent ?? 0);
  const serviceAmount = Number(order?.service_charge_amount ?? 0);
  const taxPercent = Number(order?.tax_percent ?? 0);
  const taxAmount = Number(order?.tax_amount ?? 0);
  const totalAmount = Number(
    order?.remaining_amount && order.remaining_amount > 0
      ? order.remaining_amount
      : (order?.total_amount ?? 0),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="border-specular-neutral flex w-full max-w-[390px] flex-col justify-between gap-4 rounded-t-[24px] bg-white px-5 pt-3 pb-5 shadow-2xl">
        <div className="flex flex-col gap-3.5">
          <div className="flex justify-center">
            <span className="h-[4px] w-[40px] rounded-full bg-[#E4E4E7]" />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[18px] font-semibold text-[#09090B]">Tagihan Meja {tableCode}</h2>
              {order?.code && (
                <p className="font-mono text-[11.5px] text-[#71717A]">{order.code}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex size-[36px] cursor-pointer items-center justify-center rounded-[10px] bg-[#F4F4F5] text-[#09090B] transition hover:bg-[#E4E4E7]"
              title="Tutup"
            >
              <X className="size-4" />
            </button>
          </div>

          <div style={SHEET_SURFACE_BORDER} className="flex flex-col gap-2 rounded-[14px] p-4">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[#64748B]">Subtotal ({itemCount} item)</span>
              <span className="font-mono font-medium text-[#09090B] tabular-nums">
                {formatRp(subtotal)}
              </span>
            </div>
            {discount > 0 && (
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#64748B]">Diskon</span>
                <span className="font-mono font-medium text-[#059669] tabular-nums">
                  -{formatRp(discount)}
                </span>
              </div>
            )}
            {serviceAmount > 0 && (
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#64748B]">Service Charge ({servicePercent}%)</span>
                <span className="font-mono font-medium text-[#09090B] tabular-nums">
                  {formatRp(serviceAmount)}
                </span>
              </div>
            )}
            {taxAmount > 0 && (
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#64748B]">PB1 Restoran ({taxPercent}%)</span>
                <span className="font-mono font-medium text-[#09090B] tabular-nums">
                  {formatRp(taxAmount)}
                </span>
              </div>
            )}
            <div className="my-1 h-px w-full bg-[#E4E4E7]" />
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-semibold text-[#09090B]">Total Tagihan</span>
              <span className="font-mono text-[18px] font-semibold text-[#09090B] tabular-nums">
                {formatRp(totalAmount)}
              </span>
            </div>
          </div>

          <p className="text-[12px] leading-relaxed text-[#71717A]">
            Konfirmasi di bawah akan menandai Meja {tableCode} masuk tahap pembayaran di kasir.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSendToCashier(tableCode)}
          style={WAITER_PRIMARY_BTN_STYLE}
          className="flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold whitespace-nowrap text-white shadow-xs transition hover:opacity-95 active:scale-[0.99]"
        >
          Kirim Tagihan ke Kasir
        </button>
      </div>
    </div>
  );
}
