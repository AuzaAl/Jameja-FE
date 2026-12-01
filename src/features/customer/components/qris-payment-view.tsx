"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CheckCircle2, ChevronLeft } from "lucide-react";
import { toast } from "sonner";

import { createQrPaymentQris, fetchQrSession } from "@/features/customer/api";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { calculateCustomerBillTotals } from "@/features/customer/utils/bill-calculation";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";

export interface QrisPaymentViewProps {
  tableId: string;
}

export function QrisPaymentView({ tableId }: QrisPaymentViewProps) {
  const router = useRouter();
  const { cart, batches, activeVoucher, setActivePaymentId } = useCustomerStore();

  const sessionQuery = useQuery({
    queryKey: queryKeys.tableSession.byQrToken(tableId),
    queryFn: () => fetchQrSession(tableId),
    retry: false,
  });

  const serverSession = sessionQuery.data?.session ?? null;
  const existingPayment = sessionQuery.data?.latest_payment ?? null;

  const createQrisMutation = useMutation({
    mutationFn: () => createQrPaymentQris(tableId),
    onSuccess: (res) => {
      setActivePaymentId(res.payment.id);
      toast.info("Menghubungkan ke gateway verifikasi QRIS...", { duration: 800 });
      router.push(`/qr/${encodeURIComponent(tableId)}/bayar/qris-waiting` as Route);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const { grandTotal: fallbackTotal } = calculateCustomerBillTotals({
    cart,
    batches,
    activeVoucher,
  });
  const totalAmount = serverSession
    ? serverSession.remaining_amount > 0
      ? serverSession.remaining_amount
      : serverSession.total_amount
    : fallbackTotal;

  const isVerifying = createQrisMutation.isPending;

  const handleCheckStatus = () => {
    if (existingPayment && existingPayment.status === "pending") {
      setActivePaymentId(existingPayment.id);
      router.push(`/qr/${encodeURIComponent(tableId)}/bayar/qris-waiting` as Route);
      return;
    }
    createQrisMutation.mutate();
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B] antialiased">
      <header className="relative flex items-center justify-between bg-white px-4 pt-4 pb-2">
        <Link
          href={`/qr/${tableId}/bill` as Route}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Tagihan"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Bayar QRIS</h1>
        <div className="size-9" />
      </header>

      <main className="flex-1 space-y-3.5 px-4 pt-3">
        <div className="border-specular-neutral flex flex-col items-center rounded-[20px] bg-[#FAFAFA] p-5 shadow-2xs">
          <div className="relative h-[53px] w-[140px]">
            <Image
              src="/images/qris-logo.png"
              alt="Logo QRIS Standar Pembayaran Nasional"
              fill
              priority
              className="object-contain"
            />
          </div>

          <span className="mt-2 font-mono text-[12px] text-[#71717A]">
            NMID: ID10200392019 · JaMeja Resto
          </span>

          <div className="border-specular-neutral relative my-3.5 size-[190px] overflow-hidden rounded-[12px] bg-white p-1 shadow-2xs">
            <Image
              src="/images/qris-code.png"
              alt="QRIS QR Code Pembayaran Meja"
              fill
              priority
              className="object-contain p-1"
            />
          </div>

          <span className="text-[12px] font-medium text-[#71717A]">
            BCA • Mandiri • GoPay • OVO • ShopeePay • Dana
          </span>
        </div>

        <div className="border-specular-neutral rounded-[12px] bg-white p-4 shadow-2xs">
          <h2 className="text-[13px] font-semibold text-[#09090B]">Cara Pembayaran:</h2>
          <ol className="mt-1.5 space-y-1 text-[12px] leading-relaxed text-[#71717A]">
            <li>1. Buka aplikasi m-Banking atau E-Wallet apa saja</li>
            <li>
              2. Scan kode QR di atas &amp; pastikan nominal Rp{" "}
              {totalAmount.toLocaleString("id-ID")}
            </li>
            <li>3. Masukkan PIN dan simpan bukti transaksi</li>
          </ol>
        </div>
      </main>

      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex h-[62px] w-full items-center justify-between rounded-[16px] bg-white px-4 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <Link
            href={`/qr/${tableId}/bayar/qris-waiting` as Route}
            className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-80"
          >
            <CheckCircle2 className="size-5 shrink-0 text-[#09090B]" />
            <div className="flex flex-col">
              <span className="text-[13.5px] font-semibold text-[#09090B]">
                Menunggu Pembayaran...
              </span>
              <span className="mt-0.5 text-[11.5px] text-[#71717A]">
                Otomatis terverifikasi sistem
              </span>
            </div>
          </Link>

          <button
            type="button"
            disabled={isVerifying}
            onClick={handleCheckStatus}
            className="border-specular-status flex h-[44px] min-w-[120px] items-center justify-center rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-4 text-[14px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-95 disabled:opacity-70"
          >
            {isVerifying ? "Mengecek..." : "Cek Status"}
          </button>
        </div>
      </div>
    </div>
  );
}
