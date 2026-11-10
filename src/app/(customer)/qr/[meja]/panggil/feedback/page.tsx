"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, X, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useCustomerStore } from "@/features/customer/store/customer-store";

export default function WaiterFeedbackPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";
  const formattedTable =
    tableParam.startsWith("T-") && tableParam.length === 3
      ? `T-0${tableParam.slice(2)}`
      : tableParam;

  const { cancelWaiterCall } = useCustomerStore();

  const handleCancel = () => {
    cancelWaiterCall();
    toast.info("Panggilan pelayan dibatalkan.");
    router.push(`/qr/${tableParam}/menu` as Route);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA]">
      {/* Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200/80 bg-white/95 px-4 backdrop-blur-md">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex size-9 items-center justify-center rounded-xl text-zinc-700 hover:bg-zinc-100 active:scale-95"
          aria-label="Kembali"
        >
          <ChevronLeft className="size-5" />
        </button>

        <h1 className="text-[16px] font-semibold tracking-tight text-[#09090B]">Panggil Pelayan</h1>

        {/* Empty placeholder to keep title centered */}
        <div className="size-9" />
      </header>

      {/* Center Feedback Content */}
      <main className="-mt-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
        {/* Mascot Cat Chef Illustration */}
        <div className="relative size-[175px] shrink-0">
          <Image
            src="/images/cat-chef-cash.png"
            alt="Pelayan Sedang Menuju Meja"
            fill
            sizes="175px"
            priority
            className="object-contain"
          />
        </div>

        {/* Status Pill Badge */}
        <div className="mt-5 inline-flex items-center rounded-lg border border-zinc-200/90 bg-zinc-100/80 px-3.5 py-1 text-[12px] font-semibold text-zinc-700">
          Panggilan Diterima · Estimasi ~2 mnt
        </div>

        {/* Title Stack */}
        <h2 className="mt-3.5 text-[20px] font-semibold tracking-tight text-[#09090B]">
          Pelayan Sedang Menuju Meja
        </h2>
        <p className="mt-1.5 max-w-[280px] text-[13px] leading-relaxed text-zinc-500">
          Staf JaMeja telah menerima panggilan Anda dan akan segera datang ke Meja {formattedTable}.
        </p>

        {/* Cancel Action Button */}
        <button
          type="button"
          onClick={handleCancel}
          className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200/90 bg-white px-5 py-2.5 text-[13px] font-semibold text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-[0.98]"
        >
          <X className="size-4 text-zinc-700" />
          <span>Batalkan Panggilan</span>
        </button>
      </main>

      {/* Bottom Link */}
      <footer className="flex justify-center pt-4 pb-8">
        <Link
          href={`/qr/${tableParam}/menu` as Route}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zinc-500 transition-colors hover:text-zinc-900"
        >
          <span>Kembali ke Menu Utama</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </footer>
    </div>
  );
}
