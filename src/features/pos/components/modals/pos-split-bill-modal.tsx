"use client";

import { useState } from "react";
import { X, Check } from "lucide-react";

export type SplitMethodMode = "by-item" | "equally";

export interface SplitSeatItem {
  label: string;
  amount: number;
}

export interface PosSplitBillModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderCode?: string;
  tableName?: string;
  guestCount?: number;
  totalBillRp?: number;
  items?: Array<{ id: string; name: string; price: number; qty: number }>;
  onConfirmSplit: (payload: {
    method: SplitMethodMode;
    paySeatNumber: 1 | 2;
    payAmountRp: number;
    payCode: string;
    holdCode: string;
  }) => void;
}

const DEFAULT_SEAT_1_ITEMS: SplitSeatItem[] = [
  { label: "1× Butter Chicken", amount: 145000 },
  { label: "1× Garlic Naan (1 dari 2)", amount: 35000 },
  { label: "1× Vegetable Pakoras", amount: 65000 },
];

const DEFAULT_SEAT_2_ITEMS: SplitSeatItem[] = [
  { label: "1× Garlic Naan (1 dari 2)", amount: 35000 },
  { label: "1× Gulab Jamun", amount: 40000 },
  { label: "2× Mango Lassi + Rice", amount: 160000 },
];

