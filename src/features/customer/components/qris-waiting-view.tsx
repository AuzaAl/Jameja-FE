"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft, RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { fetchQrPaymentStatus } from "@/features/customer/api";
import { QrPaidTransitionOverlay } from "@/features/customer/components/qr-paid-transition-overlay";
import { useQrRoute } from "@/features/customer/qr-context";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";
import { queryKeys } from "@/lib/query-keys";

export interface QrisWaitingViewProps {
  tableId?: string;
}

export function QrisWaitingView({ tableId = "" }: QrisWaitingViewProps) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableId);
  const { activePaymentId, setActivePaymentId } = useCustomerStore();
  const { sessionQuery, effectiveToken } = useQrSessionGuard(tableId, {
    refetchInterval: 4_000,
  });

  const tableCode = sessionQuery.data?.table.code ?? qrRoute.tableCode;
  const resolvedPaymentId = activePaymentId ?? sessionQuery.data?.latest_payment?.id ?? null;

  const statusQuery = useQuery({
    queryKey: [...queryKeys.payments.detail(resolvedPaymentId ?? "none"), effectiveToken],
    queryFn: () => fetchQrPaymentStatus(effectiveToken, resolvedPaymentId!),
    enabled: Boolean(effectiveToken) && resolvedPaymentId !== null,
    refetchInterval: 4_000,
    retry: false,
  });

  const expiresAtIso =
    statusQuery.data?.payment.expires_at ?? sessionQuery.data?.latest_payment?.expires_at ?? null;

  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!expiresAtIso) return;
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAtIso]);

  const secondsLeft = expiresAtIso
    ? Math.max(0, Math.floor((new Date(expiresAtIso).getTime() - nowMs) / 1000))
    : null;

  const paymentStatus = statusQuery.data?.payment.status;
  const isPaid = paymentStatus === "paid" || sessionQuery.data?.session?.payment_status === "paid";

  useEffect(() => {
    if (paymentStatus === "failed" || paymentStatus === "expired") {
      setActivePaymentId(null);
      router.replace(qrRoute.buildPath("bayar/failed") as Route);
    }
  }, [paymentStatus, setActivePaymentId, router, qrRoute]);

  const formattedTimer =
    secondsLeft !== null
      ? `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`
      : null;
  const isChecking = statusQuery.isFetching;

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

      <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 pt-10 pb-[60px] text-center">
        <div className="relative flex size-[150px] shrink-0 items-center justify-center select-none">
          <div className="relative size-[176px] shrink-0">
            <Image
              src="/images/cat-chef-waiting.png"
              alt="Menunggu Verifikasi QRIS"
              fill
              sizes="176px"
              priority
              className="object-contain"
            />
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-[20px] font-semibold tracking-tight text-[#09090B]">
            Menunggu Konfirmasi Pembayaran
          </h2>
          {formattedTimer && (
            <p className="font-mono text-[13px] font-semibold text-[#52525B] tabular-nums">
              Batas waktu: {formattedTimer}
            </p>
          )}
          <p className="mx-auto max-w-xs text-[13px] leading-relaxed text-[#71717A]">
            Layar otomatis berpindah secara real-time begitu pembayaran QRIS Meja {tableCode}{" "}
            terverifikasi.
          </p>
        </div>

        <button
          type="button"
          disabled={isChecking}
          onClick={() => void statusQuery.refetch()}
          className="border-specular-neutral inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-white px-4.5 text-[13px] font-semibold whitespace-nowrap text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-98 disabled:opacity-70"
        >
          <RefreshCw className={`size-3.5 text-[#18181B] ${isChecking ? "animate-spin" : ""}`} />
          <span>{isChecking ? "Memeriksa..." : "Cek Status Sekarang"}</span>
        </button>
      </main>

      <footer className="pt-2 pb-6 text-center">
        <Link
          href={qrRoute.buildPath("panggil") as Route}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#71717A] transition-colors hover:text-[#09090B]"
        >
          <span>Bantuan Kasir / Panggil Pelayan</span>
          <ArrowRight className="size-3 text-[#71717A]" />
        </Link>
      </footer>

      <QrPaidTransitionOverlay
        isVisible={isPaid}
        amountRp={statusQuery.data?.payment.amount ?? sessionQuery.data?.session?.total_amount ?? 0}
        redirectHref={qrRoute.buildPath("bayar/success")}
      />
    </div>
  );
}
