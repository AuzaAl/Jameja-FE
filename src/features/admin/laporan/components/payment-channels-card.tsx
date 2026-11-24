"use client";

import { ArrowUp } from "lucide-react";
import type { PaymentChannelItem } from "../types";

interface PaymentChannelsCardProps {
  channels: PaymentChannelItem[];
  totalAmountText?: string;
  changeText?: string;
}

function formatRupiah(amount: number): string {
  return "Rp " + amount.toLocaleString("id-ID");
}

export function PaymentChannelsCard({
  channels,
  totalAmountText = "Rp 84.520.000",
  changeText = "+12.4%",
}: PaymentChannelsCardProps) {
  return (
    <div className="border-specular-neutral flex flex-col gap-4 rounded-[16px] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] select-none lg:p-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-[#111827]">
          Metode Pembayaran &amp; Saluran
        </h2>
        <span className="text-[12px] font-normal text-[#6B7280]">
          Total {channels.length} Saluran
        </span>
      </div>

      {/* Total Amount + Delta Badge */}
      <div className="flex items-center gap-3">
        <span className="text-[24px] font-semibold tracking-tight text-[#09090B]">
          {totalAmountText}
        </span>
        <div className="flex h-[24px] items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 text-[12px] font-semibold text-[#15803D]">
          <span>{changeText}</span>
          <ArrowUp className="h-3 w-3 stroke-[2.5]" />
        </div>
      </div>

      {/* Section Subtitle */}
      <div className="-mt-1 text-[12px] font-medium text-[#6B7280]">Proporsi Saluran Transaksi</div>

      {/* Channel Breakdown Stats */}
      <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
        {channels.map((ch) => (
          <div key={ch.name} className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-zinc-900">
              <span
                style={{ background: ch.gradient ?? ch.color }}
                className="h-2.5 w-2.5 shrink-0 rounded-full"
              />
              <span>{ch.name}</span>
            </div>
            <div className="pl-4 text-[12px] font-normal text-[#6B7280]">
              {formatRupiah(ch.amount)} ({ch.percentage}%)
            </div>
          </div>
        ))}
      </div>

      {/* Horizontal Multi-Segment Progress Bar */}
      <div className="mt-1 flex h-[20px] w-full items-center gap-1.5">
        {channels.map((ch) => (
          <div
            key={ch.name}
            style={{
              width: `${ch.percentage}%`,
              background: ch.gradient ?? ch.color,
            }}
            className="h-full rounded-[6px] transition-all hover:opacity-95"
            title={`${ch.name}: ${ch.percentage}%`}
          />
        ))}
      </div>
    </div>
  );
}
