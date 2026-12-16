"use client";

import { useState, useEffect, type CSSProperties } from "react";
import { X, User, ChevronDown, QrCode } from "lucide-react";
import { useSession } from "@/features/auth/hooks";
import { cn } from "@/lib/utils";

export type OpenTableSessionType = "Dine In" | "Reservasi" | "VIP Room";

export interface PosOpenTableModalProps {
  isOpen: boolean;
  tableCode?: string;
  tableCapacity?: number;
  zoneLabel?: string;
  onClose: () => void;
  onOpenTableOnly?: (payload: {
    tableCode: string;
    guestCount: number;
    customerName: string;
    waiterName: string;
    sessionType: OpenTableSessionType;
  }) => void;
  onOpenAndOrder?: (payload: {
    tableCode: string;
    guestCount: number;
    customerName: string;
    waiterName: string;
    sessionType: OpenTableSessionType;
  }) => void;
}

const GUEST_OPTIONS = [
  { label: "1 Orang", value: 1 },
  { label: "2 Orang", value: 2 },
  { label: "3 Orang", value: 3 },
  { label: "4 Orang", value: 4 },
  { label: "> 4 Tamu", value: 5 },
] as const;

const SESSION_TYPES: OpenTableSessionType[] = ["Dine In", "Reservasi", "VIP Room"];

const CARD_BORDER: CSSProperties = {
  background:
    "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
  border: "1px solid transparent",
};

const SURFACE_BORDER: CSSProperties = {
  background:
    "linear-gradient(#FAFAFA, #FAFAFA) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
  border: "1px solid transparent",
};

const BLUE_BORDER: CSSProperties = {
  background:
    "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #2563EB 0%, rgba(37,99,235,0.30) 100%) border-box",
  border: "1px solid transparent",
};

const BLUE_NOTICE_BORDER: CSSProperties = {
  background:
    "linear-gradient(#EFF6FF, #EFF6FF) padding-box, linear-gradient(to bottom, #2563EB 0%, rgba(37,99,235,0.30) 100%) border-box",
  border: "1px solid transparent",
};

