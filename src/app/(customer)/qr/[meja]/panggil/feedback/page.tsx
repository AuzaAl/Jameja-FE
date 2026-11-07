"use client";

import Link from "next/link";
import type { Route } from "next";
import { useParams } from "next/navigation";
import { CheckCircle2, Clock, User, ArrowLeft } from "lucide-react";
import { HairlineDivider } from "@/features/customer/components/hairline-divider";

export default function StandaloneWaiterFeedbackPage() {
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA] pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200/80 bg-white px-4 py-3 shadow-2xs">
        <div className="flex items-center gap-3">
          <Link
            href={`/qr/${tableParam}/menu` as Route}
            className="flex size-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 active:scale-95"
            aria-label="Kembali ke Menu"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <h1 className="text-[16px] font-semibold text-[#09090B]">Status Panggilan</h1>
        </div>
        <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#78350F]">
          Meja {tableParam}
        </span>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-6">
        <div className="w-full space-y-4 rounded-2xl border border-zinc-200/80 bg-white p-5 text-center shadow-[0_4px_16px_rgba(0,0,0,0.03)]">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#ECFDF5] text-[#10B981]">
            <CheckCircle2 className="size-9" />
          </div>

          <h1 className="text-[18px] font-semibold text-[#09090B]">Panggilan Terkirim!</h1>
          <p className="text-[12.5px] text-zinc-500">
            Staf pelayan kami segera mendatangi Meja {tableParam}.
          </p>

          <HairlineDivider />

          {/* Waiter Active Card */}
          <div className="flex items-center gap-3 rounded-xl border border-zinc-200/60 bg-[#F4F4F5] p-3 text-left">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#18181B] text-white">
              <User className="size-5" />
            </div>
            <div>
              <div className="text-[13px] font-semibold text-[#09090B]">
                Mas Budi sedang menuju Meja {tableParam}
              </div>
              <div className="text-[11.5px] text-zinc-500">
                Keperluan:{" "}
                <strong className="font-semibold text-[#09090B]">
                  Refill Air Minum & Alat Makan
                </strong>
              </div>
            </div>
          </div>

          {/* Floating Timer Banner */}
          <div className="flex items-center justify-between rounded-xl border border-amber-300 bg-[#FFFBEB] p-3 text-[12px]">
            <div className="flex items-center gap-2 font-semibold text-[#78350F]">
              <Clock className="size-4 text-[#F59E0B]" />
              <span>Menunggu Pelayan Datang</span>
            </div>
            <span className="font-mono text-[13px] font-semibold text-[#F59E0B]">~2 Menit</span>
          </div>

          {/* Cancel Button */}
          <Link
            href={`/qr/${tableParam}/menu` as Route}
            className="block w-full rounded-xl border border-[#FECACA] bg-white py-2.5 text-[13px] font-semibold text-[#EF4444] transition-colors hover:bg-rose-50"
          >
            Batalkan Panggilan
          </Link>
        </div>
      </main>
    </div>
  );
}
