"use client";

import { useState } from "react";
import Image from "next/image";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { ChevronLeft, ArrowRight, Info } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { Separator } from "@/components/ui/separator";
import { requestQrBill } from "@/features/customer/api";
import { QrPaidTransitionOverlay } from "@/features/customer/components/qr-paid-transition-overlay";
import { useQrRoute } from "@/features/customer/qr-context";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";
import { calculateCustomerBillTotals } from "@/features/customer/utils/bill-calculation";
import { toApiError } from "@/lib/api-client";

interface EwalletProvider {
  id: string;
  name: string;
  logo: string;
  description: string;
}

const EWALLET_PROVIDERS: EwalletProvider[] = [
  {
    id: "gopay",
    name: "GoPay",
    logo: "/images/brands/gopay.png",
    description: "Bayar via aplikasi Gojek / GoPay",
  },
  {
    id: "ovo",
    name: "OVO",
    logo: "/images/brands/ovo.png",
    description: "Bayar via saldo OVO Cash",
  },
  {
    id: "dana",
    name: "DANA",
    logo: "/images/brands/dana.png",
    description: "Bayar via saldo DANA",
  },
  {
    id: "shopeepay",
    name: "ShopeePay",
    logo: "/images/brands/shopeepay.png",
    description: "Bayar via saldo ShopeePay",
  },
];

export interface EwalletPaymentViewProps {
  tableId: string;
}

export function EwalletPaymentView({ tableId }: EwalletPaymentViewProps) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableId);
  const { cart, batches, activeVoucher } = useCustomerStore();

  const [selectedWalletId, setSelectedWalletId] = useState<string>("gopay");

  const { sessionQuery } = useQrSessionGuard(qrRoute.token, {
    refetchInterval: 4_000,
  });

  const serverSession = sessionQuery.data?.session ?? null;
  const isPaid = serverSession?.payment_status === "paid";
  const settings = sessionQuery.data?.settings ?? qrRoute.settings ?? null;
  const tableCode = sessionQuery.data?.table.code ?? qrRoute.tableCode;

  const { grandTotal: fallbackTotal, totalItemsCount } = calculateCustomerBillTotals({
    cart,
    batches,
    activeVoucher,
    settings,
  });
  const grandTotal = serverSession
    ? serverSession.remaining_amount > 0
      ? serverSession.remaining_amount
      : serverSession.total_amount
    : fallbackTotal;
  const itemCount = serverSession?.items?.length ?? totalItemsCount;

  const selectedWallet =
    EWALLET_PROVIDERS.find((w) => w.id === selectedWalletId) || EWALLET_PROVIDERS[0];

  const ewalletMutation = useMutation({
    mutationFn: () => {
      if (isPaid) {
        return Promise.reject(new Error("Tagihan meja ini sudah lunas."));
      }
      return requestQrBill(
        qrRoute.token,
        `Tamu memilih pembayaran E-Wallet (${selectedWallet.name})`,
      );
    },
    onSuccess: () => {
      toast.success(`Permintaan bayar ${selectedWallet.name} dikirim ke kasir!`, {
        description: `Kasir akan memproses pembayaran ${selectedWallet.name} untuk Meja ${tableCode}.`,
      });
      router.push(qrRoute.buildPath("bill") as Route);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const isProcessing = ewalletMutation.isPending;

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B] antialiased">
      <header className="relative flex h-14 items-center justify-between bg-white px-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </button>
        <h1 className="text-[16.5px] font-semibold text-[#09090B]">Bayar E-Wallet</h1>
        <div className="size-9" />
      </header>

      <main className="flex-1 space-y-3.5 px-4 pt-3">
        <div className="border-specular-neutral rounded-[16px] bg-white p-4 shadow-2xs">
          <span className="mb-2.5 block text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
            PILIH APLIKASI E-WALLET
          </span>

          <div className="space-y-2.5">
            {EWALLET_PROVIDERS.map((provider) => {
              const isSelected = provider.id === selectedWalletId;
              return (
                <button
                  key={provider.id}
                  type="button"
                  onClick={() => setSelectedWalletId(provider.id)}
                  className={`flex w-full items-center justify-between rounded-xl bg-white p-3 text-left transition-all ${
                    isSelected
                      ? "border-specular-status shadow-2xs ring-1 ring-[#F59E0B]/40 [--specular-color:#F59E0B]"
                      : "border-specular-neutral hover:bg-zinc-50/50 active:scale-99"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="border-specular-neutral relative flex h-9 w-12 shrink-0 items-center justify-center rounded-lg bg-white px-1.5 py-1 shadow-2xs">
                      <div className="relative h-full w-full">
                        <Image
                          src={provider.logo}
                          alt={provider.name}
                          fill
                          sizes="48px"
                          className="object-contain"
                        />
                      </div>
                    </div>

                    <div className="min-w-0">
                      <h2 className="truncate text-[13px] font-semibold text-[#09090B]">
                        {provider.name}
                      </h2>
                      <p className="mt-0.5 truncate text-[11.5px] text-[#71717A]">
                        {provider.description}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`flex size-5 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isSelected ? "border-2 border-[#F59E0B]" : "border border-zinc-300"
                    }`}
                  >
                    {isSelected && <div className="size-2.5 rounded-full bg-[#F59E0B]" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-specular-neutral space-y-3 rounded-[16px] bg-white p-4 shadow-2xs">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 size-4 shrink-0 text-[#52525B]" />
            <p className="text-[12px] leading-relaxed text-[#52525B]">
              Setelah konfirmasi, kasir akan memproses tagihan Meja{" "}
              <span className="font-semibold text-[#09090B]">{tableCode}</span> via{" "}
              <span className="font-semibold text-[#09090B]">{selectedWallet.name}</span>. Untuk
              bayar mandiri langsung dari HP, gunakan metode QRIS.
            </p>
          </div>

          <Separator className="bg-[#F4F4F5]" />

          <div className="space-y-2 text-[12.5px]">
            <div className="flex items-center justify-between">
              <span className="text-[#71717A]">Total Item ({itemCount} Menu)</span>
              <span className="text-[#09090B] tabular-nums">
                Rp {grandTotal.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex items-center justify-between pt-1 text-[13px]">
              <span className="font-semibold text-[#09090B]">Total Pembayaran</span>
              <span className="font-semibold text-[#09090B] tabular-nums">
                Rp {grandTotal.toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        </div>
      </main>

      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex min-h-[62px] w-full items-center justify-between gap-2 rounded-[16px] bg-white px-4 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <div className="flex min-w-0 flex-col">
            <span className="text-[11px] text-[#71717A]">Total Tagihan</span>
            <span className="truncate text-[17px] font-semibold text-[#09090B] tabular-nums">
              Rp {grandTotal.toLocaleString("id-ID")}
            </span>
          </div>

          <button
            type="button"
            disabled={isProcessing}
            onClick={() => ewalletMutation.mutate()}
            className="border-specular-status flex h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-4 text-[13.5px] font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-95 disabled:opacity-70"
          >
            <span>Bayar {selectedWallet.name}</span>
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>

      <QrPaidTransitionOverlay
        isVisible={isPaid}
        amountRp={serverSession?.total_amount ?? grandTotal}
        redirectHref={qrRoute.buildPath("bayar/success")}
      />
    </div>
  );
}
