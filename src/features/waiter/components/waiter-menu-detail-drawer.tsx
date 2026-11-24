"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { cn } from "cn";
import type { WaiterMenuItem } from "../types";
import { WAITER_BLUE_BORDER, WAITER_PRIMARY_BTN_STYLE } from "./waiter-mobile-shell";

const SHEET_SURFACE_BORDER: CSSProperties = {
  background:
    "linear-gradient(#F8F8FA, #F8F8FA) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
  border: "1px solid transparent",
};

const SPICE_LEVELS = ["Tidak Pedas", "Pedas Sedang", "Extra Pedas"] as const;

function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export interface WaiterMenuDetailDrawerProps {
  isOpen: boolean;
  item: WaiterMenuItem | null;
  tableCode?: string;
  onClose: () => void;
  onAddToTable: (payload: { item: WaiterMenuItem; spice: string; note: string }) => void;
}

export function WaiterMenuDetailDrawer({
  isOpen,
  item,
  tableCode = "T-04",
  onClose,
  onAddToTable,
}: WaiterMenuDetailDrawerProps) {
  const [spice, setSpice] = useState<string>("Pedas Sedang");
  const [note, setNote] = useState<string>("");

  if (!isOpen || !item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="border-specular-neutral flex w-full max-w-[390px] flex-col justify-between gap-4 rounded-t-[24px] bg-white px-5 pt-3 pb-5 shadow-2xl">
        <div className="flex flex-col gap-3">
          <div className="flex justify-center">
            <span className="h-[4px] w-[40px] rounded-full bg-[#E4E4E7]" />
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-[#09090B]">Detail Menu</h2>
            <button
              type="button"
              onClick={onClose}
              className="flex size-[36px] cursor-pointer items-center justify-center rounded-[10px] bg-[#F4F4F5] text-[#09090B] transition hover:bg-[#E4E4E7]"
              title="Tutup"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="relative h-[140px] w-full overflow-hidden rounded-[14px] bg-[#F4F4F5]">
            <Image
              src={item.heroImageUrl || item.imageUrl}
              alt={item.detailName}
              fill
              className="object-cover"
              sizes="350px"
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-[18px] leading-snug font-semibold text-[#09090B]">
                {item.detailName}
              </h3>
              <span className="shrink-0 text-[16px] font-semibold text-[#2563EB] tabular-nums">
                {formatRp(item.priceRp)}
              </span>
            </div>
            <p className="text-[12px] leading-snug font-normal text-[#64748B]">
              {item.station} · {item.allergenNote}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-[#09090B]">
              Pilih Level Pedas (Wajib)
            </span>
            <div className="grid grid-cols-3 gap-2">
              {SPICE_LEVELS.map((lvl) => {
                const isSelected = spice === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSpice(lvl)}
                    style={isSelected ? WAITER_BLUE_BORDER : SHEET_SURFACE_BORDER}
                    className={cn(
                      "flex h-[40px] cursor-pointer items-center justify-center rounded-[10px] text-[12px] transition",
                      isSelected ? "font-semibold text-[#2563EB]" : "font-medium text-[#64748B]",
                    )}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Catatan: Pisahkan saus kacang jika alergi..."
            style={SHEET_SURFACE_BORDER}
            className="h-[40px] w-full rounded-[10px] px-3 text-[12px] text-[#09090B] placeholder:text-[#71717A] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => onAddToTable({ item, spice, note })}
          style={WAITER_PRIMARY_BTN_STYLE}
          className="mt-6 flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99]"
        >
          Tambah ke Meja {tableCode} · {formatRp(item.priceRp)}
        </button>
      </div>
    </div>
  );
}
