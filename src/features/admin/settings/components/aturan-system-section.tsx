"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import type { SystemRulesSettings, OpenTableMode } from "../types";

interface AturanSystemSectionProps {
  rules: SystemRulesSettings;
  onChangeRule: <K extends keyof SystemRulesSettings>(
    key: K,
    value: SystemRulesSettings[K],
  ) => void;
}

export function AturanSystemSection({ rules, onChangeRule }: AturanSystemSectionProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  const options: Array<{
    mode: OpenTableMode;
    label: string;
    sublabel: string;
  }> = [
    {
      mode: "Manual oleh Staff (Disarankan)",
      label: "Manual oleh Staff (Disarankan)",
      sublabel: "Kasir atau Waiter membuka meja di POS",
    },
    {
      mode: "Otomatis saat QR Pertama Discan",
      label: "Otomatis saat QR Pertama Discan",
      sublabel: "Self-service langsung membuat Table Session",
    },
  ];

  return (
    <div className="border-specular-neutral flex w-full shrink-0 flex-col overflow-visible rounded-[16px] bg-white shadow-2xs">
      {/* Section Header */}
      <div className="flex min-h-[71px] flex-col justify-center px-5 py-4">
        <h2 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
          Aturan Table Session, Shift & Kas
        </h2>
        <p className="mt-0.5 text-[12.5px] font-normal text-[#71717A]">
          Kebijakan Open Table, Table Session QR, dan rekonsiliasi uang kas kasir.
        </p>
      </div>

      <div className="h-[1px] w-full bg-[#E4E4E7]" />

      {/* Rows */}
      <div className="flex flex-col">
        {/* Row 1: Mode Open Table */}
        <div className="relative flex min-h-[68px] flex-row items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex flex-col">
            <span className="text-[13.5px] font-medium text-[#09090B]">
              Mode Open Table (Table Session)
            </span>
            <span className="text-[12px] font-normal text-[#71717A]">
              Pilih apakah Table Session dibuka manual oleh staff atau otomatis saat QR pertama
              discan
            </span>
          </div>

          {/* Right: Dropdown Selector Trigger */}
          <div className="relative shrink-0" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="border-specular-neutral flex h-[34px] w-full cursor-pointer items-center justify-between rounded-[8px] bg-[#F8F8FA] px-3 text-[13px] font-medium text-[#09090B] transition-all hover:bg-zinc-100 lg:w-[245px]"
            >
              <span className="truncate">{rules.modeOpenTable}</span>
              <ChevronDown className="ml-2 h-3.5 w-3.5 shrink-0 text-[#71717A]" />
            </button>

            {/* Dropdown Menu Popup (Figcraft AST node 25769820462) */}
            {isDropdownOpen && (
              <div className="border-specular-neutral absolute top-full right-0 z-50 mt-1.5 w-[380px] max-w-[92vw] animate-in rounded-[12px] bg-white p-2 shadow-[0_12px_32px_rgba(0,0,0,0.12)] fade-in slide-in-from-top-1 sm:w-[428px]">
                <div className="px-2.5 py-1 text-[10.5px] font-semibold tracking-wider text-[#71717A] uppercase">
                  MODE OPEN TABLE (/admin/settings)
                </div>

                <div className="mt-1 flex flex-col gap-1">
                  {options.map((opt) => {
                    const isSelected = rules.modeOpenTable === opt.mode;
                    return (
                      <button
                        key={opt.mode}
                        type="button"
                        onClick={() => {
                          onChangeRule("modeOpenTable", opt.mode);
                          setIsDropdownOpen(false);
                        }}
                        className={`flex cursor-pointer items-center justify-between rounded-[8px] p-2.5 text-left transition-colors ${
                          isSelected
                            ? "bg-[#EFF6FF] text-[#2563EB]"
                            : "text-[#09090B] hover:bg-zinc-50"
                        }`}
                      >
                        <div className="flex flex-col">
                          <span
                            className={`text-[13px] ${
                              isSelected
                                ? "font-semibold text-[#2563EB]"
                                : "font-medium text-[#09090B]"
                            }`}
                          >
                            {opt.label}
                          </span>
                          <span
                            className={`text-[11.5px] ${
                              isSelected ? "text-[#1E40AF]" : "text-[#71717A]"
                            }`}
                          >
                            {opt.sublabel}
                          </span>
                        </div>

                        {isSelected && <Check className="ml-3 h-4 w-4 shrink-0 text-[#2563EB]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="h-[1px] w-full bg-[#F4F4F5]" />

        {/* Row 2: Wajib Input Modal Awal Kasir */}
        <div className="flex min-h-[68px] items-center justify-between px-5 py-3.5">
          <div className="flex max-w-[85%] flex-col">
            <span className="text-[13.5px] font-medium text-[#09090B]">
              Wajib Input Modal Awal Kasir
            </span>
            <span className="text-[12px] font-normal text-[#71717A]">
              Kasir harus mencatat saldo kas fisik awal sebelum dapat menerima order
            </span>
          </div>

          {/* Toggle Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={rules.wajibInputModalAwal}
            onClick={() => onChangeRule("wajibInputModalAwal", !rules.wajibInputModalAwal)}
            className={`relative flex h-[24px] w-[40px] cursor-pointer items-center rounded-full transition-colors ${
              rules.wajibInputModalAwal ? "bg-[#2563EB]" : "bg-[#E4E4E7]"
            }`}
          >
            <span
              className={`inline-block h-[20px] w-[20px] rounded-full bg-white shadow-sm transition-transform ${
                rules.wajibInputModalAwal ? "translate-x-[18px]" : "translate-x-[2px]"
              }`}
            />
          </button>
        </div>

        <div className="h-[1px] w-full bg-[#F4F4F5]" />

        {/* Row 3: Blind Cash Count saat Tutup Register */}
        <div className="flex min-h-[68px] items-center justify-between px-5 py-3.5">
          <div className="flex max-w-[85%] flex-col">
            <span className="text-[13.5px] font-medium text-[#09090B]">
              Blind Cash Count saat Tutup Register
            </span>
            <span className="text-[12px] font-normal text-[#71717A]">
              Sembunyikan nominal sistem agar kasir menghitung uang fisik secara objektif
            </span>
          </div>

          {/* Toggle Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={rules.blindCashCount}
            onClick={() => onChangeRule("blindCashCount", !rules.blindCashCount)}
            className={`relative flex h-[24px] w-[40px] cursor-pointer items-center rounded-full transition-colors ${
              rules.blindCashCount ? "bg-[#2563EB]" : "bg-[#E4E4E7]"
            }`}
          >
            <span
              className={`inline-block h-[20px] w-[20px] rounded-full bg-white shadow-sm transition-transform ${
                rules.blindCashCount ? "translate-x-[18px]" : "translate-x-[2px]"
              }`}
            />
          </button>
        </div>

        <div className="h-[1px] w-full bg-[#F4F4F5]" />

        {/* Row 4: Pay at End */}
        <div className="flex min-h-[68px] items-center justify-between px-5 py-3.5">
          <div className="flex max-w-[85%] flex-col">
            <span className="text-[13.5px] font-medium text-[#09090B]">
              Bayar di Akhir (Pay at End)
            </span>
            <span className="text-[12px] font-normal text-[#71717A]">
              Pelanggan QR dapat memesan terlebih dahulu dan menyelesaikan tagihan di kasir
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={Boolean(rules.payAtEnd)}
            onClick={() => onChangeRule("payAtEnd", !rules.payAtEnd)}
            className={`relative flex h-[24px] w-[40px] cursor-pointer items-center rounded-full transition-colors ${
              rules.payAtEnd ? "bg-[#2563EB]" : "bg-[#E4E4E7]"
            }`}
          >
            <span
              className={`inline-block h-[20px] w-[20px] rounded-full bg-white shadow-sm transition-transform ${
                rules.payAtEnd ? "translate-x-[18px]" : "translate-x-[2px]"
              }`}
            />
          </button>
        </div>

        <div className="h-[1px] w-full bg-[#F4F4F5]" />

        {/* Row 5: Pajak, Service Charge & Pembulatan */}
        <div className="grid grid-cols-1 gap-4 px-5 py-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12.5px] font-medium text-[#09090B]">Pajak Restoran (%)</label>
            <input
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={rules.taxPercent ?? 10}
              onChange={(e) => onChangeRule("taxPercent", Number(e.target.value) || 0)}
              className="h-[36px] rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-[13px] font-medium text-[#09090B] tabular-nums outline-none focus:border-[#71717A] focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12.5px] font-medium text-[#09090B]">Service Charge (%)</label>
            <input
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={rules.serviceChargePercent ?? 5}
              onChange={(e) => onChangeRule("serviceChargePercent", Number(e.target.value) || 0)}
              className="h-[36px] rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-[13px] font-medium text-[#09090B] tabular-nums outline-none focus:border-[#71717A] focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12.5px] font-medium text-[#09090B]">
              Pembulatan Total (Rp)
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[0, 100, 500, 1000].map((inc) => {
                const active = (rules.roundingIncrement ?? 0) === inc;
                return (
                  <button
                    key={inc}
                    type="button"
                    onClick={() => onChangeRule("roundingIncrement", inc)}
                    className={`h-[36px] cursor-pointer rounded-[8px] text-[12px] font-medium tabular-nums transition-colors ${
                      active
                        ? "border-specular-status bg-[#EFF6FF] font-semibold text-[#2563EB] [--specular-color:#2563EB]"
                        : "bg-[#F4F4F5] text-[#52525B] hover:bg-zinc-200"
                    }`}
                  >
                    {inc === 0 ? "Off" : inc}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
