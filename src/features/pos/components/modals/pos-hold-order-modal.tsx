"use client";

import { useState } from "react";
import { X, Check } from "lucide-react";

export type HoldKitchenMode = "send-kds" | "draft-only";

export interface PosHoldOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderCode?: string;
  tableName?: string;
  guestCount?: number;
  onConfirmHold: (payload: { label: string; mode: HoldKitchenMode }) => void;
}

export function PosHoldOrderModal({
  isOpen,
  onClose,
  orderCode = "#A-118",
  tableName = "Table T-04",
  guestCount = 2,
  onConfirmHold,
}: PosHoldOrderModalProps) {
  const [label, setLabel] = useState(`${tableName} — Tamu Tambah Menu`);
  const [mode, setMode] = useState<HoldKitchenMode>("send-kds");

  if (!isOpen) return null;

  const shortTable = tableName.replace(/^Table\s+/i, "");

  return (
    <div
      className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/50 p-4 backdrop-blur-[4px] duration-150 select-none fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="flex w-full max-w-[540px] animate-in flex-col gap-5 rounded-[20px] bg-white p-6 shadow-[0_24px_60px_rgba(9,9,11,0.22)] duration-150 zoom-in-95"
        style={{
          border: "1px solid transparent",
          backgroundImage:
            "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
          backgroundOrigin: "border-box",
          backgroundClip: "padding-box, border-box",
        }}
      >
        {/* Modal Header (490x36) */}
        <div className="flex h-9 items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-[18px] font-semibold tracking-tight text-[#09090B]">
              Tahan Pesanan ({orderCode})
            </h2>
            <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[12px] font-semibold text-[#2563EB]">
              {tableName} · {guestCount} Tamu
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

        {/* Hold Note Group */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="pos-hold-label" className="text-[12px] font-medium text-[#64748B]">
            Label / Nama Meja atau Tamu
          </label>
          <input
            id="pos-hold-label"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder={`${tableName} — Tamu Tambah Menu`}
            className="h-[44px] w-full rounded-[10px] bg-[#F8F8FA] px-3.5 text-[14px] font-medium text-[#09090B] transition outline-none placeholder:text-[#94A3B8] focus:ring-2 focus:ring-[#2563EB]/25"
            style={{
              border: "1px solid transparent",
              backgroundImage:
                "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          />
        </div>

        {/* Hold Mode Options */}
        <div className="flex flex-col gap-2.5">
          <span className="text-[12px] font-medium text-[#64748B]">Pilih Status Dapur (KDS)</span>

          {/* Option 1 · Hold & Kirim ke Dapur (Open Bill) */}
          <button
            type="button"
            onClick={() => setMode("send-kds")}
            className={`flex w-full cursor-pointer flex-col gap-1 rounded-[12px] px-4 py-3.5 text-left transition ${
              mode === "send-kds" ? "bg-[#EFF6FF]" : "bg-[#F8F8FA] hover:bg-zinc-100/80"
            }`}
            style={{
              border: "1px solid transparent",
              backgroundImage:
                mode === "send-kds"
                  ? "linear-gradient(#EFF6FF, #EFF6FF), linear-gradient(to bottom, #2563EB 0%, rgba(37, 99, 235, 0.1) 100%)"
                  : "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span
                className={`text-[14px] font-semibold ${
                  mode === "send-kds" ? "text-[#2563EB]" : "text-[#09090B]"
                }`}
              >
                Hold &amp; Kirim ke Dapur (Open Bill)
              </span>
              <span
                className={`text-[11px] font-semibold ${
                  mode === "send-kds" ? "text-[#2563EB]" : "text-[#64748B]"
                }`}
              >
                Rekomendasi Dine-In
              </span>
            </div>
            <p
              className={`text-[12px] leading-relaxed ${
                mode === "send-kds" ? "text-[#1E40AF]" : "text-[#71717A]"
              }`}
            >
              Pesanan langsung dicetak ke KDS dapur untuk dimasak; tagihan ditahan di meja{" "}
              {shortTable}.
            </p>
          </button>

          {/* Option 2 · Hold Only (Draft Kasir) */}
          <button
            type="button"
            onClick={() => setMode("draft-only")}
            className={`flex w-full cursor-pointer flex-col gap-1 rounded-[12px] px-4 py-3.5 text-left transition ${
              mode === "draft-only" ? "bg-[#EFF6FF]" : "bg-[#F8F8FA] hover:bg-zinc-100/80"
            }`}
            style={{
              border: "1px solid transparent",
              backgroundImage:
                mode === "draft-only"
                  ? "linear-gradient(#EFF6FF, #EFF6FF), linear-gradient(to bottom, #2563EB 0%, rgba(37, 99, 235, 0.1) 100%)"
                  : "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <span
              className={`text-[14px] font-semibold ${
                mode === "draft-only" ? "text-[#2563EB]" : "text-[#09090B]"
              }`}
            >
              Hold Only (Draft Kasir)
            </span>
            <p
              className={`text-[12px] leading-relaxed ${
                mode === "draft-only" ? "text-[#1E40AF]" : "text-[#71717A]"
              }`}
            >
              Disimpan murni sebagai draf di kasir tanpa masuk KDS dapur (tamu masih ragu/antre).
            </p>
          </button>
        </div>

        {/* Modal Footer (490x48) */}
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
              onConfirmHold({ label: label.trim() || `${tableName} — Hold`, mode });
              onClose();
            }}
            className="flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] text-[14px] font-semibold text-white shadow-sm transition hover:opacity-95 active:scale-[0.99]"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            <Check className="size-4 text-white" />
            <span>Konfirmasi Hold &amp; Reset Keranjang</span>
          </button>
        </div>
      </div>
    </div>
  );
}
