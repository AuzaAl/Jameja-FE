"use client";

import Link from "next/link";
import type { Route } from "next";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Bell, Banknote } from "lucide-react";
import { toast } from "sonner";

import { AmberButton } from "@/features/customer/components/amber-button";
import { HairlineDivider } from "@/features/customer/components/hairline-divider";
import { useCustomerStore } from "@/features/customer/store/customer-store";

export default function CashPaymentPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  const { getConsolidatedGrandTotal, markAsPaid } = useCustomerStore();
  const grandTotal = getConsolidatedGrandTotal() > 0 ? getConsolidatedGrandTotal() : 183000;

  const handleDoneAtCashier = () => {
    markAsPaid();
    toast.success("Pembayaran kasir terkonfirmasi!");
    router.push(`/qr/${tableParam}/bayar/success` as Route);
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
            <h1 className="text-[16px] font-semibold text-[#09090B]">Bayar Tunai di Kasir</h1>
            <p className="text-[11px] text-zinc-500">Tunjukkan barcode ini ke staf kasir</p>
          </div>
        </div>

        <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#78350F]">
          Meja {tableParam}
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 space-y-4 px-4 py-4">
        {/* Barcode & Code Presentation Card */}
        <div className="space-y-3 rounded-2xl border border-zinc-200/80 bg-white p-5 text-center shadow-[0_4px_16px_rgba(0,0,0,0.03)]">
          <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
            Barcode Tagihan Kasir POS:
          </span>

          {/* Barcode Graphic Frame */}
          <div className="mx-auto flex h-28 w-full max-w-xs flex-col items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 p-3 shadow-inner">
            {/* Realistic Barcode Stripes */}
            <div className="flex h-14 w-full items-end justify-center gap-1">
              {[3, 1, 4, 2, 1, 3, 2, 4, 1, 2, 3, 1, 4, 2, 1, 3, 2, 4, 2, 1, 3, 4, 1, 2].map(
                (w, idx) => (
                  <span key={idx} style={{ width: `${w * 2}px` }} className="h-full bg-[#09090B]" />
                ),
              )}
            </div>
            <span className="mt-2 font-mono text-[16px] font-semibold tracking-widest text-[#09090B]">
              JAM-{tableParam}-9821
            </span>
          </div>

          <HairlineDivider />

          <div className="flex items-baseline justify-between pt-1">
            <span className="text-[13px] text-zinc-600">Total Nominal Tunai</span>
            <span className="font-mono text-[20px] font-semibold text-[#09090B]">
              Rp {grandTotal.toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        {/* Steps Guide */}
        <div className="space-y-2.5 rounded-2xl border border-zinc-200/80 bg-white p-4 text-[12.5px] shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <h3 className="font-semibold text-[#09090B]">PANDUAN PEMBAYARAN KASIR:</h3>
          <ol className="list-decimal space-y-1.5 pl-4 text-zinc-600">
            <li>Kunjungi meja kasir depan JaMeja Coffee & Eatery.</li>
            <li>Tunjukkan barcode di atas untuk dipindai scanner optik kasir.</li>
            <li>Bayar dengan uang pecahan pas atau uang tunai Anda.</li>
            <li>Staf kasir akan mencetak struk resmi dan menyelesaikan pesanan meja.</li>
          </ol>
        </div>

        {/* Cash Notice Strip */}
        <div className="flex items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50 p-3 text-[12px] text-blue-800">
          <Banknote className="size-4 shrink-0 text-blue-600" />
          <span>Kasir menerima pecahan uang tunai & menyediakan uang kembalian pas.</span>
        </div>
      </main>

      {/* Sticky Bottom Dock */}
      <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-zinc-200/80 bg-white/95 px-4 pt-3 pb-5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md">
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href={`/qr/${tableParam}/panggil` as Route}
            className="flex h-12 items-center justify-center gap-1.5 rounded-xl border border-zinc-200/80 bg-white text-[13px] font-semibold text-[#09090B] shadow-2xs hover:bg-zinc-50 active:scale-95"
          >
            <Bell className="size-4 text-[#F59E0B]" />
            <span>Panggil Waiter</span>
          </Link>

          <AmberButton onClick={handleDoneAtCashier}>Saya di Kasir</AmberButton>
        </div>
      </div>
    </div>
  );
}