export function PosOpenTableModal({
  isOpen,
  tableCode = "T-01",
  tableCapacity = 4,
  zoneLabel = "Area Utama",
  onClose,
  onOpenTableOnly,
  onOpenAndOrder,
}: PosOpenTableModalProps) {
  const { user } = useSession();
  const activeStaffLabel = user?.name ? `${user.name} (Staff Aktif)` : "Staff Aktif";
  const waiterOptions = [activeStaffLabel];

  const [guestCount, setGuestCount] = useState<number>(2);
  const [customerName, setCustomerName] = useState<string>("");
  const [waiterName, setWaiterName] = useState<string>(activeStaffLabel);
  const [sessionType, setSessionType] = useState<OpenTableSessionType>("Dine In");

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const miniChairStyle: CSSProperties = {
    background:
      "linear-gradient(#BFDBFE, #BFDBFE) padding-box, linear-gradient(180deg, rgba(37,99,235,0.85) 0%, rgba(37,99,235,0.25) 100%) border-box",
    border: "1px solid transparent",
  };

  const payload = {
    tableCode,
    guestCount,
    customerName: customerName.trim() || "Walk-in Guest",
    waiterName,
    sessionType,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[4px] select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={CARD_BORDER}
        className="flex w-full max-w-[520px] flex-col overflow-hidden rounded-[16px] shadow-2xl"
      >
        {/* 1. Modal Header (77px) */}
        <header className="flex items-start justify-between border-b border-[#E4E4E7] bg-white px-6 py-[18px]">
          <div className="flex flex-col gap-1">
            <h2 className="text-[18px] leading-snug font-semibold text-[#09090B]">
              Buka Sesi Meja Baru — {tableCode}
            </h2>
            <p className="text-[12px] font-normal text-[#475569]">
              {zoneLabel} · Siap digunakan untuk tamu
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background:
                "linear-gradient(#F4F4F5, #F4F4F5) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
              border: "1px solid transparent",
            }}
            className="flex size-[32px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-[#475569] transition hover:text-[#09090B]"
            title="Tutup"
          >
            <X className="size-[14px]" />
          </button>
        </header>

        {/* 2. Modal Body */}
        <div className="flex flex-col gap-4 bg-white px-6 py-5">
          {/* Selected Table Preview Card (470x80) */}
          <div
            style={SURFACE_BORDER}
            className="flex h-[80px] items-center justify-between rounded-[12px] px-4"
          >
            <div className="flex items-center gap-3.5">
              {/* Mini Table Visual (58x54) */}
              <div className="relative flex h-[54px] w-[58px] shrink-0 items-center justify-center">
                <span
                  style={miniChairStyle}
                  className="absolute top-0 left-1/2 h-[4px] w-[20px] -translate-x-1/2 rounded-[2px]"
                />
                <span
                  style={miniChairStyle}
                  className="absolute bottom-0 left-1/2 h-[4px] w-[20px] -translate-x-1/2 rounded-[2px]"
                />
                <span
                  style={miniChairStyle}
                  className="absolute top-1/2 left-0 h-[18px] w-[4px] -translate-y-1/2 rounded-[2px]"
                />
                <span
                  style={miniChairStyle}
                  className="absolute top-1/2 right-0 h-[18px] w-[4px] -translate-y-1/2 rounded-[2px]"
                />
                <div
                  style={{
                    background:
                      "linear-gradient(#EFF6FF, #EFF6FF) padding-box, linear-gradient(180deg, #2563EB 0%, rgba(37,99,235,0.30) 100%) border-box",
                    border: "1px solid transparent",
                  }}
                  className="flex h-[43px] w-[47px] items-center justify-center rounded-[8px] text-[11.5px] font-semibold text-[#1E3A8A]"
                >
                  {tableCode}
                </div>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[14px] font-semibold text-[#09090B]">
                  Meja {tableCode} · Main Dining
                </span>
                <span className="text-[12px] font-normal text-[#475569]">
                  Kapasitas {tableCapacity} Kursi · QR Siap Aktif
                </span>
              </div>
            </div>

            <span
              style={{
                background:
                  "linear-gradient(#F1F5F9, #F1F5F9) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
                border: "1px solid transparent",
              }}
              className="inline-flex h-[24px] items-center rounded-full px-3 text-[12px] font-semibold text-[#1E293B]"
            >
              Kosong
            </span>
          </div>

          {/* Jumlah Tamu */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-semibold text-[#09090B]">Jumlah Tamu</span>
              <span className="font-normal text-[#475569]">Maks. ideal {tableCapacity} kursi</span>
            </div>

            <div className="grid h-[40px] grid-cols-5 gap-1 rounded-[10px] bg-[#F1F5F9] p-1">
              {GUEST_OPTIONS.map((opt) => {
                const isSelected = guestCount === opt.value;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setGuestCount(opt.value)}
                    style={isSelected ? BLUE_BORDER : undefined}
                    className={cn(
                      "flex h-[32px] cursor-pointer items-center justify-center rounded-[8px] text-[12px] transition-all",
                      isSelected
                        ? "font-semibold text-[#1D4ED8] shadow-2xs"
                        : "font-medium text-[#475569] hover:text-[#09090B]",
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nama Pelanggan */}
          <div className="flex flex-col gap-2">
            <label className="text-[12px] font-semibold text-[#09090B]">
              Nama Pelanggan (Opsional)
            </label>
            <div
              style={CARD_BORDER}
              className="flex h-[40px] items-center justify-between rounded-[10px] px-3"
            >
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama tamu / Walk-in"
                className="w-full bg-transparent text-[12px] font-medium text-[#09090B] placeholder:text-[#94A3B8] focus:outline-none"
              />
              <User className="ml-2 size-[14px] shrink-0 text-[#64748B]" />
            </div>
          </div>

          {/* Pelayan Bertugas */}
          <div className="flex flex-col gap-2">
            <label className="text-[12px] font-semibold text-[#09090B]">Pelayan Bertugas</label>
            <div className="relative">
              <select
                value={waiterName}
                onChange={(e) => setWaiterName(e.target.value)}
                style={CARD_BORDER}
                className="h-[40px] w-full cursor-pointer appearance-none rounded-[10px] pr-9 pl-3 text-[12px] font-medium text-[#09090B] focus:outline-none"
              >
                {waiterOptions.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-[14px] -translate-y-1/2 text-[#64748B]" />
            </div>
          </div>

          {/* Tipe Sesi Kunjungan */}
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-[#09090B]">Tipe Sesi Kunjungan</span>
            <div className="grid h-[40px] grid-cols-3 gap-1 rounded-[10px] bg-[#F1F5F9] p-1">
              {SESSION_TYPES.map((type) => {
                const isActive = sessionType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSessionType(type)}
                    style={isActive ? CARD_BORDER : undefined}
                    className={cn(
                      "flex h-[32px] cursor-pointer items-center justify-center rounded-[8px] text-[12px] transition-all",
                      isActive
                        ? "font-semibold text-[#09090B] shadow-2xs"
                        : "font-medium text-[#475569] hover:text-[#09090B]",
                    )}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          {/* QR Session Notice */}
          <div
            style={BLUE_NOTICE_BORDER}
            className="flex min-h-[38px] items-center gap-2.5 rounded-[10px] px-3.5 py-2"
          >
            <QrCode className="size-[16px] shrink-0 text-[#1D4ED8]" />
            <span className="text-[12px] font-medium text-[#1E3A8A]">
              Timer sesi &amp; QR Self-Order {tableCode} otomatis aktif saat meja dibuka
            </span>
          </div>
        </div>

        {/* 3. Modal Footer (80px) */}
        <footer className="flex h-[80px] items-center justify-between border-t border-[#E4E4E7] bg-white px-6">
          <button
            type="button"
            onClick={onClose}
            style={CARD_BORDER}
            className="flex h-[44px] cursor-pointer items-center justify-center rounded-[10px] px-4 text-[14px] font-semibold text-[#09090B] transition hover:bg-[#F8FAFC]"
          >
            Batal
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenTableOnly?.(payload)}
              style={CARD_BORDER}
              className="flex h-[44px] cursor-pointer items-center justify-center rounded-[10px] px-4 text-[14px] font-semibold text-[#09090B] transition hover:bg-[#F8FAFC]"
            >
              Buka Meja Saja
            </button>

            <button
              type="button"
              onClick={() => onOpenAndOrder?.(payload)}
              style={{
                background:
                  "linear-gradient(135deg, #525252 0%, #0A0A0A 100%) padding-box, linear-gradient(to bottom, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.05) 100%) border-box",
                border: "1px solid transparent",
              }}
              className="flex h-[44px] cursor-pointer items-center justify-center rounded-[10px] px-5 text-[14px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99]"
            >
              Buka &amp; Buat Order
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
