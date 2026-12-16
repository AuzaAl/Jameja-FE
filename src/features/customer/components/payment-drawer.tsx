"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { X, ChevronRight, ArrowRight } from "lucide-react";

import { PaymentMethodBrandBadge } from "@/components/shared/payment-brand-logos";
import { useQrRoute } from "@/features/customer/qr-context";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import type { CustomerPaymentMethod } from "@/features/customer/types";

export interface PaymentChannelOption {
  id: string;
  methodKey: CustomerPaymentMethod;
  title: string;
  subtitle: string;
  type: "qris" | "card" | "ewallet" | "cash";
}

export const PAYMENT_CHANNELS: PaymentChannelOption[] = [
  {
    id: "channel-qris",
    methodKey: "qris",
    title: "QRIS (BCA, GoPay, OVO, ShopeePay)",
    subtitle: "Scan langsung dari m-Banking atau E-Wallet",
    type: "qris",
  },
  {
    id: "channel-card",
    methodKey: "card",
    title: "Kartu Debit / Kredit (EDC)",
    subtitle: "BCA, Mandiri, BRI, BNI, Visa, Mastercard",
    type: "card",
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
    subtitle: "Tunjukkan nomor meja ke kasir",
    type: "cash",
  },
];

interface PaymentDrawerProps {
  tableParam: string;
  tableCode?: string;
  enabledMethods?: string[];
  isOpen: boolean;
  onClose: () => void;
  selectedChannelId?: string;
  onSelectChannel?: (channelId: string) => void;
}

export function PaymentDrawer({
  tableParam,
  tableCode,
  enabledMethods,
  isOpen,
  onClose,
  selectedChannelId = "channel-qris",
  onSelectChannel,
}: PaymentDrawerProps) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableParam);
  const selectPaymentMethod = useCustomerStore((s) => s.selectPaymentMethod);

  const visibleChannels = useMemo(() => {
    if (!enabledMethods || enabledMethods.length === 0) return PAYMENT_CHANNELS;
    const allowed = new Set(enabledMethods);
    const filtered = PAYMENT_CHANNELS.filter((ch) => allowed.has(ch.methodKey));
    return filtered.length > 0 ? filtered : PAYMENT_CHANNELS;
  }, [enabledMethods]);

  if (!isOpen) return null;

  const displayTable = tableCode ?? qrRoute.tableCode;
  const currentChannel =
    visibleChannels.find((ch) => ch.id === selectedChannelId) ?? visibleChannels[0];

  const handleSelect = (ch: PaymentChannelOption) => {
    selectPaymentMethod(ch.methodKey);
    onSelectChannel?.(ch.id);
  };

  const handleProceed = () => {
    if (currentChannel.methodKey === "card") {
      router.push(qrRoute.buildPath("bayar/card") as Route);
    } else if (currentChannel.methodKey === "ewallet") {
      router.push(qrRoute.buildPath("bayar/ewallet") as Route);
    } else if (currentChannel.methodKey === "cash") {
      router.push(qrRoute.buildPath("bayar/cash") as Route);
    } else {
      router.push(qrRoute.buildPath("bayar") as Route);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-md animate-in rounded-t-[28px] bg-white px-4 pt-3 pb-8 shadow-[0_-16px_40px_rgba(0,0,0,0.35)] duration-250 ease-out slide-in-from-bottom">
        <div className="flex justify-center pb-2">
          <div className="h-1 w-10 rounded-full bg-[#D4D4D8]" />
        </div>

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

        <div className="space-y-2.5 pt-1">
          {visibleChannels.map((ch) => {
            const isSelected = currentChannel.id === ch.id;

            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleSelect(ch)}
                className={`flex min-h-[62px] w-full items-center justify-between rounded-[16px] bg-white px-3.5 py-2.5 text-left transition-all active:scale-[0.99] ${
                  isSelected
                    ? "border-specular-status shadow-2xs ring-1 ring-[#F59E0B]/40 [--specular-color:#F59E0B]"
                    : "border-specular-neutral hover:bg-zinc-50"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3 pr-2">
                  <PaymentMethodBrandBadge
                    kind={ch.type}
                    size="md"
                    cashStyle="mascot"
                    className="h-10 w-13 rounded-xl"
                  />

                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-[14px] font-semibold text-[#09090B]">
                      {ch.title}
                    </span>
                    <span className="mt-0.5 truncate text-[12px] text-[#71717A]">
                      {ch.type === "cash"
                        ? `Tunjukkan nomor Meja ${displayTable} ke kasir`
                        : ch.subtitle}
                    </span>
                  </div>
                </div>

                <ChevronRight
                  className={`size-4 shrink-0 transition-colors ${
                    isSelected ? "text-[#F59E0B]" : "text-zinc-500"
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="pt-4">
          <button
            type="button"
            onClick={handleProceed}
            className="border-specular-status flex h-[46px] w-full items-center justify-center gap-2 rounded-[14px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] text-[14.5px] font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-98"
          >
            <span>Lanjutkan Pembayaran</span>
            <ArrowRight className="size-4 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}
