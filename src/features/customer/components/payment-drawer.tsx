"use client";

import { useRouter } from "next/navigation";
import type { Route } from "next";
import { X, ChevronRight, Wallet, Store, CreditCard } from "lucide-react";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import type { CustomerPaymentMethod } from "@/features/customer/types";

export interface PaymentChannelOption {
  id: string;
  methodKey: CustomerPaymentMethod;
  title: string;
  subtitle: string;
  type: "qris" | "visa" | "mastercard" | "ewallet" | "cash";
}

export const PAYMENT_CHANNELS: PaymentChannelOption[] = [
  {
    id: "channel-qris",
    methodKey: "qris",
    title: "QRIS (BCA, GoPay, OVO, Shopee)",
    subtitle: "Bebas biaya admin · Scan langsung",
    type: "qris",
  },
  {
    id: "channel-visa",
    methodKey: "card",
    title: "Visa Card",
    subtitle: "Credit ••• ••• ••• 9160",
    type: "visa",
  },
  {
    id: "channel-mastercard",
    methodKey: "card",
    title: "Master Card",
    subtitle: "Debit ••• ••• ••• 9860",
    type: "mastercard",
  },
  {
    id: "channel-ewallet",
    methodKey: "ewallet",
    title: "E-Wallet & Dompet Digital",
    subtitle: "GoPay, OVO, DANA, ShopeePay",
    type: "ewallet",
  },
  {
    id: "channel-cash",
    methodKey: "cash",
    title: "Bayar Tunai di Kasir",
    subtitle: "Tunjukkan nomor Meja T-04 ke kasir",
    type: "cash",
  },
];

interface PaymentDrawerProps {
  tableParam: string;
  isOpen: boolean;
  onClose: () => void;
  selectedChannelId?: string;
  onSelectChannel?: (channelId: string) => void;
}

export function PaymentDrawer({
  tableParam,
  isOpen,
  onClose,
  selectedChannelId = "channel-qris",
  onSelectChannel,
}: PaymentDrawerProps) {
  const router = useRouter();
  const selectPaymentMethod = useCustomerStore((s) => s.selectPaymentMethod);

  if (!isOpen) return null;

  const handleSelect = (ch: PaymentChannelOption) => {
    selectPaymentMethod(ch.methodKey);
    if (onSelectChannel) {
      onSelectChannel(ch.id);
    }
  };

  const handleProceed = () => {
    if (selectedChannelId === "channel-visa" || selectedChannelId === "channel-mastercard") {
      router.push(`/qr/${tableParam}/bayar/card` as Route);
    } else if (selectedChannelId === "channel-ewallet") {
      router.push(`/qr/${tableParam}/bayar/ewallet` as Route);
    } else if (selectedChannelId === "channel-cash") {
      router.push(`/qr/${tableParam}/bayar/cash` as Route);
    } else {
      router.push(`/qr/${tableParam}/bayar` as Route);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      {/* Dimmed backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Main Drawer Sheet */}
      <div className="relative z-10 mx-auto w-full max-w-md animate-in rounded-t-[28px] bg-white px-4 pt-3 pb-8 shadow-[0_-16px_40px_rgba(0,0,0,0.35)] duration-250 ease-out slide-in-from-bottom">
        {/* Top Grab Handle */}
        <div className="flex justify-center pb-2">
          <div className="h-1 w-10 rounded-full bg-[#D4D4D8]" />
        </div>

        {/* Header Row: Title & Close (X) */}
        <div className="flex items-center justify-between pt-1 pb-3">
          <h2 className="text-[17px] font-semibold text-[#09090B]">Pilih Metode Pembayaran</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full bg-[#F4F4F5] text-zinc-600 transition-colors hover:bg-zinc-200 active:scale-90"
            aria-label="Tutup pilihan pembayaran"
          >
            <X className="size-4 text-[#09090B]" />
          </button>
        </div>

        {/* 5 Payment Channel Rows */}
        <div className="space-y-2.5 pt-1">
          {PAYMENT_CHANNELS.map((ch) => {
            const isSelected = selectedChannelId === ch.id;

            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleSelect(ch)}
                className={`flex h-[62px] w-full items-center justify-between rounded-[16px] px-3.5 text-left transition-all active:scale-[0.99] ${
                  isSelected
                    ? "border-specular-status bg-gradient-to-r from-amber-50/40 to-white shadow-2xs [--specular-color:#F59E0B]"
                    : "border-specular-neutral bg-white hover:bg-zinc-50"
                }`}
              >
                {/* Left: Avatar Icon Badge + Text Meta */}
                <div className="flex min-w-0 items-center gap-3 pr-2">
                  {/* Avatar Icon Badge */}
                  <div className="border-specular-neutral flex size-[44px] shrink-0 items-center justify-center rounded-full bg-[#FAFAFA]">
                    {ch.type === "qris" ? (
                      <span className="font-mono text-[11px] font-semibold tracking-tighter text-[#09090B]">
                        QRIS
                      </span>
                    ) : ch.type === "visa" ? (
                      <span className="font-sans text-[13px] font-semibold tracking-wider text-[#1A1F71] italic">
                        VISA
                      </span>
                    ) : ch.type === "mastercard" ? (
                      <div className="flex items-center -space-x-2">
                        <div className="size-4 rounded-full bg-[#EB001B]" />
                        <div className="size-4 rounded-full bg-[#F79E1B]/90" />
                      </div>
                    ) : ch.type === "ewallet" ? (
                      <Wallet className="size-5 text-[#09090B]" />
                    ) : (
                      <Store className="size-5 text-[#09090B]" />
                    )}
                  </div>

                  {/* Text Meta Stack */}
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-[14px] font-semibold text-[#09090B]">
                      {ch.title}
                    </span>
                    <span className="mt-0.5 truncate text-[12px] text-[#71717A]">
                      {ch.type === "cash"
                        ? `Tunjukkan nomor Meja ${tableParam} ke kasir`
                        : ch.subtitle}
                    </span>
                  </div>
                </div>

                {/* Right: Chevron right */}
                <ChevronRight
                  className={`size-4 shrink-0 transition-colors ${
                    isSelected ? "text-[#F59E0B]" : "text-zinc-500"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Bottom CTA Button: Lanjutkan Pembayaran */}
        <div className="pt-4">
          <button
            type="button"
            onClick={handleProceed}
            className="border-specular-status flex h-[46px] w-full items-center justify-center gap-2 rounded-[14px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] text-[14.5px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-98"
          >
            <CreditCard className="size-4 text-white" />
            <span>Lanjutkan Pembayaran</span>
          </button>
        </div>
      </div>
    </div>
  );
}
