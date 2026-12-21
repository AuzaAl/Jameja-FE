"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { PaymentMethodBrandBadge } from "@/components/shared/payment-brand-logos";
import { Separator } from "@/components/ui/separator";
import { requestQrBill } from "@/features/customer/api";
import { QrPaidTransitionOverlay } from "@/features/customer/components/qr-paid-transition-overlay";
import { useQrRoute } from "@/features/customer/qr-context";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";
import { calculateCustomerBillTotals } from "@/features/customer/utils/bill-calculation";
import { toApiError } from "@/lib/api-client";

const SUPPORTED_CARDS_ROW1 = [
  { name: "BCA", src: "/images/brands/bca.png" },
  { name: "Mandiri", src: "/images/brands/mandiri.png" },
  { name: "BRI", src: "/images/brands/bri.png" },
  { name: "BNI", src: "/images/brands/bni.png" },
];

const SUPPORTED_CARDS_ROW2 = [
  { name: "BSI", src: "/images/brands/bsi.png" },
  { name: "Visa", src: "/images/brands/visa.png" },
  { name: "Mastercard", src: "/images/brands/mastercard.png" },
  { name: "GPN", src: "/images/brands/gpn.png" },
];

export interface CardEdcPaymentViewProps {
  tableId: string;
}

export function CardEdcPaymentView({ tableId }: CardEdcPaymentViewProps) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableId);
  const { cart, batches, activeVoucher, callWaiter } = useCustomerStore();
  const [isRequested, setIsRequested] = useState(false);

  const { sessionQuery } = useQrSessionGuard(qrRoute.token, {
    refetchInterval: 4_000,
  });

  const serverSession = sessionQuery.data?.session ?? null;
  const isPaid = serverSession?.payment_status === "paid";
  const settings = sessionQuery.data?.settings ?? qrRoute.settings ?? null;
  const formattedTable = sessionQuery.data?.table.code ?? qrRoute.tableCode;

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

  const edcMutation = useMutation({
    mutationFn: () =>
      requestQrBill(
        qrRoute.token,
        "Tamu memilih bayar Kartu Debit/Kredit (bawa mesin EDC ke meja)",
      ),
    onSuccess: (res) => {
      callWaiter("Membawa Mesin EDC Kartu", String(res.request.id));
      setIsRequested(true);
      toast.success("Permintaan Mesin EDC Terkirim!", {
        description: `Kasir & pelayan menuju Meja ${formattedTable} membawa mesin EDC.`,
      });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const handleRequestEdc = () => {
    if (edcMutation.isPending) return;
    edcMutation.mutate();
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-24 text-[#09090B] antialiased select-none">
      <header className="relative flex h-14 items-center justify-between bg-white px-5">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex size-9 cursor-pointer items-center justify-center rounded-full text-[#18181B] transition-transform active:scale-90"
          aria-label="Kembali"
        >
          <ChevronLeft className="size-5.5 text-[#18181B]" />
        </button>
        <h1 className="text-[16.5px] font-semibold tracking-tight text-[#09090B]">
          Bayar Kartu EDC
        </h1>
        <div className="size-9" />
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3.5 px-4 pt-3">
        <div className="border-specular-neutral rounded-[16px] bg-white p-4 shadow-2xs">
          <div className="flex items-start gap-3">
            <PaymentMethodBrandBadge kind="card" size="md" />
            <div className="min-w-0 flex-1">
              <h2 className="text-[14px] font-semibold text-[#09090B]">
                Mesin EDC ke Meja {formattedTable}
              </h2>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#71717A]">
                Tekan tombol di bawah agar pelayan membawakan mesin EDC nirkabel langsung ke meja
                Anda untuk transaksi kartu debit, kredit, atau contactless.
              </p>
            </div>
          </div>

          <Separator className="my-3.5 bg-[#F4F4F5]" />

          <div className="space-y-2 text-[12.5px]">
            <div className="flex items-center justify-between">
              <span className="text-[#71717A]">Nomor Meja</span>
              <span className="font-semibold text-[#09090B]">Meja {formattedTable}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#71717A]">Biaya Tambahan EDC</span>
              <span className="font-mono font-medium text-[#09090B]">Rp 0</span>
            </div>
            <Separator className="my-1 bg-[#F4F4F5]" />
            <div className="flex items-center justify-between pt-0.5">
              <span className="text-[13px] font-semibold text-[#09090B]">Total Tagihan</span>
              <span className="font-mono text-[15px] font-semibold text-[#09090B] tabular-nums">
                Rp {grandTotal.toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        </div>

        <div className="border-specular-neutral flex flex-col items-center gap-2 rounded-[16px] bg-white px-4 py-4 text-center shadow-2xs">
          <p className="text-[11.5px] font-medium text-[#71717A]">
            Menerima kartu debit, kredit &amp; contactless
          </p>

          <div className="mt-1 flex items-center justify-center gap-2">
            {SUPPORTED_CARDS_ROW1.map((card) => (
              <div
                key={card.name}
                className="border-specular-neutral flex h-[28px] w-[52px] items-center justify-center rounded-[6px] bg-white px-1.5 py-1"
              >
                <div className="relative h-full w-full">
                  <Image
                    src={card.src}
                    alt={card.name}
                    fill
                    sizes="52px"
                    className="object-contain"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2">
            {SUPPORTED_CARDS_ROW2.map((card) => (
              <div
                key={card.name}
                className="border-specular-neutral flex h-[28px] w-[52px] items-center justify-center rounded-[6px] bg-white px-1.5 py-1"
              >
                <div className="relative h-full w-full">
                  <Image
                    src={card.src}
                    alt={card.name}
                    fill
                    sizes="52px"
                    className="object-contain"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex min-h-[62px] w-full items-center justify-between gap-2 rounded-[16px] bg-white px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-[10.5px] font-semibold text-[#71717A]">
              Total Pembayaran
            </span>
            <span className="truncate font-mono text-[16px] font-semibold text-[#09090B] tabular-nums">
              Rp {grandTotal.toLocaleString("id-ID")}
            </span>
          </div>

          <button
            type="button"
            disabled={isRequested || edcMutation.isPending}
            onClick={handleRequestEdc}
            className="flex h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-4 text-[13px] font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all hover:brightness-105 active:scale-95 disabled:bg-[#10B981] disabled:bg-none"
          >
            {isRequested ? (
              <>
                <CheckCircle2 className="size-4.5" />
                <span>Pelayan Dipanggil</span>
              </>
            ) : (
              <>
                <span>Minta EDC ke Meja</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </div>
      </div>

      <QrPaidTransitionOverlay
        isVisible={isPaid}
        amountRp={serverSession?.total_amount ?? grandTotal}
        redirectHref={qrRoute.buildPath("bayar/success")}
      />
    </div>
  );
}
