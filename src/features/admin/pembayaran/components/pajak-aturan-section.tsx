"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import type { TaxRuleSettings, BebanFeeMDR, ModelTagihanSession } from "../types";

interface PajakAturanSectionProps {
  taxRules: TaxRuleSettings;
  onChangeRule: <K extends keyof TaxRuleSettings>(key: K, value: TaxRuleSettings[K]) => void;
}

const BEBAN_FEE_OPTIONS: BebanFeeMDR[] = [
  "Ditanggung Restoran",
  "Dibebankan ke Pelanggan (Surcharge)",
  "Bagi 50/50",
];

const MODEL_TAGIHAN_OPTIONS: Array<{
  value: ModelTagihanSession;
  description: string;
}> = [
  {
    value: "Pay at End (Bayar Akhir)",
    description: "Boleh tambah order selama session aktif",
  },
  {
    value: "Pay First (Bayar di Awal)",
    description: "Bayar langsung setiap kali kirim pesanan",
  },
];

export function PajakAturanSection({ taxRules, onChangeRule }: PajakAturanSectionProps) {
  const [isBebanFeeOpen, setIsBebanFeeOpen] = useState(false);
  const [isModelTagihanOpen, setIsModelTagihanOpen] = useState(false);

  const bebanFeeRef = useRef<HTMLDivElement>(null);
  const modelTagihanRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (bebanFeeRef.current && !bebanFeeRef.current.contains(event.target as Node)) {
        setIsBebanFeeOpen(false);
      }
      if (modelTagihanRef.current && !modelTagihanRef.current.contains(event.target as Node)) {
        setIsModelTagihanOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div
      className="flex w-full shrink-0 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs"
      style={{
        border: "1px solid transparent",
        backgroundImage:
          "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
        backgroundOrigin: "border-box",
        backgroundClip: "padding-box, border-box",
      }}
    >
      {/* Section Header */}
      <div className="flex min-h-[71px] flex-col px-5 py-4">
        <h2 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
          Pajak, Biaya Layanan & Aturan Tagihan
        </h2>
        <p className="mt-0.5 text-[12.5px] font-normal text-[#71717A]">
          Komponen tagihan Table Session yang tampil pada Bill pelanggan dan struk kasir.
        </p>
      </div>

      <div className="h-[1px] w-full bg-[#E4E4E7]" />

      {/* Rows */}
      <div className="flex flex-col">
        {/* Row 1: Pajak Restoran PB1 (10%) */}
        <div className="flex min-h-[62px] items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex max-w-[80%] flex-col">
            <span className="text-[13.5px] font-medium text-[#09090B]">
              Pajak Restoran PB1 (10%)
            </span>
            <span className="mt-0.5 text-[12px] font-normal text-[#71717A]">
              Wajib dipungut sesuai regulasi Pemda setempat
            </span>
          </div>

          {/* Toggle Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={taxRules.pajakRestoranPB1}
            onClick={() => onChangeRule("pajakRestoranPB1", !taxRules.pajakRestoranPB1)}
            className={`relative flex h-[24px] w-[40px] shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              taxRules.pajakRestoranPB1 ? "bg-[#2563EB]" : "bg-[#E4E4E7]"
            }`}
            aria-label="Toggle Pajak Restoran PB1"
          >
            <span
              className={`inline-block h-[20px] w-[20px] rounded-full bg-white shadow-sm transition-transform ${
                taxRules.pajakRestoranPB1 ? "translate-x-[18px]" : "translate-x-[2px]"
              }`}
            />
          </button>
        </div>

        <div className="h-[1px] w-full bg-[#F4F4F5]" />

        {/* Row 2: Biaya Layanan / Service Charge (5%) */}
        <div className="flex min-h-[62px] items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex max-w-[80%] flex-col">
            <span className="text-[13.5px] font-medium text-[#09090B]">
              Biaya Layanan / Service Charge (5%)
            </span>
            <span className="mt-0.5 text-[12px] font-normal text-[#71717A]">
              Didistribusikan ke staf kitchen, bar, dan waiter
            </span>
          </div>

          {/* Toggle Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={taxRules.serviceCharge}
            onClick={() => onChangeRule("serviceCharge", !taxRules.serviceCharge)}
            className={`relative flex h-[24px] w-[40px] shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              taxRules.serviceCharge ? "bg-[#2563EB]" : "bg-[#E4E4E7]"
            }`}
            aria-label="Toggle Service Charge"
          >
            <span
              className={`inline-block h-[20px] w-[20px] rounded-full bg-white shadow-sm transition-transform ${
                taxRules.serviceCharge ? "translate-x-[18px]" : "translate-x-[2px]"
              }`}
            />
          </button>
        </div>

        <div className="h-[1px] w-full bg-[#F4F4F5]" />

        {/* Row 3: Kebijakan Beban Fee MDR (0.7%) */}
        <div className="flex min-h-[62px] flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center">
          <div className="flex flex-col">
            <span className="text-[13.5px] font-medium text-[#09090B]">
              Kebijakan Beban Fee MDR (0.7%)
            </span>
            <span className="mt-0.5 text-[12px] font-normal text-[#71717A]">
              Menentukan pihak yang menanggung biaya transaksi QRIS
            </span>
          </div>

          {/* Dropdown Select Trigger */}
          <div className="relative shrink-0" ref={bebanFeeRef}>
            <button
              type="button"
              onClick={() => setIsBebanFeeOpen((prev) => !prev)}
              className="flex h-[34px] w-full cursor-pointer items-center justify-between rounded-[8px] bg-[#F7F7FA] px-3 text-[13px] font-medium text-[#09090B] transition-all hover:bg-zinc-100 sm:w-[190px]"
              style={{
                border: "1px solid transparent",
                backgroundImage:
                  "linear-gradient(#F7F7FA, #F7F7FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                backgroundOrigin: "border-box",
                backgroundClip: "padding-box, border-box",
              }}
            >
              <span className="truncate">{taxRules.bebanFeeMDR}</span>
              <ChevronDown className="ml-2 h-3.5 w-3.5 shrink-0 text-[#71717A]" />
            </button>

            {/* Dropdown Menu Popup (Figcraft AST node 25769820473) */}
            {isBebanFeeOpen && (
              <div
                className="absolute top-full right-0 z-50 mt-1.5 w-[320px] max-w-[92vw] animate-in rounded-[12px] border border-zinc-200 bg-white p-2 shadow-[0_12px_32px_rgba(0,0,0,0.12)] fade-in slide-in-from-top-1 sm:w-[380px]"
                style={{
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }}
              >
                <div className="px-2.5 py-1 text-[10.5px] font-semibold tracking-wider text-[#71717A] uppercase">
                  KEBIJAKAN BEBAN FEE MDR (/admin/pembayaran)
                </div>

                <div className="mt-1 flex flex-col gap-1">
                  {BEBAN_FEE_OPTIONS.map((opt) => {
                    const isSelected = taxRules.bebanFeeMDR === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          onChangeRule("bebanFeeMDR", opt);
                          setIsBebanFeeOpen(false);
                        }}
                        className={`flex cursor-pointer items-center justify-between rounded-[8px] px-3 py-2 text-left transition-colors ${
                          isSelected
                            ? "bg-[#EEF6FF] text-[#2563EB]"
                            : "text-[#09090B] hover:bg-zinc-50"
                        }`}
                      >
                        <span className="text-[13px] font-medium">{opt}</span>
                        {isSelected && <Check className="ml-2 h-4 w-4 shrink-0 text-[#2563EB]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="h-[1px] w-full bg-[#F4F4F5]" />

        {/* Row 4: Model Tagihan Table Session */}
        <div className="flex min-h-[62px] flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center">
          <div className="flex flex-col">
            <span className="text-[13.5px] font-medium text-[#09090B]">
              Model Tagihan Table Session
            </span>
            <span className="mt-0.5 text-[12px] font-normal text-[#71717A]">
              Pelanggan boleh tambah order sebelum melakukan pembayaran
            </span>
          </div>

          {/* Dropdown Select Trigger */}
          <div className="relative shrink-0" ref={modelTagihanRef}>
            <button
              type="button"
              onClick={() => setIsModelTagihanOpen((prev) => !prev)}
              className="flex h-[34px] w-full cursor-pointer items-center justify-between rounded-[8px] bg-[#F7F7FA] px-3 text-[13px] font-medium text-[#09090B] transition-all hover:bg-zinc-100 sm:w-[205px]"
              style={{
                border: "1px solid transparent",
                backgroundImage:
                  "linear-gradient(#F7F7FA, #F7F7FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                backgroundOrigin: "border-box",
                backgroundClip: "padding-box, border-box",
              }}
            >
              <span className="truncate">{taxRules.modelTagihanSession}</span>
              <ChevronDown className="ml-2 h-3.5 w-3.5 shrink-0 text-[#71717A]" />
            </button>

            {/* Dropdown Menu Popup (Figcraft AST node 25769820485) */}
            {isModelTagihanOpen && (
              <div
                className="absolute top-full right-0 z-50 mt-1.5 w-[340px] max-w-[92vw] animate-in rounded-[12px] border border-zinc-200 bg-white p-2 shadow-[0_12px_32px_rgba(0,0,0,0.12)] fade-in slide-in-from-top-1 sm:w-[410px]"
                style={{
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }}
              >
                <div className="px-2.5 py-1 text-[10.5px] font-semibold tracking-wider text-[#71717A] uppercase">
                  MODEL TAGIHAN SESSION (/admin/pembayaran)
                </div>

                <div className="mt-1 flex flex-col gap-1">
                  {MODEL_TAGIHAN_OPTIONS.map((item) => {
                    const isSelected = taxRules.modelTagihanSession === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => {
                          onChangeRule("modelTagihanSession", item.value);
                          setIsModelTagihanOpen(false);
                        }}
                        className={`flex cursor-pointer items-start justify-between rounded-[8px] p-2.5 text-left transition-colors ${
                          isSelected ? "bg-[#EEF6FF]" : "hover:bg-zinc-50"
                        }`}
                      >
                        <div className="flex flex-col">
                          <span
                            className={`text-[13px] font-medium ${
                              isSelected ? "text-[#2563EB]" : "text-[#09090B]"
                            }`}
                          >
                            {item.value}
                          </span>
                          <span
                            className={`mt-0.5 text-[11.5px] ${
                              isSelected ? "text-[#1E40AF]" : "text-[#71717A]"
                            }`}
                          >
                            {item.description}
                          </span>
                        </div>
                        {isSelected && (
                          <Check className="mt-0.5 ml-2 h-4 w-4 shrink-0 text-[#2563EB]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
