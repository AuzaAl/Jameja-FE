"use client";

import type { CSSProperties } from "react";
import { X } from "lucide-react";
import { WAITER_PRIMARY_BTN_STYLE } from "./waiter-mobile-shell";

const SHEET_EMERALD_BORDER: CSSProperties = {
  background:
    "linear-gradient(#ECFDF5, #ECFDF5) padding-box, linear-gradient(to bottom, #10B981 0%, rgba(16,185,129,0.10) 100%) border-box",
  border: "1px solid transparent",
};

export interface WaiterOrderSentSheetProps {
  isOpen: boolean;
  orderNumber?: string;
  tableCode?: string;
  itemCount?: number;
  onClose: () => void;
  onBackToTables: () => void;
}

export function WaiterOrderSentSheet({
  isOpen,
  orderNumber = "#JM-8493",
  tableCode = "T-04",
  itemCount = 3,
  onClose,
  onBackToTables,
}: WaiterOrderSentSheetProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="border-specular-neutral flex min-h-[360px] w-full max-w-[390px] flex-col justify-between gap-4 rounded-t-[24px] bg-white px-5 pt-3 pb-5 shadow-2xl">
        <div className="flex flex-col gap-3.5">
          <div className="flex justify-center">
            <span className="h-[4px] w-[40px] rounded-full bg-[#E4E4E7]" />
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-semibold text-[#09090B]">Order Terkirim</h2>
            <button
              type="button"
              onClick={onClose}
              className="flex size-[36px] cursor-pointer items-center justify-center rounded-[10px] bg-[#F4F4F5] text-[#09090B] transition hover:bg-[#E4E4E7]"
              title="Tutup"
            >
              <X className="size-4" />
            </button>
          </div>

          <div
            style={SHEET_EMERALD_BORDER}
            className="flex flex-col items-center justify-center gap-2 rounded-[16px] px-4 py-5 text-center"
          >
            <span className="text-[16px] font-semibold text-[#065F46]">
              Order {orderNumber} Masuk KDS &amp; BDS!
            </span>
            <span className="text-[12px] font-normal text-[#065F46]">
              Meja {tableCode} · {itemCount} item dikirim ke Kitchen &amp; Bar Station.
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToTables}
          style={WAITER_PRIMARY_BTN_STYLE}
          className="flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99]"
        >
          Kembali ke Denah Meja
        </button>
      </div>
    </div>
  );
}
