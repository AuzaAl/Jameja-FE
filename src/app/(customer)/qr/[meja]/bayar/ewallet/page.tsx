"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, ExternalLink, ShieldCheck, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { AmberButton } from "@/features/customer/components/amber-button";
import { useCustomerStore } from "@/features/customer/store/customer-store";

const EWALLETS = [
  { id: "gopay", name: "GoPay", color: "#00AED6", note: "Buka aplikasi Gojek / GoPay" },
  { id: "ovo", name: "OVO", color: "#4C3494", note: "Buka aplikasi OVO" },
  { id: "dana", name: "DANA", color: "#118EEA", note: "Buka aplikasi DANA Indonesia" },
  { id: "shopee", name: "ShopeePay", color: "#EE4D2D", note: "Buka aplikasi Shopee" },
];

export default function EwalletPaymentPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  const { getConsolidatedGrandTotal, markAsPaid } = useCustomerStore();
  const grandTotal = getConsolidatedGrandTotal() > 0 ? getConsolidatedGrandTotal() : 183000;

  const [selectedWallet, setSelectedWallet] = useState<string>("gopay");
  const [isOpening, setIsOpening] = useState<boolean>(false);

  const activeProvider = EWALLETS.find((w) => w.id === selectedWallet) || EWALLETS[0];

  const handleOpenApp = () => {
    setIsOpening(true);
    toast.info(`Membuka aplikasi ${activeProvider.name}...`);

    // Simulate returning successfully after external app payment
    setTimeout(() => {
      markAsPaid();
      setIsOpening(false);
      router.push(`/qr/${tableParam}/bayar/success` as Route);
    }, 1500);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA] pb-28">
      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200/80 bg-white px-4 py-3 shadow-2xs">
        <div className="flex items-center gap-3">
          <Link
            href={`/qr/${tableParam}/bill` as Route}
            className="flex size-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 active:scale-95"
            aria-label="Kembali ke Tagihan"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div>
            <h1 className="text-[16px] font-semibold text-[#09090B]">Bayar E-Wallet</h1>
            <p className="text-[11px] text-zinc-500">Deep link langsung ke aplikasi</p>
          </div>
        </div>

        <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#78350F]">
          Meja {tableParam}
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 space-y-4 px-4 py-4">
        {/* Total Amount Card */}
        <div className="space-y-1 rounded-2xl border border-zinc-200/80 bg-white p-4 text-center shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <span className="text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
            Total Tagihan Meja {tableParam}
          </span>
          <div className="font-mono text-[22px] font-semibold text-[#09090B]">
            Rp {grandTotal.toLocaleString("id-ID")}
          </div>
        </div>

        {/* E-Wallet Selection List */}
        <div className="space-y-2">
          <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
            PILIH APLIKASI E-WALLET:
          </span>

          <div className="space-y-2">
            {EWALLETS.map((wallet) => {
              const isSelected = selectedWallet === wallet.id;
              return (
                <button
                  key={wallet.id}
                  type="button"
                  onClick={() => setSelectedWallet(wallet.id)}
                  className={`flex w-full items-center justify-between rounded-xl p-3.5 text-left transition-all active:scale-98 ${
                    isSelected
                      ? "border border-[#F59E0B] bg-[#FFFBEB] ring-1 ring-[#F59E0B]/30"
                      : "border border-zinc-200/80 bg-white hover:border-zinc-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      style={{ backgroundColor: wallet.color }}
                      className="flex size-10 items-center justify-center rounded-xl text-xs font-semibold text-white shadow-2xs"
                    >
                      {wallet.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <span className="text-[14px] font-semibold text-[#09090B]">
                        {wallet.name}
                      </span>
                      <p className="text-[11.5px] text-zinc-500">{wallet.note}</p>
                    </div>
                  </div>

                  <div
                    className={`flex size-5 items-center justify-center rounded-full border ${
                      isSelected
                        ? "border-[#F59E0B] bg-[#F59E0B] text-white"
                        : "border-zinc-300 bg-white"
                    }`}
                  >
                    {isSelected && <Check className="size-3" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Auto Sync Strip */}
        <div className="flex items-center gap-2.5 rounded-xl border border-zinc-200/80 bg-white p-3 text-[12px] text-zinc-600 shadow-2xs">
          <ShieldCheck className="size-4 shrink-0 text-[#10B981]" />
          <span>Status tagihan otomatis terupdate lunas setelah konfirmasi PIN di aplikasi.</span>
        </div>
      </main>

      {/* Sticky Bottom Dock */}
      <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-zinc-200/80 bg-white/95 px-4 pt-3 pb-5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md">
        <AmberButton
          onClick={handleOpenApp}
          disabled={isOpening}
          icon={
            isOpening ? (
              <RefreshCw className="size-4 animate-spin" />
            ) : (
              <ExternalLink className="size-4" />
            )
          }
        >
          {isOpening ? `Membuka ${activeProvider.name}...` : `Buka ${activeProvider.name} & Bayar`}
        </AmberButton>
      </div>
    </div>
  );
}
