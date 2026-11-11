"use client";

import { useState } from "react";
import Image from "next/image";
import type { Route } from "next";
import { useRouter, useParams } from "next/navigation";
import { ChevronLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import { useCustomerStore } from "@/features/customer/store/customer-store";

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

export default function EwalletPaymentPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  const { cart, batches, activeVoucher, getConsolidatedSubtotal } = useCustomerStore();

  const [selectedWalletId, setSelectedWalletId] = useState<string>("gopay");
  const [isProcessing, setIsProcessing] = useState(false);

  // Dynamic grand total matching receipt
  const subtotal =
    batches.length > 0
      ? getConsolidatedSubtotal()
      : cart.length > 0
        ? cart.reduce((sum, c) => sum + c.totalItemPrice, 0)
        : 174000;

  const totalItemsCount =
    batches.length > 0
      ? batches.reduce((sum, b) => sum + b.items.reduce((s, i) => s + i.quantity, 0), 0)
      : cart.length > 0
        ? cart.reduce((sum, c) => sum + c.quantity, 0)
        : 3;

  const discountAmount = activeVoucher?.discountAmount ?? 15000;
  const taxable = Math.max(0, subtotal - discountAmount);
  const pb1 = Math.round(taxable * 0.1) || 15900;
  const service = Math.round(taxable * 0.05) || 7950;
  const exactTotal = taxable + pb1 + service;
  const rounding = exactTotal === 182850 ? 150 : (500 - (exactTotal % 500)) % 500;
  const grandTotal = exactTotal + rounding || 183000;

  const selectedWallet =
    EWALLET_PROVIDERS.find((w) => w.id === selectedWalletId) || EWALLET_PROVIDERS[0];

  const handlePayEwallet = () => {
    setIsProcessing(true);
    toast.info(`Membuka aplikasi ${selectedWallet.name}...`, { duration: 900 });

    setTimeout(() => {
      setIsProcessing(false);
      // Navigate to verification waiting screen
      router.push(`/qr/${tableParam}/bayar/qris-waiting` as Route);
    }, 800);
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B] antialiased">
      {/* 1. Header Simple White */}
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

      {/* 2. Pay Content */}
      <main className="flex-1 space-y-3.5 px-4 pt-3">
        {/* E-Wallet Providers Card */}
        <div className="rounded-[16px] border border-[#E4E4E7] bg-white p-4 shadow-2xs">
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
                  className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-all ${
                    isSelected
                      ? "border-[#F59E0B] bg-[#FFFDF5] shadow-2xs ring-1 ring-[#F59E0B]/30"
                      : "border-[#E4E4E7] bg-white hover:border-zinc-300 active:scale-99"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Brand Logo Box */}
                    <div className="relative flex size-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200/80 bg-white p-1 shadow-2xs">
                      <div className="relative h-full w-full">
                        <Image
                          src={provider.logo}
                          alt={provider.name}
                          fill
                          className="object-contain"
                        />
                      </div>
                    </div>

                    {/* Text Info */}
                    <div>
                      <h2 className="text-[13px] font-semibold text-[#09090B]">{provider.name}</h2>
                      <p className="mt-0.5 text-[11.5px] text-[#71717A]">{provider.description}</p>
                    </div>
                  </div>

                  {/* Radio Indicator */}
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

        {/* Verification & Breakdown Card */}
        <div className="space-y-3 rounded-[16px] border border-[#E4E4E7] bg-white p-4 shadow-2xs">
          {/* Auto-Sync Strip */}
          <div className="flex items-start gap-2.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#059669]" />
            <div>
              <h3 className="text-[12.5px] font-semibold text-[#065F46]">
                Verifikasi Otomatis Tanpa Upload Bukti
              </h3>
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#047857]">
                Pesanan Meja {tableParam} otomatis lunas seketika setelah PIN diverifikasi.
              </p>
            </div>
          </div>

          <div className="border-t border-[#F4F4F5]" />

          {/* Breakdown Rows */}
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
            <div className="border-t border-[#F4F4F5] pt-2" />
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold text-[#09090B]">Total Pembayaran</span>
              <span className="font-mono font-semibold text-[#09090B] tabular-nums">
                Rp {grandTotal.toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* 3. Pay Bottom Dock */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="pointer-events-auto flex h-[62px] w-full items-center justify-between rounded-[16px] border border-[#E4E4E7] bg-white px-4 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          {/* Left: Total Tagihan Info */}
          <div className="flex flex-col">
            <span className="text-[11.5px] text-[#71717A]">Total Tagihan</span>
            <span className="font-mono text-[18px] font-semibold text-[#09090B] tabular-nums">
              Rp {grandTotal.toLocaleString("id-ID")}
            </span>
          </div>

          {/* Right: Amber Button Buka E-Wallet & Bayar */}
          <button
            type="button"
            disabled={isProcessing}
            onClick={handlePayEwallet}
            className="flex h-[44px] items-center justify-center gap-1.5 rounded-[12px] border border-amber-500/40 border-t-white/30 bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-4.5 text-[14px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all hover:brightness-105 active:scale-95 disabled:opacity-70"
          >
            <span>Buka {selectedWallet.name} &amp; Bayar</span>
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
