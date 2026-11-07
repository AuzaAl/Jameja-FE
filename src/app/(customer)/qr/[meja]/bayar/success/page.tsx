"use client";

import Link from "next/link";
import type { Route } from "next";
import { useParams } from "next/navigation";
import { CheckCircle2, Download, ChefHat, ArrowRight } from "lucide-react";
import { toast } from "sonner";

import { AmberButton } from "@/features/customer/components/amber-button";
import { HairlineDivider } from "@/features/customer/components/hairline-divider";
import { useCustomerStore } from "@/features/customer/store/customer-store";

export default function PaymentSuccessPage() {
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  const { getConsolidatedGrandTotal } = useCustomerStore();
  const grandTotal = getConsolidatedGrandTotal() > 0 ? getConsolidatedGrandTotal() : 183000;

  const handleDownloadReceipt = () => {
    toast.success("E-Struk PDF berhasil diunduh!", {
      description: "Tersimpan sebagai INV-20261106-042.pdf",
    });
  };

  return (
    <div className="flex min-h-dvh flex-col bg-white px-4 py-8">
      {/* Top Close / Back Link */}
      <div className="flex justify-end">
        <Link
          href={`/qr/${tableParam}/status` as Route}
          className="rounded-full bg-zinc-100 p-2 text-zinc-500 transition-colors hover:text-black"
          aria-label="Tutup"
        >
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {/* Main Center Content */}
      <main className="flex flex-1 flex-col items-center justify-center text-center">
        {/* Emerald Success Badge */}
        <div className="flex size-20 animate-in items-center justify-center rounded-full bg-[#ECFDF5] text-[#10B981] shadow-inner ring-8 ring-[#ECFDF5]/60 duration-300 zoom-in-75">
          <CheckCircle2 className="size-11" />
        </div>

        {/* Title Stack */}
        <h1 className="mt-5 text-[20px] font-semibold tracking-tight text-[#09090B]">
          Pembayaran Berhasil!
        </h1>
        <div className="mt-1 font-mono text-[24px] font-semibold text-[#09090B]">
          Rp {grandTotal.toLocaleString("id-ID")}
        </div>
        <p className="mt-0.5 text-[12px] text-zinc-500">Meja {tableParam} · Tagihan LUNAS</p>

        <HairlineDivider className="my-6 max-w-xs" />

        {/* Transaction Metadata Box */}
        <div className="w-full max-w-sm space-y-2 rounded-2xl border border-zinc-200/60 bg-[#F4F4F5] p-4 text-left text-[12.5px]">
          <div className="flex items-center justify-between">
            <span className="text-zinc-500">No. Invoice</span>
            <span className="font-mono font-semibold text-[#09090B]">INV-20261106-042</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-500">Waktu Bayar</span>
            <span className="font-mono text-zinc-700">06 Nov 2026, 13:42 WIB</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-500">Kanal Bayar</span>
            <span className="font-semibold text-zinc-800">QRIS Mandiri BCA</span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-zinc-500">Status Transaksi</span>
            <span className="inline-flex items-center gap-1 rounded bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#047857]">
              <CheckCircle2 className="size-3" />
              LUNAS
            </span>
          </div>
        </div>
      </main>

      {/* Sticky Bottom Action Box */}
      <div className="mx-auto w-full max-w-sm space-y-2.5 pt-4">
        <Link href={`/qr/${tableParam}/status` as Route} className="block w-full">
          <AmberButton icon={<ChefHat className="size-4" />}>
            Lihat Status Pesanan Dapur
          </AmberButton>
        </Link>

        <button
          type="button"
          onClick={handleDownloadReceipt}
          className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white text-[13px] font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 active:scale-98"
        >
          <Download className="size-4 text-zinc-500" />
          <span>Unduh E-Struk / Bukti Bayar PDF</span>
        </button>
      </div>
    </div>
  );
}
