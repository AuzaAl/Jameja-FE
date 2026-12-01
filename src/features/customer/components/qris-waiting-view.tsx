"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { ChevronLeft, RefreshCw, ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { fetchQrPaymentStatus, fetchQrSession } from "@/features/customer/api";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { queryKeys } from "@/lib/query-keys";

export interface QrisWaitingViewProps {
  tableId?: string;
}

export function QrisWaitingView({ tableId = "T-4" }: QrisWaitingViewProps) {
  const router = useRouter();
  const { activePaymentId, setActivePaymentId, markAsPaid } = useCustomerStore();

  const [secondsLeft, setSecondsLeft] = useState(298);

  const sessionQuery = useQuery({
    queryKey: queryKeys.tableSession.byQrToken(tableId),
    queryFn: () => fetchQrSession(tableId),
    enabled: !activePaymentId,
    retry: false,
  });

  const resolvedPaymentId = activePaymentId ?? sessionQuery.data?.latest_payment?.id ?? null;

  const statusQuery = useQuery({
    queryKey: [...queryKeys.payments.detail(resolvedPaymentId ?? "none"), tableId],
    queryFn: () => fetchQrPaymentStatus(tableId, resolvedPaymentId!),
    enabled: resolvedPaymentId !== null,
    // Throttled polling >= 6s to stay well below throttle:qr (30 req/min).
    refetchInterval: 6000,
    retry: false,
  });

  const paymentStatus = statusQuery.data?.payment.status;

  useEffect(() => {
    if (paymentStatus === "paid") {
      markAsPaid();
      setActivePaymentId(null);
      toast.success("Pembayaran QRIS terverifikasi!", {
        description: `Transaksi Meja ${tableId} lunas.`,
      });
      router.replace(`/qr/${encodeURIComponent(tableId)}/bayar/success` as Route);
    } else if (paymentStatus === "failed" || paymentStatus === "expired") {
      setActivePaymentId(null);
      router.replace(`/qr/${encodeURIComponent(tableId)}/bayar/failed` as Route);
    }
  }, [paymentStatus, markAsPaid, setActivePaymentId, router, tableId]);

  useEffect(() => {
    if (secondsLeft <= 0) {
      toast.error("Waktu Verifikasi Pembayaran Habis", {
        description: "Koneksi gateway pembayaran QRIS timeout.",
      });
      router.push(`/qr/${encodeURIComponent(tableId)}/bayar/failed` as Route);
      return;
    }
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [secondsLeft, router, tableId]);

  const minutes = Math.floor(secondsLeft / 60);
  const remainingSeconds = secondsLeft % 60;
  const formattedTimer = `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  const isChecking = statusQuery.isFetching;

  const handleCheckStatus = () => {
    void statusQuery.refetch();
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] text-[#09090B] antialiased">
      <header className="relative flex h-14 items-center justify-between bg-white px-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </button>
        <h1 className="text-[16.5px] font-semibold text-[#09090B]">Verifikasi QRIS</h1>
        <div className="size-9" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-[22px] px-6 pt-10 pb-[60px] text-center">
        <div className="relative flex size-[150px] shrink-0 items-center justify-center select-none">
          <div className="relative size-[187px] shrink-0">
            <Image
              src="/images/cat-chef-waiting.png"
              alt="Maskot Koki JaMeja Menunggu Verifikasi QRIS"
              fill
              sizes="187px"
              priority
              className="object-contain"
            />
          </div>
        </div>

        <div className="border-specular-neutral inline-flex items-center gap-1.5 rounded-md bg-zinc-100/80 px-2.5 py-1 text-[11.5px] font-semibold text-[#3F3F46]">
          <span>Sinkronisasi Otomatis</span>
          <span>·</span>
          <span className="font-mono tabular-nums">{formattedTimer}</span>
        </div>

        <div className="space-y-2">
          <h2 className="text-[20px] font-semibold tracking-tight text-[#09090B]">
            Menunggu Konfirmasi Bank
          </h2>
          <p className="mx-auto max-w-xs text-[13.5px] leading-relaxed text-[#71717A]">
            Sistem mengecek mutasi secara berkala. Layar otomatis berpindah begitu pembayaran
            tervalidasi.
          </p>
        </div>

        <div>
          <button
            type="button"
            disabled={isChecking}
            onClick={handleCheckStatus}
            className="border-specular-neutral inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-white px-4.5 text-[13px] font-semibold text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-98 disabled:opacity-70"
          >
            <RefreshCw className={`size-3 text-[#18181B] ${isChecking ? "animate-spin" : ""}`} />
            <span>{isChecking ? "Memeriksa..." : "Cek Status Sekarang"}</span>
          </button>
        </div>
      </main>

      <footer className="pt-2 pb-6 text-center">
        <Link
          href={`/qr/${tableId}/panggil` as Route}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#71717A] transition-colors hover:text-[#09090B]"
        >
          <span>Bantuan Kasir / Panggil Pelayan</span>
          <ArrowRight className="size-3 text-[#71717A]" />
        </Link>
      </footer>
    </div>
  );
}
