"use client";

import { Shield } from "lucide-react";
import { PaymentMethodBrandBadge } from "@/components/shared/payment-brand-logos";
import type { SettlementAccount, GatewayCredential } from "../types";

interface RekeningGatewaySectionProps {
  settlement: SettlementAccount;
  gateway: GatewayCredential;
  onOpenUbahRekening: () => void;
  onOpenKelolaKey: () => void;
}

export function RekeningGatewaySection({
  settlement,
  gateway,
  onOpenUbahRekening,
  onOpenKelolaKey,
}: RekeningGatewaySectionProps) {
  return (
    <div className="border-specular-neutral flex w-full shrink-0 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs">
      {/* Section Header */}
      <div className="flex min-h-[71px] flex-col px-5 py-4">
        <h2 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
          Rekening Settlement & Gateway
        </h2>
        <p className="mt-0.5 text-[12.5px] font-normal text-[#71717A]">
          Tujuan transfer otomatis pencairan dana penjualan harian dan webhook callback QRIS.
        </p>
      </div>

      <div className="h-[1px] w-full bg-[#E4E4E7]" />

      {/* Rows */}
      <div className="flex flex-col">
        {/* Row 1: Bank Settlement */}
        <div className="flex min-h-[68px] flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center">
          {/* Left Info */}
          <div className="flex min-w-0 items-center gap-3.5">
            <PaymentMethodBrandBadge kind="bank" bankName={settlement.bankName} size="md" />

            <div className="flex min-w-0 flex-col">
              <span className="truncate text-[13.5px] font-medium text-[#09090B]">
                {settlement.bankName} · {settlement.accountNumber}
              </span>
              <span className="truncate text-[12px] font-normal text-[#71717A]">
                {settlement.pencairanSchedule}
              </span>
            </div>
          </div>

          {/* Right Actions: Badge + Button */}
          <div className="flex shrink-0 items-center gap-3 self-end sm:self-auto">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap text-[#3F3F46]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  settlement.status === "Terverifikasi" ? "bg-[#059669]" : "bg-[#F59E0B]"
                }`}
              />
              {settlement.status}
            </span>

            {/* Btn · Ubah Rekening */}
            <button
              type="button"
              onClick={onOpenUbahRekening}
              className="border-specular-neutral flex h-[33px] shrink-0 cursor-pointer items-center rounded-[8px] bg-white px-3.5 text-[13px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98"
            >
              Ubah Rekening
            </button>
          </div>
        </div>

        <div className="h-[1px] w-full bg-[#F4F4F5]" />

        {/* Row 2: Gateway Credential */}
        <div className="flex min-h-[68px] flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center">
          {/* Left Info */}
          <div className="flex min-w-0 items-center gap-3">
            {/* Icon Box */}
            <div className="border-specular-neutral flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white">
              <Shield className="h-4 w-4 text-[#18181B]" />
            </div>

            <div className="flex min-w-0 flex-col">
              <span className="truncate text-[13.5px] font-medium text-[#09090B]">
                {gateway.provider} {gateway.mode} API & Webhook
              </span>
              <span className="truncate text-[12px] font-normal text-[#71717A]">
                Key: {gateway.serverKey} · Callback otomatis status PAID
              </span>
            </div>
          </div>

          {/* Right Actions: Badge + Button */}
          <div className="flex shrink-0 items-center gap-3 self-end sm:self-auto">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap text-[#3F3F46]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  gateway.status === "Terhubung" ? "bg-[#059669]" : "bg-[#DC2626]"
                }`}
              />
              {gateway.status}
            </span>

            {/* Btn · Kelola Key */}
            <button
              type="button"
              onClick={onOpenKelolaKey}
              className="border-specular-neutral flex h-[33px] shrink-0 cursor-pointer items-center rounded-[8px] bg-white px-3.5 text-[13px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98"
            >
              Kelola Key
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
