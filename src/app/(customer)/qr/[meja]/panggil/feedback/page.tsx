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
      <main className="flex flex-1 flex-col items-center justify-center gap-[22px] px-6 pt-10 pb-[60px] text-center">
        {/* Cat Chef Mascot Halo (150x150) with 187x187 Mascot centered (-18.5px offset) */}
        <div className="relative flex size-[150px] shrink-0 items-center justify-center select-none">
          <div className="relative size-[187px] shrink-0">
            <Image
              src="/images/cat-chef-feedback.png"
              alt="Pelayan Sedang Menuju Meja"
              fill
              sizes="187px"
              priority
              className="object-contain"
            />
          </div>
        </div>

        {/* Status Pill Badge */}
        <div className="inline-flex items-center rounded-md border border-[#E4E4E7] bg-zinc-100/80 px-2.5 py-1 text-[11.5px] font-semibold text-[#3F3F46]">
          Panggilan Diterima · Estimasi ~2 mnt
        </div>

        {/* Title Stack */}
        <div className="space-y-2">
          <h2 className="text-[20px] font-semibold tracking-tight text-[#09090B]">
            Pelayan Sedang Menuju Meja
          </h2>
          <p className="mx-auto max-w-[342px] text-[13.5px] leading-relaxed text-[#71717A]">
            Staf JaMeja telah menerima panggilan Anda dan akan segera datang ke Meja{" "}
            {formattedTable}.
          </p>
        </div>

        {/* Cancel Action Button */}
        <button
          type="button"
          onClick={handleCancel}
          className="inline-flex h-9 items-center justify-center gap-2.5 rounded-xl border border-zinc-200/90 bg-white px-4.5 text-[13px] font-semibold text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-[0.98]"
        >
          <X className="size-3.5 text-zinc-700" />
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
