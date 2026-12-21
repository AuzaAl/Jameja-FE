"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, ChevronLeft, Download } from "lucide-react";
import { toast } from "sonner";

import { PaymentBrandStrip, QRIS_SUPPORT_BRANDS } from "@/components/shared/payment-brand-logos";
import { createQrPaymentQris } from "@/features/customer/api";
import { QrPaidTransitionOverlay } from "@/features/customer/components/qr-paid-transition-overlay";
import { useQrRoute } from "@/features/customer/qr-context";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";
import { calculateCustomerBillTotals } from "@/features/customer/utils/bill-calculation";
import { toApiError } from "@/lib/api-client";

export interface QrisPaymentViewProps {
  tableId: string;
}

export function QrisPaymentView({ tableId }: QrisPaymentViewProps) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableId);
  const { cart, batches, activeVoucher, setActivePaymentId } = useCustomerStore();

  const { sessionQuery } = useQrSessionGuard(qrRoute.token, {
    refetchInterval: 4_000,
  });

  const serverSession = sessionQuery.data?.session ?? null;
  const isPaid = serverSession?.payment_status === "paid";
  const existingPayment = sessionQuery.data?.latest_payment ?? null;
  const settings = sessionQuery.data?.settings ?? qrRoute.settings ?? null;
  const outletName = sessionQuery.data?.outlet?.name ?? qrRoute.outlet?.name ?? "JaMeja";
  const tableCode = sessionQuery.data?.table.code ?? qrRoute.tableCode;

  const createQrisMutation = useMutation({
    mutationFn: () => createQrPaymentQris(qrRoute.token),
    onSuccess: (res) => {
      setActivePaymentId(res.payment.id);
      toast.info("Menghubungkan ke verifikasi QRIS...", { duration: 900 });
      router.push(qrRoute.buildPath("bayar/qris-waiting") as Route);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const { grandTotal: fallbackTotal } = calculateCustomerBillTotals({
    cart,
    batches,
    activeVoucher,
    settings,
  });
  const totalAmount = serverSession
    ? serverSession.remaining_amount > 0
      ? serverSession.remaining_amount
      : serverSession.total_amount
    : fallbackTotal;

  const isVerifying = createQrisMutation.isPending;
  const qrImageSrc =
    existingPayment?.qr_url && /^https?:\/\//i.test(existingPayment.qr_url)
      ? existingPayment.qr_url
      : "/images/qris-code.png";

  const handleCheckStatus = () => {
    if (existingPayment && existingPayment.status === "pending") {
      setActivePaymentId(existingPayment.id);
      router.push(qrRoute.buildPath("bayar/qris-waiting") as Route);
      return;
    }
    createQrisMutation.mutate();
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B] antialiased">
      <header className="relative flex items-center justify-between bg-white px-4 pt-4 pb-2">
        <Link
          href={qrRoute.buildPath("bill") as Route}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Tagihan"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Bayar QRIS</h1>
        <div className="size-9" />
      </header>

      <main className="flex-1 space-y-3.5 px-4 pt-3">
        <div className="border-specular-neutral flex flex-col items-center rounded-[20px] bg-white p-5 shadow-2xs">
          <div className="relative h-[44px] w-[140px]">
            <Image
              src="/images/brands/qris.png"
              alt="Logo QRIS Standar Pembayaran Nasional"
              fill
              sizes="140px"
              priority
              className="object-contain"
            />
          </div>

          <span className="mt-1.5 text-[12px] font-medium text-[#71717A]">
            {outletName} · Meja {tableCode}
          </span>

          <div className="border-specular-neutral relative my-3.5 size-[196px] overflow-hidden rounded-[12px] bg-white p-1.5 shadow-2xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrImageSrc}
              alt={`Kode QRIS ${outletName} Meja ${tableCode}`}
              className="size-full object-contain"
            />
          </div>

          <a
            href={qrImageSrc}
            download={`QRIS-${tableCode}.png`}
            onClick={() => toast.success("Kode QRIS berhasil diunduh")}
            className="border-specular-neutral mb-3.5 inline-flex h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-white px-4 text-[12.5px] font-semibold whitespace-nowrap text-[#09090B] shadow-2xs transition hover:bg-zinc-50 active:scale-95"
          >
            <Download className="size-3.5 text-[#18181B]" />
            <span>Unduh QRIS</span>
          </a>

          <PaymentBrandStrip brands={QRIS_SUPPORT_BRANDS} size="xs" className="justify-center" />
        </div>

        <div className="border-specular-neutral rounded-[12px] bg-white p-4 shadow-2xs">
          <h2 className="text-[13px] font-semibold text-[#09090B]">Cara Pembayaran</h2>
          <ol className="mt-1.5 space-y-1 text-[12px] leading-relaxed text-[#71717A]">
            <li>1. Buka aplikasi m-Banking atau E-Wallet apa saja</li>
            <li>
              2. Scan atau unggah kode QR di atas &amp; pastikan nominal Rp{" "}
              {totalAmount.toLocaleString("id-ID")}
            </li>
            <li>3. Masukkan PIN dan klik Cek Status untuk konfirmasi</li>
          </ol>
        </div>
      </main>

      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex min-h-[62px] w-full items-center justify-between gap-2 rounded-[16px] bg-white px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <Link
            href={qrRoute.buildPath("bayar/qris-waiting") as Route}
            className="flex min-w-0 items-center gap-2 text-left transition-opacity hover:opacity-80"
          >
            <CheckCircle2 className="size-5 shrink-0 text-[#09090B]" />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-[13px] font-semibold text-[#09090B]">
                Menunggu Pembayaran
              </span>
              <span className="mt-0.5 truncate text-[11px] text-[#71717A]">
                Rp {totalAmount.toLocaleString("id-ID")}
              </span>
            </div>
          </Link>

          <button
            type="button"
            disabled={isVerifying}
            onClick={handleCheckStatus}
            className="border-specular-status flex h-[44px] shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-4 text-[13.5px] font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-95 disabled:opacity-70"
          >
            {isVerifying ? "Mengecek..." : "Cek Status"}
          </button>
        </div>
      </div>

      <QrPaidTransitionOverlay
        isVisible={isPaid}
        amountRp={serverSession?.total_amount ?? totalAmount}
        redirectHref={qrRoute.buildPath("bayar/success")}
      />
    </div>
  );
}
