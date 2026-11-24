"use client";

import { useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import { cn } from "cn";
import { WAITER_BLUE_BORDER, WAITER_PRIMARY_BTN_STYLE } from "./waiter-mobile-shell";

const SHEET_SURFACE_BORDER: CSSProperties = {
  background:
    "linear-gradient(#F8F8FA, #F8F8FA) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
  border: "1px solid transparent",
};

const SHEET_WHITE_BORDER: CSSProperties = {
  background:
    "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
  border: "1px solid transparent",
};

const TABLE_TYPES = ["Dine In Standar", "VIP / Khusus"] as const;

export interface WaiterOpenTableSheetProps {
  isOpen: boolean;
  tableCode?: string;
  onClose: () => void;
  onConfirmOpen: (payload: { tableCode: string; pax: number; tableType: string }) => void;
}

export function WaiterOpenTableSheet({
  isOpen,
  tableCode = "T-02",
  onClose,
  onConfirmOpen,
}: WaiterOpenTableSheetProps) {
  const [pax, setPax] = useState<number>(4);
  const [tableType, setTableType] = useState<(typeof TABLE_TYPES)[number]>("Dine In Standar");

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="border-specular-neutral flex min-h-[400px] w-full max-w-[390px] flex-col justify-between gap-4 rounded-t-[24px] bg-white px-5 pt-3 pb-5 shadow-2xl">
        <div className="flex flex-col gap-3.5">
          <div className="flex justify-center">
            <span className="h-[4px] w-[40px] rounded-full bg-[#E4E4E7]" />
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-semibold text-[#09090B]">Buka Meja {tableCode}</h2>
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
            style={SHEET_SURFACE_BORDER}
            className="flex h-[70px] items-center justify-between rounded-[12px] px-4"
          >
            <span className="text-[14px] font-medium text-[#09090B]">Jumlah Tamu (Pax)</span>
            <div
              style={SHEET_WHITE_BORDER}
              className="inline-flex h-[40px] items-center gap-3 rounded-[10px] px-3"
            >
              <button
                type="button"
                onClick={() => setPax((p) => Math.max(1, p - 1))}
                className="cursor-pointer text-[16px] font-semibold text-[#09090B]"
              >
                -
              </button>
              <span className="min-w-[14px] text-center text-[14px] font-semibold text-[#09090B] tabular-nums">
                {pax}
              </span>
              <button
                type="button"
                onClick={() => setPax((p) => Math.min(12, p + 1))}
                className="cursor-pointer text-[16px] font-semibold text-[#2563EB]"
              >
                +
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {TABLE_TYPES.map((opt) => {
              const isSelected = tableType === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setTableType(opt)}
                  style={isSelected ? WAITER_BLUE_BORDER : SHEET_SURFACE_BORDER}
                  className={cn(
                    "flex h-[44px] cursor-pointer items-center justify-center rounded-[12px] text-[12px] transition",
                    isSelected ? "font-semibold text-[#2563EB]" : "font-medium text-[#64748B]",
                  )}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onConfirmOpen({ tableCode, pax, tableType })}
          style={WAITER_PRIMARY_BTN_STYLE}
          className="flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99]"
        >
          Buka Meja {tableCode} &amp; Mulai Order
        </button>
      </div>
    </div>
  );
}
