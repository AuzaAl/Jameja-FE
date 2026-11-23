"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WaiterMenuItem, WaiterActiveTableOption } from "../types";
import {
  WAITER_BLUE_BORDER,
  WAITER_PRIMARY_BTN_STYLE,
} from "./waiter-mobile-shell";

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

const SHEET_EMERALD_BORDER: CSSProperties = {
  background:
    "linear-gradient(#ECFDF5, #ECFDF5) padding-box, linear-gradient(to bottom, #10B981 0%, rgba(16,185,129,0.10) 100%) border-box",
  border: "1px solid transparent",
};

function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

/* -------------------------------------------------------------------------- */
/* 1. Drawer · Detail Menu Waiter (30064781597)                               */
/* -------------------------------------------------------------------------- */
interface WaiterMenuDetailDrawerProps {
  isOpen: boolean;
  item: WaiterMenuItem | null;
  tableCode?: string;
  onClose: () => void;
  onAddToTable: (payload: { item: WaiterMenuItem; spice: string; note: string }) => void;
}

const SPICE_LEVELS = ["Tidak Pedas", "Pedas Sedang", "Extra Pedas"] as const;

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
      <div className="flex w-full max-w-[390px] flex-col justify-between gap-4 rounded-t-[24px] border border-[#E4E4E7] bg-white px-5 pt-3 pb-5 shadow-2xl">
        <div className="flex flex-col gap-3">
          {/* Drag Handle */}
          <div className="flex justify-center">
            <span className="h-[4px] w-[40px] rounded-full bg-[#E4E4E7]" />
          </div>

          {/* Drawer Header */}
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

          {/* Dish Hero Photo (348x140, r=14) */}
          <div className="relative h-[140px] w-full overflow-hidden rounded-[14px] bg-[#F4F4F5]">
            <Image
              src={item.heroImageUrl || item.imageUrl}
              alt={item.detailName}
              fill
              className="object-cover"
              sizes="350px"
            />
          </div>

          {/* Title & Desc */}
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

          {/* Modifier Group */}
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

          {/* Kitchen Note Field */}
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Catatan: Pisahkan saus kacang jika alergi..."
            style={SHEET_SURFACE_BORDER}
            className="h-[40px] w-full rounded-[10px] px-3 text-[12px] text-[#09090B] placeholder:text-[#71717A] focus:outline-none"
          />
        </div>

        {/* Primary CTA */}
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

/* -------------------------------------------------------------------------- */
/* 2. Sheet · Buka Meja (Open Table) (30064782272)                            */
/* -------------------------------------------------------------------------- */
interface WaiterOpenTableSheetProps {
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
  const [tableType, setTableType] = useState<"Dine In Standar" | "VIP / Khusus">(
    "Dine In Standar",
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex min-h-[400px] w-full max-w-[390px] flex-col justify-between gap-4 rounded-t-[24px] border border-[#E4E4E7] bg-white px-5 pt-3 pb-5 shadow-2xl">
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

          {/* Pax Row (70px) */}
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

          {/* Table Type Selector */}
          <div className="grid grid-cols-2 gap-2">
            {(["Dine In Standar", "VIP / Khusus"] as const).map((opt) => {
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

/* -------------------------------------------------------------------------- */
/* 3. Sheet · Lihat Bill Meja (QRIS) (30064782293)                            */
/* -------------------------------------------------------------------------- */
interface WaiterBillQrisSheetProps {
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
      <div className="flex min-h-[500px] w-full max-w-[390px] flex-col justify-between gap-4 rounded-t-[24px] border border-[#E4E4E7] bg-white px-5 pt-3 pb-5 shadow-2xl">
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

          {/* Guest Check Mini */}
          <div
            style={SHEET_SURFACE_BORDER}
            className="flex flex-col gap-2 rounded-[14px] p-4"
          >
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

          {/* QRIS Display Box */}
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

/* -------------------------------------------------------------------------- */
/* 4. Sheet · Ganti Meja Aktif (30064782323)                                  */
/* -------------------------------------------------------------------------- */
interface WaiterSwitchTableSheetProps {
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
      <div className="flex min-h-[440px] w-full max-w-[390px] flex-col justify-between gap-4 rounded-t-[24px] border border-[#E4E4E7] bg-white px-5 pt-3 pb-5 shadow-2xl">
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

/* -------------------------------------------------------------------------- */
/* 5. Sheet · Order Terkirim (KDS & BDS) (30064782345)                        */
/* -------------------------------------------------------------------------- */
interface WaiterOrderSentSheetProps {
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
      <div className="flex min-h-[360px] w-full max-w-[390px] flex-col justify-between gap-4 rounded-t-[24px] border border-[#E4E4E7] bg-white px-5 pt-3 pb-5 shadow-2xl">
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

          {/* Sent Status Card */}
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