function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export function PosSplitBillModal({
  isOpen,
  onClose,
  orderCode = "#A-118",
  tableName = "Table T-04",
  guestCount = 2,
  totalBillRp = 554400,
  items,
  onConfirmSplit,
}: PosSplitBillModalProps) {
  const [splitMethod, setSplitMethod] = useState<SplitMethodMode>("equally");
  const [selectedSeat, setSelectedSeat] = useState<1 | 2>(1);

  if (!isOpen) return null;

  const hasLiveItems = Array.isArray(items) && items.length > 0;
  const midpoint = hasLiveItems ? Math.ceil(items.length / 2) : 0;
  const seat1Items: SplitSeatItem[] = hasLiveItems
    ? items.slice(0, midpoint).map((it) => ({
        label: `${it.qty}× ${it.name}`,
        amount: it.price * it.qty,
      }))
    : DEFAULT_SEAT_1_ITEMS;
  const seat2Items: SplitSeatItem[] = hasLiveItems
    ? items.slice(midpoint).map((it) => ({
        label: `${it.qty}× ${it.name}`,
        amount: it.price * it.qty,
      }))
    : DEFAULT_SEAT_2_ITEMS;

  const seat1ByItemTotal = hasLiveItems
    ? seat1Items.reduce((sum, item) => sum + item.amount, 0)
    : 282975;
  const seat2ByItemTotal = hasLiveItems
    ? seat2Items.reduce((sum, item) => sum + item.amount, 0)
    : 271425;

  const equalShare = Math.round(totalBillRp / Math.max(2, guestCount));
  const seat1Total = splitMethod === "by-item" ? seat1ByItemTotal : equalShare;
  const seat2Total =
    splitMethod === "by-item" ? seat2ByItemTotal : Math.max(0, totalBillRp - equalShare);

  const seat1Code = `${orderCode}-1`;
  const seat2Code = `${orderCode}-2`;

  const activePayCode = selectedSeat === 1 ? seat1Code : seat2Code;
  const activeHoldCode = selectedSeat === 1 ? seat2Code : seat1Code;
  const activePayAmount = selectedSeat === 1 ? seat1Total : seat2Total;

  return (
    <div
      className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/50 p-4 backdrop-blur-[4px] duration-150 select-none fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="flex w-full max-w-[820px] animate-in flex-col gap-5 rounded-[20px] bg-white p-6 shadow-[0_24px_60px_rgba(9,9,11,0.22)] duration-150 zoom-in-95"
        style={{
          border: "1px solid transparent",
          backgroundImage:
            "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
          backgroundOrigin: "border-box",
          backgroundClip: "padding-box, border-box",
        }}
      >
        {/* Modal Header (770x36) */}
        <div className="flex min-h-[36px] items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-[18px] font-semibold tracking-tight text-[#09090B]">
              Pecah Tagihan ({orderCode})
            </h2>
            <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[12px] font-semibold text-[#2563EB]">
              {tableName} · {guestCount} Tamu · Total {formatRp(totalBillRp)}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[#F4F4F5] text-[#09090B] transition hover:bg-zinc-200 active:scale-95"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Split Method Bar (770x44) */}
        <div className="grid h-[44px] grid-cols-2 gap-1 rounded-[12px] bg-[#F4F4F5] p-1">
          <button
            type="button"
            onClick={() => setSplitMethod("by-item")}
            className={`flex h-9 cursor-pointer items-center justify-center rounded-[10px] px-3 text-[13px] transition ${
              splitMethod === "by-item"
                ? "bg-[#EFF6FF] font-semibold text-[#2563EB]"
                : "font-medium text-[#64748B] hover:text-[#09090B]"
            }`}
            style={
              splitMethod === "by-item"
                ? {
                    border: "1px solid transparent",
                    backgroundImage:
                      "linear-gradient(#EFF6FF, #EFF6FF), linear-gradient(to bottom, #2563EB 0%, rgba(37, 99, 235, 0.1) 100%)",
                    backgroundOrigin: "border-box",
                    backgroundClip: "padding-box, border-box",
                  }
                : undefined
            }
          >
            <span className="truncate">Split by Item (Seat 1 &amp; Seat 2)</span>
          </button>

          <button
            type="button"
            onClick={() => setSplitMethod("equally")}
            className={`flex h-9 cursor-pointer items-center justify-center rounded-[10px] px-3 text-[13px] transition ${
              splitMethod === "equally"
                ? "bg-[#EFF6FF] font-semibold text-[#2563EB]"
                : "font-medium text-[#64748B] hover:text-[#09090B]"
            }`}
            style={
              splitMethod === "equally"
                ? {
                    border: "1px solid transparent",
                    backgroundImage:
                      "linear-gradient(#EFF6FF, #EFF6FF), linear-gradient(to bottom, #2563EB 0%, rgba(37, 99, 235, 0.1) 100%)",
                    backgroundOrigin: "border-box",
                    backgroundClip: "padding-box, border-box",
                  }
                : undefined
            }
          >
            <span className="truncate">
              Split Equally (Bagi Rata {formatRp(equalShare)} / tamu)
            </span>
          </button>
        </div>

        {/* Seats Board (770x151) */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Seat 1 Card */}
          <button
            type="button"
            onClick={() => setSelectedSeat(1)}
            className={`flex cursor-pointer flex-col gap-2.5 rounded-[14px] p-4 text-left transition ${
              selectedSeat === 1 ? "bg-[#EFF6FF]" : "bg-[#F8F8FA] hover:bg-zinc-100/80"
            }`}
            style={{
              border: "1px solid transparent",
              backgroundImage:
                selectedSeat === 1
                  ? "linear-gradient(#EFF6FF, #EFF6FF), linear-gradient(to bottom, #2563EB 0%, rgba(37, 99, 235, 0.1) 100%)"
                  : "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <div className="flex w-full items-center justify-between">
              <span
                className={`text-[14px] font-semibold ${
                  selectedSeat === 1 ? "text-[#2563EB]" : "text-[#09090B]"
                }`}
              >
                Seat 1 · {seat1Code}
              </span>
              <span
                className={`text-[12px] ${
                  selectedSeat === 1 ? "font-semibold text-[#2563EB]" : "font-medium text-[#71717A]"
                }`}
              >
                {selectedSeat === 1 ? "Bayar Sekarang" : "Simpan Open Bill"}
              </span>
            </div>

            {splitMethod === "by-item" ? (
              seat1Items.map((item) => (
                <div
                  key={item.label}
                  className="flex w-full items-center justify-between text-[12px]"
                >
                  <span className="text-[#64748B]">{item.label}</span>
                  <span className="font-semibold text-[#09090B] tabular-nums">
                    {formatRp(item.amount)}
                  </span>
                </div>
              ))
            ) : (
              <div className="flex w-full flex-col gap-2.5 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Porsi Tagihan (1 dari 2 tamu)</span>
                  <span className="font-semibold text-[#09090B] tabular-nums">50%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Subtotal Tagihan Bersih</span>
                  <span className="font-semibold text-[#09090B] tabular-nums">
                    {formatRp(seat1Total)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Pembulatan Otomatis</span>
                  <span className="font-semibold text-[#09090B] tabular-nums">Rp 0</span>
                </div>
              </div>
            )}

            <div className="flex w-full items-center justify-between text-[12px]">
              <span className="text-[#64748B]">Total Porsi</span>
              <span className="font-semibold text-[#09090B] tabular-nums">
                {formatRp(seat1Total)}
              </span>
            </div>
          </button>

          {/* Seat 2 Card */}
          <button
            type="button"
            onClick={() => setSelectedSeat(2)}
            className={`flex cursor-pointer flex-col gap-2.5 rounded-[14px] p-4 text-left transition ${
              selectedSeat === 2 ? "bg-[#EFF6FF]" : "bg-[#F8F8FA] hover:bg-zinc-100/80"
            }`}
            style={{
              border: "1px solid transparent",
              backgroundImage:
                selectedSeat === 2
                  ? "linear-gradient(#EFF6FF, #EFF6FF), linear-gradient(to bottom, #2563EB 0%, rgba(37, 99, 235, 0.1) 100%)"
                  : "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <div className="flex w-full items-center justify-between">
              <span
                className={`text-[14px] font-semibold ${
                  selectedSeat === 2 ? "text-[#2563EB]" : "text-[#09090B]"
                }`}
              >
                Seat 2 · {seat2Code}
              </span>
              <span
                className={`text-[12px] ${
                  selectedSeat === 2 ? "font-semibold text-[#2563EB]" : "font-medium text-[#71717A]"
                }`}
              >
                {selectedSeat === 2 ? "Bayar Sekarang" : "Simpan Open Bill"}
              </span>
            </div>

            {splitMethod === "by-item" ? (
              seat2Items.map((item) => (
                <div
                  key={item.label}
                  className="flex w-full items-center justify-between text-[12px]"
                >
                  <span className="text-[#64748B]">{item.label}</span>
                  <span className="font-semibold text-[#09090B] tabular-nums">
                    {formatRp(item.amount)}
                  </span>
                </div>
              ))
            ) : (
              <div className="flex w-full flex-col gap-2.5 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Porsi Tagihan (2 dari 2 tamu)</span>
                  <span className="font-semibold text-[#09090B] tabular-nums">50%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Subtotal Tagihan Bersih</span>
                  <span className="font-semibold text-[#09090B] tabular-nums">
                    {formatRp(seat2Total)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Pembulatan Otomatis</span>
                  <span className="font-semibold text-[#09090B] tabular-nums">Rp 0</span>
                </div>
              </div>
            )}

            <div className="flex w-full items-center justify-between text-[12px]">
              <span className="text-[#64748B]">Total Porsi</span>
              <span className="font-semibold text-[#09090B] tabular-nums">
                {formatRp(seat2Total)}
              </span>
            </div>
          </button>
        </div>

        {/* Modal Footer (770x48) */}
        <div className="flex h-12 items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex h-12 w-[120px] shrink-0 cursor-pointer items-center justify-center rounded-[12px] bg-white text-[14px] font-semibold text-[#09090B] transition hover:bg-zinc-50 active:scale-[0.98]"
            style={{
              border: "1px solid transparent",
              backgroundImage:
                "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            Batal
          </button>

          <button
            type="button"
            onClick={() => {
              onConfirmSplit({
                method: splitMethod,
                paySeatNumber: selectedSeat,
                payAmountRp: activePayAmount,
                payCode: activePayCode,
                holdCode: activeHoldCode,
              });
              onClose();
            }}
            className="flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-4 text-[14px] font-semibold text-white shadow-sm transition hover:opacity-95 active:scale-[0.99]"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            <Check className="size-4 shrink-0 text-white" />
            <span className="truncate">
              Bayar {activePayCode} ({formatRp(activePayAmount)}) &amp; Simpan {activeHoldCode}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
