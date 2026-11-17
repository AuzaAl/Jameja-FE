"use client";

import { useState } from "react";
import { X, ChevronDown } from "lucide-react";
import type { SettlementAccount } from "../types";

interface UbahRekeningModalProps {
  isOpen: boolean;
  onClose: () => void;
  settlement: SettlementAccount;
  onSave: (updated: SettlementAccount) => void;
}

const BANK_OPTIONS = [
  "Bank Mandiri",
  "Bank Central Asia (BCA)",
  "Bank Rakyat Indonesia (BRI)",
  "Bank Negara Indonesia (BNI)",
  "Bank CIMB Niaga",
  "Bank Permata",
];

export function UbahRekeningModal({ isOpen, onClose, settlement, onSave }: UbahRekeningModalProps) {
  const [bankName, setBankName] = useState(settlement.bankName);
  const [accountNumber, setAccountNumber] = useState(settlement.accountNumber);
  const [accountHolder, setAccountHolder] = useState(settlement.accountHolder);
  const [isBankDropdownOpen, setIsBankDropdownOpen] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...settlement,
      bankName,
      accountNumber,
      accountHolder,
      status: "Terverifikasi",
      pencairanSchedule: `a/n ${accountHolder} · Pencairan otomatis H+1 pukul 09:00 WIB`,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/60 p-4 backdrop-blur-[4px] duration-200 select-none fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative flex w-full max-w-[460px] animate-in flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_20px_40px_rgba(9,9,11,0.18)] duration-150 zoom-in-95"
        style={{
          border: "1px solid transparent",
          backgroundImage:
            "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
          backgroundOrigin: "border-box",
          backgroundClip: "padding-box, border-box",
        }}
      >
        {/* Header (458x50) */}
        <div className="flex min-h-[50px] items-center justify-between px-5 py-4">
          <h3 className="text-[15px] font-semibold text-[#09090B]">
            Ubah Rekening Bank Settlement
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] text-[#71717A] transition-colors hover:bg-zinc-100 hover:text-[#09090B]"
            aria-label="Tutup"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Divider */}
        <div className="h-[1px] w-full bg-[#E4E4E7]" />

        {/* Body (458x241) */}
        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="flex flex-col gap-3 p-5">
            {/* Field: Bank Tujuan (418x59) */}
            <div className="relative flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-[#18181B]">Bank Tujuan</label>
              <button
                type="button"
                onClick={() => setIsBankDropdownOpen((prev) => !prev)}
                className="flex h-[38px] w-full cursor-pointer items-center justify-between rounded-[10px] bg-[#F7F7FA] px-3 text-left text-[13px] font-normal text-[#09090B] transition-all hover:bg-zinc-100"
                style={{
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#F7F7FA, #F7F7FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }}
              >
                <span>{bankName}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#71717A]" />
              </button>

              {/* Dropdown Options */}
              {isBankDropdownOpen && (
                <div className="absolute top-full right-0 left-0 z-30 mt-1 flex flex-col gap-0.5 rounded-[10px] border border-zinc-200 bg-white p-1.5 shadow-lg">
                  {BANK_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setBankName(opt);
                        setIsBankDropdownOpen(false);
                      }}
                      className={`flex cursor-pointer items-center rounded-[6px] px-3 py-2 text-left text-[13px] font-medium transition-colors ${
                        bankName === opt
                          ? "bg-[#EEF6FF] text-[#2563EB]"
                          : "text-[#09090B] hover:bg-zinc-50"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Field: Nomor Rekening (418x59) */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-[#18181B]">Nomor Rekening</label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                required
                placeholder="123-00-0987654-3"
                className="h-[38px] w-full rounded-[10px] bg-[#F7F7FA] px-3 text-[13px] font-normal text-[#09090B] transition-all outline-none placeholder:text-[#A1A1AA] focus:ring-1 focus:ring-[#2563EB]"
                style={{
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#F7F7FA, #F7F7FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }}
              />
            </div>

            {/* Field: Nama Pemilik Rekening (418x59) */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-[#18181B]">
                Nama Pemilik Rekening
              </label>
              <input
                type="text"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                required
                placeholder="PT JaMeja Kuliner Nusantara"
                className="h-[38px] w-full rounded-[10px] bg-[#F7F7FA] px-3 text-[13px] font-normal text-[#09090B] transition-all outline-none placeholder:text-[#A1A1AA] focus:ring-1 focus:ring-[#2563EB]"
                style={{
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#F7F7FA, #F7F7FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }}
              />
            </div>
          </div>

          {/* Divider */}
          <div className="h-[1px] w-full bg-[#E4E4E7]" />

          {/* Footer (458x62) */}
          <div className="flex min-h-[62px] items-center justify-end gap-2 px-5 py-3.5">
            {/* Batal */}
            <button
              type="button"
              onClick={onClose}
              className="flex h-[34px] cursor-pointer items-center rounded-[10px] bg-white px-3.5 text-[13px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98"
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

            {/* Verifikasi & Simpan */}
            <button
              type="submit"
              className="flex h-[34px] cursor-pointer items-center rounded-[10px] px-4 text-[13px] font-semibold text-white shadow-sm transition-opacity hover:opacity-90 active:scale-98"
              style={{
                background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
              }}
            >
              Verifikasi & Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
