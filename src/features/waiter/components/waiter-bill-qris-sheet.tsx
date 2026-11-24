"use client";

import type { CSSProperties } from "react";
import { X } from "lucide-react";
import { WAITER_BLUE_BORDER, WAITER_PRIMARY_BTN_STYLE } from "./waiter-mobile-shell";

const SHEET_SURFACE_BORDER: CSSProperties = {
  background:
    "linear-gradient(#F8F8FA, #F8F8FA) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
  border: "1px solid transparent",
};

export interface WaiterBillQrisSheetProps {
  isOpen: boolean;
  tableCode?: string;
  onClose: () => void;
  onSendToCashier: (tableCode: string) => void;
}

export function WaiterBillQrisSheet({
  isOpen,
  tableCode = "T-08",
  onClose,
  onSendToCashier,
}: WaiterBillQrisSheetProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="border-specular-neutral flex min-h-[500px] w-full max-w-[390px] flex-col justify-between gap-4 rounded-t-[24px] bg-white px-5 pt-3 pb-5 shadow-2xl">
        <div className="flex flex-col gap-3.5">
          <div className="flex justify-center">
            <span className="h-[4px] w-[40px] rounded-full bg-[#E4E4E7]" />
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-semibold text-[#09090B]">Tagihan Meja {tableCode}</h2>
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
              <span className="text-[#64748B]">Subtotal (4 item)</span>
              <span className="font-medium text-[#09090B] tabular-nums">Rp 357.143</span>
            </div>
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[#64748B]">Service Charge (5%)</span>
              <span className="font-medium text-[#09090B] tabular-nums">Rp 17.857</span>
            </div>
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[#64748B]">PB1 Restoran (10%)</span>
              <span className="font-medium text-[#09090B] tabular-nums">Rp 37.500</span>
            </div>
            <div className="my-1 h-px w-full bg-[#E4E4E7]" />
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-semibold text-[#09090B]">Total Tagihan</span>
              <span className="text-[18px] font-semibold text-[#2563EB] tabular-nums">
                Rp 412.500
              </span>
            </div>
          </div>

          <div
            style={WAITER_BLUE_BORDER}
            className="flex items-center justify-between gap-3 rounded-[14px] p-4"
          >
            <div className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-[#2563EB]">
                QRIS Dinamis Siap Scan
              </span>
              <span className="text-[12px] leading-snug font-normal text-[#1E40AF]">
                Tunjukkan ke tamu Meja {tableCode} atau panggil kasir.
              </span>
            </div>
            <div
              style={{
                background:
                  "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #2563EB 0%, rgba(37,99,235,0.10) 100%) border-box",
                border: "1px solid transparent",
              }}
              className="flex size-[52px] shrink-0 items-center justify-center rounded-[10px] text-[12px] font-semibold text-[#2563EB]"
            >
              QRIS
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSendToCashier(tableCode)}
          style={WAITER_PRIMARY_BTN_STYLE}
          className="flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99]"
        >
          Kirim ke Kasir / Selesai
        </button>
      </div>
    </div>
  );
}
