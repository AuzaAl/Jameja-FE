"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CreditCard, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";

import { AmberButton } from "@/features/customer/components/amber-button";
import { HairlineDivider } from "@/features/customer/components/hairline-divider";
import { useCustomerStore } from "@/features/customer/store/customer-store";

export default function CardEdcPaymentPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  const { getConsolidatedGrandTotal, callWaiter, markAsPaid } = useCustomerStore();
  const grandTotal = getConsolidatedGrandTotal() > 0 ? getConsolidatedGrandTotal() : 183000;

  const [isRequested, setIsRequested] = useState(false);

  const handleRequestEdc = () => {
    callWaiter("Membawa Mesin EDC Kartu Debit/Kredit");
    setIsRequested(true);
    toast.success("Permintaan Mesin EDC Terkirim!", {
      description: "Pelayan segera membawakan mesin EDC ke Meja " + tableParam,
    });
  };

  const handlePaymentDone = () => {
    markAsPaid();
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
            <h1 className="text-[16px] font-semibold text-[#09090B]">Bayar Kartu EDC</h1>
            <p className="text-[11px] text-zinc-500">Mesin EDC nirkabel dibawa ke meja</p>
          </div>
        </div>

        <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#78350F]">
          Meja {tableParam}
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 space-y-4 px-4 py-4">
        {/* Service Info Box */}
        <div className="space-y-2 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <CreditCard className="size-5" />
            </div>
            <div>
              <h2 className="text-[14px] font-semibold text-[#09090B]">Pembayaran Kartu di Meja</h2>
              <p className="text-[12px] text-zinc-500">
                Anda tidak perlu beranjak dari tempat duduk
              </p>
            </div>
          </div>
          <p className="pt-1 text-[12.5px] leading-normal text-zinc-600">
            Pelayan JaMeja akan mendatangi Meja {tableParam} membawa terminal EDC nirkabel resmi
            berkecepatan tinggi.
          </p>
        </div>

        {/* Bill Breakdown with Zero Fee */}
        <div className="space-y-2.5 rounded-2xl border border-zinc-200/80 bg-white p-4 text-[12.5px] shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <h3 className="font-semibold text-[#09090B]">Rincian Transaksi EDC</h3>
          <div className="flex items-center justify-between text-zinc-600">
            <span>Total Tagihan Meja</span>
            <span className="font-mono text-[#09090B]">
              Rp {grandTotal.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="flex items-center justify-between font-medium text-[#10B981]">
            <span>Biaya Surcharge Kartu</span>
            <span className="font-mono">Rp 0 (Bebas Biaya Tambahan)</span>
          </div>

          <HairlineDivider />

          <div className="flex items-baseline justify-between pt-0.5">
            <span className="font-semibold text-[#09090B]">Total Di-charge</span>
            <span className="font-mono text-[18px] font-semibold text-[#09090B]">
              Rp {grandTotal.toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        {/* Supported Cards Logos Strip */}
        <div className="space-y-2.5 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
            Kartu yang Didukung (Debit & Kredit):
          </span>
          <div className="flex flex-wrap gap-2 text-[11.5px] font-semibold text-zinc-700">
            <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5">Visa</span>
            <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5">
              Mastercard
            </span>
            <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5">
              BCA Card
            </span>
            <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5">
              Mandiri
            </span>
            <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5">GPN</span>
            <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5">
              Contactless (Tap)
            </span>
          </div>
        </div>

        {/* Requested Status Alert */}
        {isRequested && (
          <div className="flex items-center justify-between rounded-xl border border-amber-300 bg-[#FFFBEB] p-3 text-[12px] text-[#78350F]">
            <div className="flex items-center gap-2">
              <Clock className="size-4 text-[#F59E0B]" />
              <span className="font-semibold">Pelayan sedang menuju Meja {tableParam}...</span>
            </div>
            <button
              type="button"
              onClick={handlePaymentDone}
              className="text-[11.5px] font-semibold text-[#D97706] hover:underline"
            >
              Sudah Gesek Kartu?
            </button>
          </div>
        )}
      </main>

      {/* Sticky Bottom Dock */}
      <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-zinc-200/80 bg-white/95 px-4 pt-3 pb-5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md">
        {isRequested ? (
          <AmberButton onClick={handlePaymentDone} icon={<CheckCircle2 className="size-4" />}>
            Kartu Berhasil Digesek (Selesai)
          </AmberButton>
        ) : (
          <AmberButton onClick={handleRequestEdc} icon={<CreditCard className="size-4" />}>
            Minta Mesin EDC ke Meja
          </AmberButton>
        )}
      </div>
    </div>
  );
}
