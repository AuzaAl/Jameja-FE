"use client";

import { X, Plus } from "lucide-react";

export interface QuickViewOrderItem {
  label: string;
  priceRp: number;
}

export interface PosQuickViewOrderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  orderCode?: string;
  tableLabel?: string;
  tableShort?: string;
  cashierTimeLabel?: string;
  cookingPulseLabel?: string;
  cookingItems?: QuickViewOrderItem[];
  servedItems?: QuickViewOrderItem[];
  totalRp?: number;
  onEditInOrderBuilder?: () => void;
  onPayNow?: () => void;
  onPrintBill?: () => void;
  onVoidOrder?: () => void;
}

const DEFAULT_COOKING_ITEMS: QuickViewOrderItem[] = [
  { label: "1× Chicken Kadai (Pedas sedang)", priceRp: 145000 },
  { label: "2× Garlic Naan (Panggang kering)", priceRp: 70000 },
  { label: "1× Paneer Tikka (Tanpa ketumbar)", priceRp: 120000 },
];

const DEFAULT_SERVED_ITEMS: QuickViewOrderItem[] = [
  { label: "2× Mango Lassi", priceRp: 90000 },
  { label: "1× Vegetable Pakoras", priceRp: 65000 },
  { label: "2× Basmati Rice + 2× Gulab Jamun", priceRp: 150000 },
];

function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export function PosQuickViewOrderDrawer({
  isOpen,
  onClose,
  orderCode = "#JM-8492",
  tableLabel = "Meja T-04 · Dine In",
  tableShort = "Meja T-04",
  cashierTimeLabel = "Ana R. · 12:04",
  cookingPulseLabel = "3 dimasak · Est. ~8 mnt",
  cookingItems = DEFAULT_COOKING_ITEMS,
  servedItems = DEFAULT_SERVED_ITEMS,
  totalRp = 665280,
  onEditInOrderBuilder,
  onPayNow,
  onPrintBill,
  onVoidOrder,
}: PosQuickViewOrderDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex animate-in justify-end bg-black/50 backdrop-blur-[4px] duration-150 select-none fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="flex h-full w-full max-w-[480px] animate-in flex-col justify-between bg-white p-6 shadow-[0_24px_60px_rgba(9,9,11,0.25)] duration-200 slide-in-from-right"
        style={{
          borderLeft: "1px solid transparent",
          backgroundImage:
            "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
          backgroundOrigin: "border-box",
          backgroundClip: "padding-box, border-box",
        }}
      >
        {/* Drawer Top Content */}
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-0.5">
          {/* Drawer Header (430x36) */}
          <div className="flex h-9 shrink-0 items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-[18px] font-semibold tracking-tight text-[#09090B]">
                Order {orderCode}
              </h2>
              <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[12px] font-semibold text-[#2563EB]">
                {tableLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup drawer order"
              className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[#F4F4F5] text-[#09090B] transition hover:bg-zinc-200 active:scale-95"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Kitchen Pulse Strip (430x37) */}
          <div
            className="flex h-[37px] shrink-0 items-center justify-between rounded-[10px] bg-[#F8F8FA] px-3.5"
            style={{
              border: "1px solid transparent",
              backgroundImage:
                "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-[#2563EB]" />
              <span className="text-[12px] font-medium text-[#09090B]">{cookingPulseLabel}</span>
            </div>
            <span className="text-[12px] font-normal text-[#71717A]">{cashierTimeLabel}</span>
          </div>

          {/* Card 1 · Sedang Dimasak */}
          <div
            className="flex shrink-0 flex-col gap-2 rounded-[12px] bg-[#F8F8FA] p-4"
            style={{
              border: "1px solid transparent",
              backgroundImage:
                "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#2563EB]">
                Sedang Dimasak ({cookingItems.length})
              </span>
              <span className="text-[12px] font-medium text-[#71717A]">KDS Dapur</span>
            </div>

            {cookingItems.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-2 text-[12px]">
                <span className="truncate text-[#64748B]">{item.label}</span>
                <span className="shrink-0 font-medium text-[#09090B] tabular-nums">
                  {formatRp(item.priceRp)}
                </span>
              </div>
            ))}
          </div>

          {/* Card 2 · Sudah Disajikan */}
          <div
            className="flex shrink-0 flex-col gap-2 rounded-[12px] bg-[#F8F8FA] p-4"
            style={{
              border: "1px solid transparent",
              backgroundImage:
                "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#065F46]">Sudah Disajikan (4)</span>
              <span className="text-[12px] font-medium text-[#71717A]">{tableShort}</span>
            </div>

            {servedItems.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-2 text-[12px]">
                <span className="truncate text-[#64748B]">{item.label}</span>
                <span className="shrink-0 font-medium text-[#09090B] tabular-nums">
                  {formatRp(item.priceRp)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Drawer Footer (430x153) */}
        <div className="flex shrink-0 flex-col gap-3 pt-4">
          <div className="h-[1px] w-full bg-[#E4E4E7]" />

          {/* Total Row */}
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#64748B]">
              Total (incl. Service 5% + PB1 10%)
            </span>
            <span className="text-[20px] font-semibold text-[#09090B] tabular-nums">
              {formatRp(totalRp)}
            </span>
          </div>

          {/* Primary CTA · Edit / Tambah Menu di Order Builder (430x48) */}
          <button
            type="button"
            onClick={() => {
              onEditInOrderBuilder?.();
              onClose();
            }}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] text-[14px] font-semibold text-white shadow-sm transition hover:opacity-95 active:scale-[0.99]"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            <Plus className="size-4 text-white" />
            <span>Edit / Tambah Menu di Order Builder</span>
          </button>

          {/* Drawer Secondary Actions (3 buttons, 44px height) */}
          <div className="grid grid-cols-3 gap-2">
            {/* Bayar */}
            <button
              type="button"
              onClick={() => {
                onPayNow?.();
              }}
              className="flex h-[44px] cursor-pointer items-center justify-center rounded-[10px] bg-[#EFF6FF] text-[13px] font-semibold text-[#2563EB] transition hover:bg-blue-100/70 active:scale-[0.98]"
              style={{
                border: "1px solid transparent",
                backgroundImage:
                  "linear-gradient(#EFF6FF, #EFF6FF), linear-gradient(to bottom, #2563EB 0%, rgba(37, 99, 235, 0.1) 100%)",
                backgroundOrigin: "border-box",
                backgroundClip: "padding-box, border-box",
              }}
            >
              Bayar
            </button>

            {/* Cetak Bill */}
            <button
              type="button"
              onClick={() => {
                onPrintBill?.();
              }}
              className="flex h-[44px] cursor-pointer items-center justify-center rounded-[10px] bg-white text-[13px] font-semibold text-[#09090B] transition hover:bg-zinc-50 active:scale-[0.98]"
              style={{
                border: "1px solid transparent",
                backgroundImage:
                  "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                backgroundOrigin: "border-box",
                backgroundClip: "padding-box, border-box",
              }}
            >
              Cetak Bill
            </button>

            {/* Void (PIN) */}
            <button
              type="button"
              onClick={() => {
                onVoidOrder?.();
              }}
              className="flex h-[44px] cursor-pointer items-center justify-center rounded-[10px] bg-white text-[13px] font-semibold text-[#9F1239] transition hover:bg-rose-50/70 active:scale-[0.98]"
              style={{
                border: "1px solid transparent",
                backgroundImage:
                  "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                backgroundOrigin: "border-box",
                backgroundClip: "padding-box, border-box",
              }}
            >
              Void (PIN)
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
