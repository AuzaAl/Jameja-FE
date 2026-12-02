"use client";

import { useState } from "react";
import { X, Check, Delete } from "lucide-react";

import { toApiError } from "@/lib/api-client";

export type DiscountPresetId = "member-10" | "voucher-25k" | "staff-50" | "custom";
export type DiscountUnit = "percent" | "rp";

export interface PosDiscountPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderCode?: string;
  subtotalRp?: number;
  onApplyDiscount: (payload: {
    presetId: DiscountPresetId;
    unit: DiscountUnit;
    value: number;
    discountPercentEquivalent: number;
    discountAmountRp: number;
    reason: string;
    pinVerified: boolean;
    pin?: string;
  }) => void | Promise<void>;
}

function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export function PosDiscountPinModal({
  isOpen,
  onClose,
  orderCode = "#A-118",
  subtotalRp = 480000,
  onApplyDiscount,
}: PosDiscountPinModalProps) {
  const [presetId, setPresetId] = useState<DiscountPresetId>("staff-50");
  const [unit, setUnit] = useState<DiscountUnit>("percent");
  const [rawValue, setRawValue] = useState<string>("50");
  const [reason, setReason] = useState<string>("Alasan: Staff Meal Shift Pagi");
  const [pin, setPin] = useState<string>("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isOpen) return null;

  const numericValue = Math.max(0, Number(rawValue.replace(/[^\d]/g, "")) || 0);
  const clampedPercent = unit === "percent" ? Math.min(100, numericValue) : 0;

  const discountAmountRp =
    unit === "percent"
      ? Math.round((subtotalRp * clampedPercent) / 100)
      : Math.min(subtotalRp, numericValue);

  const effectivePercent = subtotalRp > 0 ? Math.round((discountAmountRp / subtotalRp) * 100) : 0;

  const afterDiscount = Math.max(0, subtotalRp - discountAmountRp);
  // Service 5% + PB1 10% compounded = 5% + 10% * 1.05 = 15.5% -> 240.000 * 0.155 = 37.200 (exact Figcraft math!)
  const serviceCharge = Math.round(afterDiscount * 0.05);
  const pb1Tax = Math.round((afterDiscount + serviceCharge) * 0.1);
  const serviceAndTax = serviceCharge + pb1Tax;
  const newTotal = afterDiscount + serviceAndTax;

  const requiresPin = effectivePercent > 15;

  const handleSelectPreset = (id: DiscountPresetId) => {
    setPresetId(id);
    setPinError(null);
    if (id === "member-10") {
      setUnit("percent");
      setRawValue("10");
      setReason("Alasan: Diskon Member Aktif 10%");
    } else if (id === "voucher-25k") {
      setUnit("rp");
      setRawValue("25000");
      setReason("Alasan: Voucher Promo Rp 25.000");
    } else if (id === "staff-50") {
      setUnit("percent");
      setRawValue("50");
      setReason("Alasan: Staff Meal Shift Pagi");
    }
  };

  const handlePinKey = (key: string) => {
    setPinError(null);
    if (key === "C") {
      setPin("");
      return;
    }
    if (key === "BACK") {
      setPin((prev) => prev.slice(0, -1));
      return;
    }
    if (pin.length < 8) {
      setPin((prev) => prev + key);
    }
  };

  const handleConfirm = async () => {
    if (requiresPin && (pin.length < 4 || pin.length > 8)) {
      setPinError("Masukkan 4–8 digit PIN Supervisor/Admin.");
      return;
    }
    setPinError(null);
    setIsSubmitting(true);
    try {
      await onApplyDiscount({
        presetId,
        unit,
        value: unit === "percent" ? clampedPercent : discountAmountRp,
        discountPercentEquivalent: effectivePercent,
        discountAmountRp,
        reason,
        pinVerified: !requiresPin || (pin.length >= 4 && pin.length <= 8),
        pin: requiresPin ? pin : undefined,
      });
      setPin("");
      onClose();
    } catch (err) {
      setPinError(toApiError(err).message || "PIN otorisasi tidak valid.");
      setPin("");
    } finally {
      setIsSubmitting(false);
    }
  };

  const presets: Array<{ id: DiscountPresetId; label: string }> = [
    { id: "member-10", label: "Member 10%" },
    { id: "voucher-25k", label: "Voucher Rp 25rb" },
    { id: "staff-50", label: "Staff Meal 50%" },
  ];

  const pinRows = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    ["C", "0", "BACK"],
  ];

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
              Diskon &amp; Promo ({orderCode})
            </h2>
            <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[12px] font-semibold text-[#2563EB]">
              Subtotal {formatRp(subtotalRp)}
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

        {/* Discount Body (770x314) */}
        <div className="flex flex-col gap-5 md:flex-row">
          {/* Left: Discount Controls (450px) */}
          <div className="flex flex-1 flex-col gap-3">
            <span className="text-[12px] font-medium text-[#64748B]">Preset Promo Aktif</span>

            {/* Preset Row (3 columns) */}
            <div className="grid grid-cols-3 gap-2">
              {presets.map((p) => {
                const isActive = presetId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPreset(p.id)}
                    className={`flex h-10 cursor-pointer items-center justify-center rounded-[10px] px-2 text-[12px] transition ${
                      isActive
                        ? "bg-[#EFF6FF] font-semibold text-[#2563EB]"
                        : "bg-[#F8F8FA] font-medium text-[#09090B] hover:bg-zinc-100"
                    }`}
                    style={{
                      border: "1px solid transparent",
                      backgroundImage: isActive
                        ? "linear-gradient(#EFF6FF, #EFF6FF), linear-gradient(to bottom, #2563EB 0%, rgba(37, 99, 235, 0.1) 100%)"
                        : "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                      backgroundOrigin: "border-box",
                      backgroundClip: "padding-box, border-box",
                    }}
                  >
                    <span className="truncate">{p.label}</span>
                  </button>
                );
              })}
            </div>

            <span className="text-[12px] font-medium text-[#64748B]">
              Custom Diskon &amp; Alasan
            </span>

            {/* Custom Input Row */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setPresetId("custom");
                  setUnit((prev) => (prev === "percent" ? "rp" : "percent"));
                }}
                className="flex h-10 w-[84px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[#F4F4F5] text-[13px] font-semibold text-[#09090B] transition hover:bg-zinc-200"
                title="Ubah satuan diskon (% atau Rp)"
              >
                <span className={unit === "percent" ? "text-[#09090B]" : "text-[#94A3B8]"}>%</span>
                <span className="mx-1.5 text-[#CBD5E1]">|</span>
                <span className={unit === "rp" ? "text-[#09090B]" : "text-[#94A3B8]"}>Rp</span>
              </button>

              <div
                className="flex h-10 flex-1 items-center rounded-[10px] bg-[#F8F8FA] px-3"
                style={{
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }}
              >
                {unit === "rp" && (
                  <span className="mr-1.5 text-[14px] font-semibold text-[#64748B]">Rp</span>
                )}
                <input
                  type="text"
                  value={unit === "percent" ? `${rawValue}%` : rawValue}
                  onChange={(e) => {
                    setPresetId("custom");
                    setRawValue(e.target.value.replace(/[^\d]/g, ""));
                  }}
                  className="w-full bg-transparent text-[14px] font-semibold text-[#09090B] tabular-nums outline-none"
                />
              </div>
            </div>

            {/* Reason Input */}
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Alasan pemberian diskon..."
              className="h-10 w-full rounded-[10px] bg-[#F8F8FA] px-3 text-[13px] font-normal text-[#18181B] transition outline-none placeholder:text-[#94A3B8] focus:ring-2 focus:ring-[#2563EB]/20"
              style={{
                border: "1px solid transparent",
                backgroundImage:
                  "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                backgroundOrigin: "border-box",
                backgroundClip: "padding-box, border-box",
              }}
            />

            {/* Price Impact Box */}
            <div
              className="flex flex-col gap-1.5 rounded-[12px] bg-[#F8F8FA] px-3.5 py-3"
              style={{
                border: "1px solid transparent",
                backgroundImage:
                  "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                backgroundOrigin: "border-box",
                backgroundClip: "padding-box, border-box",
              }}
            >
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#64748B]">Subtotal Awal</span>
                <span className="font-semibold text-[#09090B] tabular-nums">
                  {formatRp(subtotalRp)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#64748B]">
                  Diskon ({unit === "percent" ? `${clampedPercent}%` : "Nominal"})
                </span>
                <span className="font-semibold text-[#9F1239] tabular-nums">
                  -{formatRp(discountAmountRp)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#64748B]">Service 5% + PB1 10%</span>
                <span className="font-semibold text-[#09090B] tabular-nums">
                  {formatRp(serviceAndTax)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#64748B]">Total Tagihan Baru</span>
                <span className="font-semibold text-[#09090B] tabular-nums">
                  {formatRp(newTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Supervisor PIN Guard (300px) */}
          <div
            className={`flex w-full flex-col items-center gap-2.5 self-start rounded-[14px] p-4 transition md:w-[300px] md:shrink-0 ${
              requiresPin ? "bg-[#EFF6FF]" : "bg-[#F8F8FA] opacity-75"
            }`}
            style={{
              border: "1px solid transparent",
              backgroundImage: requiresPin
                ? "linear-gradient(#EFF6FF, #EFF6FF), linear-gradient(to bottom, #2563EB 0%, rgba(37, 99, 235, 0.1) 100%)"
                : "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <span
              className={`text-[13px] font-semibold ${
                requiresPin ? "text-[#2563EB]" : "text-[#64748B]"
              }`}
            >
              Otorisasi PIN Manager (&gt; 15%)
            </span>

            {/* PIN Dots */}
            <div className="flex items-center gap-2 py-0.5">
              {Array.from({ length: Math.max(6, pin.length) }).map((_, idx) => {
                const filled = idx < pin.length;
                return (
                  <span
                    key={idx}
                    className={`size-3 rounded-full transition-all ${
                      filled
                        ? "bg-[#2563EB]"
                        : "border-specular-status bg-white [--specular-color:#2563EB]"
                    }`}
                  />
                );
              })}
            </div>

            {pinError && <span className="text-[11px] font-medium text-[#9F1239]">{pinError}</span>}

            {/* 3x4 PIN Numpad */}
            <div className="flex w-full flex-col gap-1.5">
              {pinRows.map((row, rIdx) => (
                <div key={rIdx} className="grid grid-cols-3 gap-1.5">
                  {row.map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handlePinKey(key)}
                      className="flex h-10 cursor-pointer items-center justify-center rounded-[8px] bg-white text-[14px] font-semibold text-[#09090B] transition hover:bg-zinc-50 active:scale-95"
                      style={{
                        border: "1px solid transparent",
                        backgroundImage:
                          "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                        backgroundOrigin: "border-box",
                        backgroundClip: "padding-box, border-box",
                      }}
                    >
                      {key === "BACK" ? <Delete className="size-4 text-[#09090B]" /> : key}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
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
            disabled={isSubmitting}
            onClick={() => void handleConfirm()}
            className="flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] text-[14px] font-semibold text-white shadow-sm transition hover:opacity-95 active:scale-[0.99] disabled:opacity-50"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            <Check className="size-4 text-white" />
            <span>
              {isSubmitting
                ? "Memverifikasi..."
                : requiresPin
                  ? "Verifikasi PIN & Terapkan Diskon"
                  : "Terapkan Diskon"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
