"use client";

import { useState } from "react";
import Image from "next/image";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { ChevronLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { Separator } from "@/components/ui/separator";
import { fetchQrSession, requestQrBill } from "@/features/customer/api";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { calculateCustomerBillTotals } from "@/features/customer/utils/bill-calculation";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";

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
    description: "Buka aplikasi Gojek / GoPay instan",
  },
  {
    id: "ovo",
    name: "OVO",
    logo: "/images/brands/ovo.png",
    description: "Konfirmasi notifikasi pada aplikasi OVO",
  },
  {
    id: "dana",
    name: "DANA",
    logo: "/images/brands/dana.png",
    description: "DANA Balance & Direct Debit",
  },
  {
    id: "shopeepay",
    name: "ShopeePay",
    logo: "/images/brands/shopeepay.png",
    description: "Dapat menggunakan saldo & Koin Shopee",
  },
];

export interface EwalletPaymentViewProps {
  tableId: string;
}

export function EwalletPaymentView({ tableId }: EwalletPaymentViewProps) {
  const router = useRouter();
  const { cart, batches, activeVoucher } = useCustomerStore();

  const [selectedWalletId, setSelectedWalletId] = useState<string>("gopay");

  const sessionQuery = useQuery({
    queryKey: queryKeys.tableSession.byQrToken(tableId),
    queryFn: () => fetchQrSession(tableId),
    retry: false,
  });

  const { grandTotal: fallbackTotal, totalItemsCount } = calculateCustomerBillTotals({
    cart,
    batches,
    activeVoucher,
  });
  const grandTotal = sessionQuery.data?.session?.total_amount ?? fallbackTotal;

  const selectedWallet =
    EWALLET_PROVIDERS.find((w) => w.id === selectedWalletId) || EWALLET_PROVIDERS[0];

  const ewalletMutation = useMutation({
    mutationFn: () =>
      requestQrBill(tableId, `Tamu memilih pembayaran E-Wallet (${selectedWallet.name})`),
    onSuccess: () => {
      toast.success(`Permintaan bayar ${selectedWallet.name} dikirim ke kasir!`, {
        description: "Kasir segera memproses pembayaran E-Wallet Anda.",
      });
      router.push(`/qr/${encodeURIComponent(tableId)}/bill` as Route);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const isProcessing = ewalletMutation.isPending;

  const handlePayEwallet = () => {
    ewalletMutation.mutate();
  };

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
                  className={`flex w-full items-center justify-between rounded-xl p-3 text-left transition-all ${
                    isSelected
                      ? "border-specular-status bg-[#FFFDF5] shadow-2xs [--specular-color:#F59E0B]"
                      : "border-specular-neutral bg-white hover:bg-zinc-50/50 active:scale-99"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="border-specular-neutral relative flex size-10 shrink-0 items-center justify-center rounded-lg bg-white p-1 shadow-2xs">
                      <div className="relative h-full w-full">
                        <Image
                          src={provider.logo}
                          alt={provider.name}
                          fill
                          className="object-contain"
                        />
                      </div>
                    </div>

                    <div>
                      <h2 className="text-[13px] font-semibold text-[#09090B]">{provider.name}</h2>
                      <p className="mt-0.5 text-[11.5px] text-[#71717A]">{provider.description}</p>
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
          <div className="border-specular-status flex items-start gap-2.5 rounded-xl bg-[#ECFDF5] p-3 [--specular-color:#10B981]">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#059669]" />
            <div>
              <h3 className="text-[12.5px] font-semibold text-[#065F46]">
                Verifikasi Otomatis Tanpa Upload Bukti
              </h3>
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#047857]">
                Pesanan Meja {tableId} otomatis lunas seketika setelah PIN diverifikasi.
              </p>
            </div>
          </div>

          <Separator className="bg-[#F4F4F5]" />

          <div className="space-y-2 text-[12.5px]">
            <div className="flex items-center justify-between">
              <span className="text-[#71717A]">Subtotal Tagihan ({totalItemsCount} Menu)</span>
              <span className="font-mono text-[#09090B] tabular-nums">
                Rp {grandTotal.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#71717A]">Biaya Layanan E-Wallet</span>
              <span className="font-semibold text-[#059669]">Gratis (0%)</span>
            </div>
            <Separator className="my-1 bg-[#F4F4F5]" />
            <div className="flex items-center justify-between pt-1 text-[13px]">
              <span className="font-semibold text-[#09090B]">Total Pembayaran</span>
              <span className="font-mono font-semibold text-[#09090B] tabular-nums">
                Rp {grandTotal.toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        </div>
      </main>

      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex h-[62px] w-full items-center justify-between rounded-[16px] bg-white px-4 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <div className="flex flex-col">
            <span className="text-[11.5px] text-[#71717A]">Total Tagihan</span>
            <span className="font-mono text-[18px] font-semibold text-[#09090B] tabular-nums">
              Rp {grandTotal.toLocaleString("id-ID")}
            </span>
          </div>

          <button
            type="button"
            disabled={isProcessing}
            onClick={handlePayEwallet}
            className="border-specular-status flex h-[44px] items-center justify-center gap-1.5 rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-4.5 text-[14px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-95 disabled:opacity-70"
          >
            <span>Buka {selectedWallet.name} &amp; Bayar</span>
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
