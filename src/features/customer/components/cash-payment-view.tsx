"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft } from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { requestQrBill } from "@/features/customer/api";
import { QrPaidTransitionOverlay } from "@/features/customer/components/qr-paid-transition-overlay";
import { useQrRoute } from "@/features/customer/qr-context";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";
import { calculateCustomerBillTotals } from "@/features/customer/utils/bill-calculation";

export interface CashPaymentViewProps {
  tableId: string;
}

export function CashPaymentView({ tableId }: CashPaymentViewProps) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableId);
  const { cart, batches, activeVoucher } = useCustomerStore();
  const sentBillNoticeRef = useRef(false);

  const { sessionQuery, isExpiredOrInvalid, effectiveToken } = useQrSessionGuard(tableId, {
    refetchInterval: 4_000,
  });

  useEffect(() => {
    const data = sessionQuery.data;
    if (sentBillNoticeRef.current || !effectiveToken || !data?.session) return;
    if (data.session.payment_status === "paid") return;
    const hasPendingBillRequest = (data.pending_service_requests ?? []).some(
      (req) => req.type === "request_bill" && req.status === "pending",
    );
    if (hasPendingBillRequest) {
      sentBillNoticeRef.current = true;
      return;
    }
    sentBillNoticeRef.current = true;
    void requestQrBill(effectiveToken, "Tamu memilih Bayar Tunai di Kasir").catch(() => {});
  }, [effectiveToken, sessionQuery.data]);

  if (isExpiredOrInvalid) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
        Sesi meja berakhir. Mengalihkan...
      </div>
    );
  }

  const serverSession = sessionQuery.data?.session ?? null;
  const tableLabel = sessionQuery.data?.table.code ?? qrRoute.tableCode;
  const outletName = sessionQuery.data?.outlet?.name ?? qrRoute.outlet?.name ?? "Kasir";
  const settings = sessionQuery.data?.settings ?? qrRoute.settings ?? null;

  const { grandTotal: fallbackTotal } = calculateCustomerBillTotals({
    cart,
    batches,
    activeVoucher,
    settings,
  });
  const grandTotal = serverSession
    ? serverSession.remaining_amount > 0
      ? serverSession.remaining_amount
      : serverSession.total_amount
    : fallbackTotal;

  const isPaid = serverSession?.payment_status === "paid";

  const orderCode = serverSession?.code ?? `MEJA-${tableLabel}`;
  const orderTime = serverSession?.created_at
    ? `${new Date(serverSession.created_at).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })}, ${new Date(serverSession.created_at).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      })} WIB`
    : "Sesi Aktif";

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
        <h1 className="text-[16.5px] font-semibold text-[#09090B]">Bayar Tunai</h1>
        <div className="size-9" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 pt-4 pb-6">
        <div className="relative flex size-[150px] shrink-0 items-center justify-center select-none">
          <div className="relative size-[170px] shrink-0">
            <Image
              src="/images/cat-chef-cash.png"
              alt="Bayar Tunai di Kasir"
              fill
              sizes="170px"
              priority
              className="object-contain"
            />
          </div>
        </div>

        <div className="border-specular-neutral relative w-full max-w-[342px] overflow-hidden rounded-[16px] bg-white shadow-2xs">
          <div className="px-4.5 pt-4 pb-3 text-center">
            <span className="block text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
              TANDA TERIMA BAYAR TUNAI
            </span>
            <p className="mt-1 text-[12px] text-[#71717A]">
              Meja {tableLabel} · {outletName}
            </p>
            <div className="mt-1 text-[26px] font-semibold text-[#09090B] tabular-nums">
              Rp {grandTotal.toLocaleString("id-ID")}
            </div>
          </div>

          <div className="relative flex items-center py-1">
            <div className="-ml-2 size-4 rounded-full border-r border-[#E4E4E7] bg-[#FAFAFA]" />
            <div className="mx-2 flex-1 border-b border-dashed border-[#E4E4E7]" />
            <div className="-mr-2 size-4 rounded-full border-l border-[#E4E4E7] bg-[#FAFAFA]" />
          </div>

          <div className="space-y-2 px-4.5 pt-2 pb-4 text-[12px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#71717A]">No. Tagihan</span>
              <span className="font-semibold text-[#09090B]">{orderCode}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#71717A]">Waktu Order</span>
              <span className="text-[#71717A]">{orderTime}</span>
            </div>

            <Separator className="my-2 bg-[#F4F4F5]" />

            <div className="flex flex-col items-center justify-center pt-1 text-center">
              <span className="text-[14px] font-semibold tracking-widest text-[#09090B] tabular-nums">
                {orderCode}
              </span>
              <p className="mt-1.5 text-[12px] text-[#71717A]">
                Sebutkan nomor Meja {tableLabel} atau kode di atas ke kasir untuk pelunasan tunai.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="pt-2 pb-6 text-center">
        <Link
          href={qrRoute.buildPath("bill") as Route}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#71717A] transition-colors hover:text-[#09090B]"
        >
          <span>Ganti Metode Pembayaran Lain</span>
          <ArrowRight className="size-3 text-[#71717A]" />
        </Link>
      </footer>

      <QrPaidTransitionOverlay
        isVisible={isPaid}
        amountRp={serverSession?.total_amount ?? grandTotal}
        redirectHref={qrRoute.buildPath("bayar/success")}
      />
    </div>
  );
}
