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

function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export function PosQuickViewOrderDrawer({
  isOpen,
  onClose,
  orderCode = "-",
  tableLabel = "Dine In",
  tableShort = "Meja",
  cashierTimeLabel = "-",
  cookingPulseLabel,
  cookingItems = [],
  servedItems = [],
  totalRp = 0,
  onEditInOrderBuilder,
  onPayNow,
  onPrintBill,
  onVoidOrder,
}: PosQuickViewOrderDrawerProps) {
  if (!isOpen) return null;

  const totalItems = cookingItems.length + servedItems.length;
  const resolvedPulseLabel =
    cookingPulseLabel ??
    (cookingItems.length > 0
      ? `${cookingItems.length} item diproses di dapur`
      : totalItems > 0
        ? `${servedItems.length} item tercatat`
        : "Belum ada item pesanan");

  return (
    <div
      className="fixed inset-0 z-50 flex animate-in justify-end bg-black/50 backdrop-blur-[4px] duration-150 select-none fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-[480px] animate-in flex-col justify-between border-l border-[#E4E4E7] bg-white p-6 shadow-[0_24px_60px_rgba(9,9,11,0.25)] duration-200 slide-in-from-right">
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-0.5">
          <div className="flex min-h-9 shrink-0 items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-[18px] font-semibold tracking-tight text-[#09090B]">
                Order {orderCode}
              </h2>
              <p className="mt-0.5 truncate text-[12px] font-medium text-[#71717A]">{tableLabel}</p>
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

          <div className="border-specular-neutral flex min-h-[38px] shrink-0 items-center justify-between gap-2 rounded-[10px] bg-[#F8F8FA] px-3.5 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`size-2 shrink-0 rounded-full ${
                  cookingItems.length > 0 ? "bg-[#F59E0B]" : "bg-[#059669]"
                }`}
              />
              <span className="truncate text-[12px] font-medium text-[#09090B]">
                {resolvedPulseLabel}
              </span>
            </div>
            <span className="shrink-0 text-[12px] font-normal text-[#71717A]">
              {cashierTimeLabel}
            </span>
          </div>

          {cookingItems.length > 0 && (
            <div className="border-specular-neutral flex shrink-0 flex-col gap-2 rounded-[12px] bg-[#F8F8FA] p-4">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#09090B]">
                  Sedang Diproses ({cookingItems.length})
                </span>
                <span className="text-[12px] font-medium text-[#71717A]">KDS / BDS</span>
              </div>

              {cookingItems.map((item, idx) => (
                <div
                  key={`${item.label}-${idx}`}
                  className="flex items-center justify-between gap-2 text-[12.5px]"
                >
                  <span className="truncate text-[#52525B]">{item.label}</span>
                  <span className="shrink-0 font-mono font-medium text-[#09090B] tabular-nums">
                    {formatRp(item.priceRp)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {servedItems.length > 0 && (
            <div className="border-specular-neutral flex shrink-0 flex-col gap-2 rounded-[12px] bg-[#F8F8FA] p-4">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#09090B]">
                  Item Pesanan ({servedItems.length})
                </span>
                <span className="text-[12px] font-medium text-[#71717A]">{tableShort}</span>
              </div>

              {servedItems.map((item, idx) => (
                <div
                  key={`${item.label}-${idx}`}
                  className="flex items-center justify-between gap-2 text-[12.5px]"
                >
                  <span className="truncate text-[#52525B]">{item.label}</span>
                  <span className="shrink-0 font-mono font-medium text-[#09090B] tabular-nums">
                    {formatRp(item.priceRp)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {totalItems === 0 && (
            <div className="border-specular-neutral rounded-[12px] bg-[#F8F8FA] p-5 text-center text-[13px] text-[#71717A]">
              Belum ada item menu pada order ini.
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-3 pt-4">
          <div className="h-[1px] w-full bg-[#E4E4E7]" />

          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#64748B]">Total Tagihan</span>
            <span className="font-mono text-[20px] font-semibold text-[#09090B] tabular-nums">
              {formatRp(totalRp)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              onEditInOrderBuilder?.();
              onClose();
            }}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] text-[14px] font-semibold whitespace-nowrap text-white shadow-sm transition hover:opacity-95 active:scale-[0.99]"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            <Plus className="size-4 text-white" />
            <span>Edit / Tambah Menu di Order Builder</span>
          </button>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onPayNow?.()}
              className="border-specular-neutral flex h-[44px] cursor-pointer items-center justify-center rounded-[10px] bg-white text-[13px] font-semibold whitespace-nowrap text-[#09090B] transition hover:bg-zinc-50 active:scale-[0.98]"
            >
              Bayar
            </button>

            <button
              type="button"
              onClick={() => onPrintBill?.()}
              className="border-specular-neutral flex h-[44px] cursor-pointer items-center justify-center rounded-[10px] bg-white text-[13px] font-semibold whitespace-nowrap text-[#09090B] transition hover:bg-zinc-50 active:scale-[0.98]"
            >
              Cetak Bill
            </button>

            <button
              type="button"
              onClick={() => onVoidOrder?.()}
              className="border-specular-neutral flex h-[44px] cursor-pointer items-center justify-center rounded-[10px] bg-white text-[13px] font-semibold whitespace-nowrap text-[#DC2626] transition hover:bg-rose-50/70 active:scale-[0.98]"
            >
              Void (PIN)
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
