"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { ArrowDownToLine, CheckCircle2, ChevronLeft, Mail, Star } from "lucide-react";
import { motion } from "motion/react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { PaymentSuccessMark } from "@/components/shared/payment-success-mark";
import { Separator } from "@/components/ui/separator";
import { sendQrEmailReceipt } from "@/features/customer/api";
import { useQrRoute } from "@/features/customer/qr-context";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";
import { calculateCustomerBillTotals } from "@/features/customer/utils/bill-calculation";
import { toApiError } from "@/lib/api-client";

export interface PaymentSuccessViewProps {
  tableId: string;
}

export function PaymentSuccessView({ tableId }: PaymentSuccessViewProps) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableId);
  const { cart, batches, activeVoucher, markAsPaid } = useCustomerStore();
  const { sessionQuery, effectiveToken } = useQrSessionGuard(tableId);
  const [emailInput, setEmailInput] = useState("");
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(0);
  const [ratingNote, setRatingNote] = useState("");
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  useEffect(() => {
    markAsPaid();
  }, [markAsPaid]);

  const serverSession = sessionQuery.data?.session ?? null;
  const latestPayment = sessionQuery.data?.latest_payment ?? null;
  const tableCode = sessionQuery.data?.table.code ?? qrRoute.tableCode;
  const outletName = sessionQuery.data?.outlet?.name ?? qrRoute.outlet?.name ?? "JaMeja";

  const { grandTotal: fallbackTotal } = calculateCustomerBillTotals({
    cart,
    batches,
    activeVoucher,
    settings: sessionQuery.data?.settings ?? qrRoute.settings,
  });

  const paidTotal = serverSession?.total_amount ?? latestPayment?.amount ?? fallbackTotal;
  const orderCode = serverSession?.code ?? `MEJA-${tableCode}`;
  const paidTimestamp =
    latestPayment?.paid_at ?? serverSession?.closed_at ?? serverSession?.created_at;
  const formattedDate = paidTimestamp
    ? `${new Date(paidTimestamp).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })}, ${new Date(paidTimestamp).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      })} WIB`
    : "Baru saja";

  const paymentMethodLabel = latestPayment?.method
    ? latestPayment.method.toUpperCase()
    : "Pembayaran Terverifikasi";

  const emailReceiptMutation = useMutation({
    mutationFn: (email: string) => sendQrEmailReceipt(effectiveToken, email),
    onSuccess: (res) => {
      toast.success(`Struk digital dikirim ke ${res.email}`);
      setEmailInput("");
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const handleDownloadReceipt = () => {
    const lines = [
      `${outletName}`,
      `No. Transaksi : ${orderCode}`,
      `Meja          : ${tableCode}`,
      `Waktu Bayar   : ${formattedDate}`,
      `Metode        : ${paymentMethodLabel}`,
      `Total         : Rp ${paidTotal.toLocaleString("id-ID")}`,
      `Status        : Lunas`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Struk-${orderCode}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success("Struk berhasil diunduh");
  };

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || emailReceiptMutation.isPending) return;
    emailReceiptMutation.mutate(emailInput.trim());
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
        <h1 className="text-[16.5px] font-semibold text-[#09090B]">Tanda Terima</h1>
        <div className="size-9" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 pt-4 pb-6">
        <div className="relative flex flex-col items-center justify-center select-none">
          <div className="relative size-[148px] shrink-0">
            <Image
              src="/images/cat-chef-success.png"
              alt="Transaksi Berhasil"
              fill
              sizes="148px"
              priority
              className="object-contain"
            />
          </div>
          <div className="-mt-6">
            <PaymentSuccessMark size="md" />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="border-specular-neutral relative w-full max-w-[342px] overflow-hidden rounded-[16px] bg-white shadow-2xs"
        >
          <div className="px-4.5 pt-4 pb-3 text-center">
            <span className="block text-[11px] font-semibold tracking-wider text-[#059669] uppercase">
              TRANSAKSI BERHASIL
            </span>
            <p className="mt-1 text-[12px] text-[#71717A]">
              Meja {tableCode} · {outletName}
            </p>
            <div className="mt-1 font-mono text-[26px] font-semibold text-[#09090B] tabular-nums">
              Rp {paidTotal.toLocaleString("id-ID")}
            </div>
          </div>

          <div className="relative flex items-center py-1">
            <div className="-ml-2 size-4 rounded-full border-r border-[#E4E4E7] bg-[#FAFAFA]" />
            <div className="mx-2 flex-1 border-b border-dashed border-[#E4E4E7]" />
            <div className="-mr-2 size-4 rounded-full border-l border-[#E4E4E7] bg-[#FAFAFA]" />
          </div>

          <div className="space-y-2 px-4.5 pt-2 pb-4 text-[12px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#71717A]">No. Transaksi</span>
              <span className="font-mono font-semibold text-[#09090B]">{orderCode}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#71717A]">Waktu Bayar</span>
              <span className="text-[#71717A]">{formattedDate}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#71717A]">Metode Bayar</span>
              <span className="font-semibold text-[#09090B]">{paymentMethodLabel}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#71717A]">Status</span>
              <span className="font-semibold text-[#059669]">Lunas</span>
            </div>

            <Separator className="my-2 bg-[#F4F4F5]" />

            <button
              type="button"
              onClick={handleDownloadReceipt}
              className="border-specular-neutral flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-white text-[13px] font-semibold text-[#18181B] transition-colors hover:bg-zinc-50 active:scale-98"
            >
              <ArrowDownToLine className="size-3.5" />
              <span>Unduh Struk</span>
            </button>

            <form onSubmit={handleSendEmail} className="mt-2 flex items-center gap-1.5">
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Kirim E-Receipt ke email..."
                className="h-9 min-w-0 flex-1 rounded-lg border border-[#D4D4D8] bg-white px-2.5 text-[12px] text-[#09090B] outline-none placeholder:text-[#A1A1AA] focus:border-[#09090B]"
              />
              <button
                type="submit"
                disabled={!emailInput.trim() || emailReceiptMutation.isPending}
                className="flex h-9 shrink-0 items-center justify-center gap-1 rounded-lg bg-[#18181B] px-3 text-[12px] font-semibold whitespace-nowrap text-white disabled:opacity-40"
              >
                <Mail className="size-3.5" />
                <span>{emailReceiptMutation.isPending ? "..." : "Kirim"}</span>
              </button>
            </form>
          </div>
        </motion.div>

        <div className="mt-2 flex w-full max-w-[342px] flex-col gap-2">
          <div className="flex items-center justify-center gap-2">
            <Link
              href={qrRoute.buildPath("status") as Route}
              className="border-specular-neutral inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 text-[13px] font-semibold whitespace-nowrap text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-98"
            >
              <CheckCircle2 className="size-3.5 shrink-0 text-[#059669]" />
              <span>Status Pesanan</span>
            </Link>

            {!ratingSubmitted && (
              <button
                type="button"
                onClick={() => setShowRating((prev) => !prev)}
                className="border-specular-neutral inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 text-[13px] font-semibold whitespace-nowrap text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-98"
              >
                <Star className="size-3.5 shrink-0 text-[#F59E0B]" />
                <span>Beri Penilaian</span>
              </button>
            )}
          </div>

          {ratingSubmitted ? (
            <p className="py-1 text-center text-[12.5px] font-medium text-[#059669]">
              Terima kasih atas penilaian Anda untuk {outletName}.
            </p>
          ) : (
            showRating && (
              <div className="border-specular-neutral rounded-[14px] bg-white p-3.5 shadow-2xs">
                <p className="text-center text-[12.5px] font-medium text-[#09090B]">
                  Bagaimana pengalaman Anda hari ini?
                </p>
                <div className="mt-2.5 flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Beri ${star} bintang`}
                      className="cursor-pointer p-1 transition-transform active:scale-90"
                    >
                      <Star
                        className={`size-6 ${
                          star <= rating ? "fill-[#F59E0B] text-[#F59E0B]" : "text-zinc-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={ratingNote}
                  onChange={(e) => setRatingNote(e.target.value)}
                  placeholder="Catatan singkat (opsional)"
                  className="mt-2.5 h-9 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 text-[12px] text-[#09090B] outline-none placeholder:text-[#A1A1AA] focus:border-[#09090B] focus:bg-white"
                />
                <button
                  type="button"
                  disabled={rating === 0}
                  onClick={() => {
                    // shortcut: client-only thank-you until a backend reviews endpoint is added.
                    setRatingSubmitted(true);
                    setShowRating(false);
                    toast.success("Terima kasih atas penilaian Anda!");
                  }}
                  className="mt-2.5 flex h-9 w-full cursor-pointer items-center justify-center rounded-lg bg-[#18181B] text-[12.5px] font-semibold text-white transition hover:bg-[#27272A] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Kirim Penilaian
                </button>
              </div>
            )
          )}
        </div>
      </main>

      <footer className="pt-2 pb-6 text-center">
        <Link
          href={qrRoute.buildPath("menu") as Route}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#71717A] transition-colors hover:text-[#09090B]"
        >
          <span>Kembali ke Menu Utama</span>
        </Link>
      </footer>
    </div>
  );
}
