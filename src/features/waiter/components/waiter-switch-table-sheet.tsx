"use client";

import { useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import { cn } from "cn";
import type { WaiterActiveTableOption } from "../types";
import { WAITER_BLUE_BORDER, WAITER_PRIMARY_BTN_STYLE } from "./waiter-mobile-shell";

const SHEET_SURFACE_BORDER: CSSProperties = {
  background:
    "linear-gradient(#F8F8FA, #F8F8FA) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
  border: "1px solid transparent",
};

export interface WaiterSwitchTableSheetProps {
  isOpen: boolean;
  options: WaiterActiveTableOption[];
  selectedCode: string;
  onClose: () => void;
  onConfirmSelect: (option: WaiterActiveTableOption) => void;
}

export function WaiterSwitchTableSheet({
  isOpen,
  options,
  selectedCode,
  onClose,
  onConfirmSelect,
}: WaiterSwitchTableSheetProps) {
  const [pickedCode, setPickedCode] = useState<string>(selectedCode);

  if (!isOpen) return null;

  const pickedOption = options.find((o) => o.code === pickedCode) || options[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="border-specular-neutral flex min-h-[440px] w-full max-w-[390px] flex-col justify-between gap-4 rounded-t-[24px] bg-white px-5 pt-3 pb-5 shadow-2xl">
        <div className="flex flex-col gap-3.5">
          <div className="flex justify-center">
            <span className="h-[4px] w-[40px] rounded-full bg-[#E4E4E7]" />
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-semibold text-[#09090B]">Pilih Meja Aktif</h2>
            <button
              type="button"
              onClick={onClose}
              className="flex size-[36px] cursor-pointer items-center justify-center rounded-[10px] bg-[#F4F4F5] text-[#09090B] transition hover:bg-[#E4E4E7]"
              title="Tutup"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {options.map((opt) => {
              const isSelected = opt.code === pickedCode;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setPickedCode(opt.code)}
                  style={isSelected ? WAITER_BLUE_BORDER : SHEET_SURFACE_BORDER}
                  className="flex h-[48px] w-full cursor-pointer items-center justify-between rounded-[12px] px-3.5 text-left transition"
                >
                  <span
                    className={cn(
                      "text-[14px]",
                      isSelected ? "font-semibold text-[#2563EB]" : "font-medium text-[#09090B]",
                    )}
                  >
                    Meja {opt.code} · {opt.guests} Tamu
                  </span>
                  <span
                    className={cn(
                      "text-[12px] font-medium",
                      isSelected ? "text-[#2563EB]" : "text-[#71717A]",
                    )}
                  >
                    {opt.meta}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => pickedOption && onConfirmSelect(pickedOption)}
          style={WAITER_PRIMARY_BTN_STYLE}
          className="flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99]"
        >
          Pilih Meja Ini
        </button>
      </div>
    </div>
  );
}
