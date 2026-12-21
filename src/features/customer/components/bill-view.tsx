"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, ReceiptText } from "lucide-react";

import { PaymentMethodBrandBadge } from "@/components/shared/payment-brand-logos";
import { Separator } from "@/components/ui/separator";
import { PAYMENT_CHANNELS, PaymentDrawer } from "@/features/customer/components/payment-drawer";
import { QrPaidTransitionOverlay } from "@/features/customer/components/qr-paid-transition-overlay";
import { useQrRoute } from "@/features/customer/qr-context";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";
import { calculateCustomerBillTotals } from "@/features/customer/utils/bill-calculation";

export interface BillViewProps {
  tableId: string;
}

export function BillView({ tableId }: BillViewProps) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableId);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedChannelId, setSelectedChannelId] = useState("channel-qris");
  const [showPaidTransition, setShowPaidTransition] = useState(false);
  const wasUnpaidRef = useRef(false);

  const { cart, batches, activeVoucher, getConsolidatedItems } = useCustomerStore();

  const { sessionQuery, isExpiredOrInvalid } = useQrSessionGuard(qrRoute.token, {
    refetchInterval: 8_000,
  });

  const serverSession = sessionQuery.data?.session ?? null;
  const isPaid = serverSession?.payment_status === "paid";

  useEffect(() => {
    if (!serverSession) return;
    if (!isPaid) {
      wasUnpaidRef.current = true;
    } else if (wasUnpaidRef.current) {
      wasUnpaidRef.current = false;
      setShowPaidTransition(true);
    }
  }, [isPaid, serverSession]);

  const settings = sessionQuery.data?.settings ?? qrRoute.settings ?? null;
  const outletName = sessionQuery.data?.outlet?.name ?? qrRoute.outlet?.name ?? "JaMeja";
  const tableCode = sessionQuery.data?.table.code ?? qrRoute.tableCode;

  const availableChannels = useMemo(() => {
    const enabled = settings?.enabled_payment_methods;
    if (!enabled || enabled.length === 0) return PAYMENT_CHANNELS;
    const allowed = new Set(enabled);
    const filtered = PAYMENT_CHANNELS.filter((ch) => allowed.has(ch.methodKey));
    return filtered.length > 0 ? filtered : PAYMENT_CHANNELS;
  }, [settings?.enabled_payment_methods]);

  const activeChannel =
    availableChannels.find((ch) => ch.id === selectedChannelId) ?? availableChannels[0];

  if (qrRoute.isResolving || isExpiredOrInvalid || (sessionQuery.isPending && !serverSession)) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
        {isExpiredOrInvalid ? "Sesi meja berakhir. Mengalihkan..." : "Memuat tagihan meja..."}
      </div>
    );
  }

  if (!serverSession && batches.length === 0 && cart.length === 0) {
    return (
      <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] text-[#09090B] antialiased">
        <header className="relative flex items-center justify-between bg-white px-4 pt-4 pb-2">
          <Link
            href={qrRoute.buildPath("menu") as Route}
            className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
            aria-label="Kembali ke Menu"
          >
            <ChevronLeft className="size-6 text-[#09090B]" />
          </Link>
          <h1 className="text-[17px] font-semibold text-[#09090B]">Tagihan Meja</h1>
          <div className="size-9" />
        </header>

        <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <ReceiptText className="size-10 text-zinc-400" strokeWidth={1.5} />
          <h2 className="mt-4 text-[18px] font-semibold text-[#09090B]">Belum Ada Pesanan Aktif</h2>
          <p className="mt-1 max-w-[280px] text-[13px] text-zinc-500">
            Meja {tableCode} belum memiliki pesanan yang dikirim ke dapur.
          </p>
          <Link
            href={qrRoute.buildPath("menu") as Route}
            className="mt-6 flex h-[44px] items-center justify-center rounded-xl bg-[#F59E0B] px-6 text-[14px] font-semibold whitespace-nowrap text-white shadow-xs transition-all hover:bg-[#D97706] active:scale-95"
          >
            Mulai Pesan Menu
          </Link>
        </main>
      </div>
    );
  }

  const orderedItems = (() => {
    if (serverSession?.items && serverSession.items.length > 0) {
      return serverSession.items.map((it) => ({
        id: String(it.id),
        name: `${it.quantity}x ${it.menu_name}`,
        totalPrice: it.line_total,
      }));
    }

    const consolidated = getConsolidatedItems();
    if (consolidated.length > 0) {
      return consolidated.map((it) => ({
        id: it.id,
        name: `${it.quantity}x ${it.name}`,
        totalPrice: it.totalPrice,
      }));
    }

    if (cart.length > 0) {
      return cart.map((c) => ({
        id: c.cartItemId,
        name: `${c.quantity}x ${c.menuItem.name}`,
        totalPrice: c.totalItemPrice,
      }));
    }

    return [];
  })();

  const fallbackTotals = calculateCustomerBillTotals({
    cart,
    batches,
    activeVoucher,
    settings,
  });

  const taxPercent = serverSession?.tax_percent ?? settings?.tax_percent ?? 0;
  const servicePercent =
    serverSession?.service_charge_percent ?? settings?.service_charge_percent ?? 0;

  const subtotal = serverSession ? serverSession.subtotal : fallbackTotals.subtotal;
  const discountAmount = serverSession
    ? serverSession.discount_amount
    : fallbackTotals.discountAmount;
  const pb1 = serverSession ? serverSession.tax_amount : fallbackTotals.pb1;
  const service = serverSession ? serverSession.service_charge_amount : fallbackTotals.service;
  const rounding = serverSession ? serverSession.rounding_amount : fallbackTotals.rounding;
  const finalBillTotal = serverSession
    ? serverSession.remaining_amount > 0
      ? serverSession.remaining_amount
      : serverSession.total_amount
    : fallbackTotals.grandTotal;

  const paymentStatusLabel =
    serverSession?.payment_status_label ??
    (isPaid
      ? "Lunas"
      : serverSession?.payment_status === "partially_paid"
        ? "Dibayar Sebagian"
        : "Belum Dibayar");

  const taxSummaryParts: string[] = [];
  if (taxPercent > 0) taxSummaryParts.push(`PB1 ${taxPercent}%`);
  if (servicePercent > 0) taxSummaryParts.push(`Service Charge ${servicePercent}%`);

  const handlePayClick = () => {
    if (isPaid) {
      router.push(qrRoute.buildPath("bayar/success") as Route);
      return;
    }
    if (activeChannel.methodKey === "card") {
      router.push(qrRoute.buildPath("bayar/card") as Route);
    } else if (activeChannel.methodKey === "ewallet") {
      router.push(qrRoute.buildPath("bayar/ewallet") as Route);
    } else if (activeChannel.methodKey === "cash") {
      router.push(qrRoute.buildPath("bayar/cash") as Route);
    } else {
      router.push(qrRoute.buildPath("bayar") as Route);
    }
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B] antialiased">
      <header className="relative flex items-center justify-between bg-white px-4 pt-4 pb-2">
        <Link
          href={qrRoute.buildPath("status") as Route}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Status Pesanan"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Tagihan Meja</h1>
        <div className="size-9" />
      </header>

      <main className="flex-1 space-y-3.5 px-4 pt-2.5">
        <div className="border-specular-neutral overflow-hidden rounded-[16px] bg-white shadow-2xs">
          <div className="p-4 pb-3">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[12px] text-[#71717A]">{outletName} · Dine-In</span>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium text-[#3F3F46]">
                <span
                  className={`size-1.5 rounded-full ${isPaid ? "bg-[#059669]" : "bg-[#F59E0B]"}`}
                />
                {paymentStatusLabel}
              </span>
            </div>

            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <h2 className="text-[19px] font-semibold tracking-tight text-[#09090B]">
                Meja {tableCode}
              </h2>
              <span className="shrink-0 font-mono text-[11px] text-[#71717A]">
                {serverSession?.code ?? "DRAFT"}
              </span>
            </div>

            <span className="mt-0.5 block text-[12px] text-[#71717A]">
              {serverSession?.created_at
                ? `${new Date(serverSession.created_at).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })} · ${new Date(serverSession.created_at).toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })} WIB`
                : "Sesi aktif"}
            </span>
          </div>

          <div className="relative flex h-4 w-full items-center">
            <div className="absolute -left-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
            <div className="mx-3.5 w-full border-b border-[#E4E4E7]" />
            <div className="absolute -right-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
          </div>

          <div className="space-y-2.5 p-4 py-3">
            {orderedItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 text-[13.5px]">
                <span className="min-w-0 truncate font-normal text-[#18181B]">{item.name}</span>
                <span className="shrink-0 font-mono text-[14px] font-semibold text-[#09090B] tabular-nums">
                  Rp {item.totalPrice.toLocaleString("id-ID")}
                </span>
              </div>
            ))}
          </div>

          <div className="relative flex h-4 w-full items-center">
            <div className="absolute -left-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
            <div className="mx-3.5 w-full border-b border-[#E4E4E7]" />
            <div className="absolute -right-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
          </div>

          <div className="space-y-2 p-4 pt-3 pb-4">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#71717A]">Subtotal ({orderedItems.length} Item)</span>
              <span className="font-mono text-[13px] font-medium text-[#27272A] tabular-nums">
                Rp {subtotal.toLocaleString("id-ID")}
              </span>
            </div>

            {discountAmount > 0 && (
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#71717A]">
                  Diskon{serverSession?.voucher_code ? ` (${serverSession.voucher_code})` : ""}
                </span>
                <span className="font-mono text-[13px] font-semibold text-[#059669] tabular-nums">
                  -Rp {discountAmount.toLocaleString("id-ID")}
                </span>
              </div>
            )}

            {(pb1 > 0 || taxPercent > 0) && (
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#71717A]">PB1 Pajak Resto ({taxPercent}%)</span>
                <span className="font-mono text-[13px] font-medium text-[#27272A] tabular-nums">
                  Rp {pb1.toLocaleString("id-ID")}
                </span>
              </div>
            )}

            {(service > 0 || servicePercent > 0) && (
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#71717A]">Service Charge ({servicePercent}%)</span>
                <span className="font-mono text-[13px] font-medium text-[#27272A] tabular-nums">
                  Rp {service.toLocaleString("id-ID")}
                </span>
              </div>
            )}

            {rounding !== 0 && (
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#71717A]">Pembulatan</span>
                <span className="font-mono text-[13px] font-medium text-[#27272A] tabular-nums">
                  Rp {rounding.toLocaleString("id-ID")}
                </span>
              </div>
            )}

            <Separator className="my-1 bg-[#E4E4E7]" />

            <div className="flex items-baseline justify-between pt-1">
              <span className="text-[14px] font-semibold tracking-wide text-[#09090B]">
                {serverSession && serverSession.paid_amount > 0 && !isPaid
                  ? "SISA TAGIHAN"
                  : "TOTAL TAGIHAN"}
              </span>
              <span className="font-mono text-[22px] font-semibold text-[#09090B] tabular-nums">
                Rp {finalBillTotal.toLocaleString("id-ID")}
              </span>
            </div>

            {taxSummaryParts.length > 0 && (
              <span className="block pt-0.5 text-[11px] text-[#A1A1AA]">
                Harga sudah termasuk {taxSummaryParts.join(" dan ")}
              </span>
            )}
          </div>
        </div>

        {!isPaid && (
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="border-specular-neutral flex min-h-[64px] w-full items-center justify-between gap-3 rounded-[14px] bg-white px-3.5 py-2.5 text-left shadow-2xs transition-transform hover:bg-zinc-50 active:scale-98"
          >
            <div className="flex min-w-0 items-center gap-3">
              <PaymentMethodBrandBadge kind={activeChannel.type} size="md" cashStyle="mascot" />
              <div className="flex min-w-0 flex-col">
                <span className="text-[11px] font-medium text-[#71717A]">Metode Pembayaran</span>
                <span className="truncate text-[13.5px] font-semibold text-[#09090B]">
                  {activeChannel.title}
                </span>
              </div>
            </div>
            <ChevronRight className="size-4 shrink-0 text-zinc-500" />
          </button>
        )}
      </main>

      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex min-h-[62px] w-full items-center justify-between gap-3 rounded-[16px] bg-white px-4 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <div className="flex min-w-0 flex-col">
            <span className="text-[11px] font-medium text-[#71717A]">Total Pembayaran</span>
            <span className="truncate font-mono text-[20px] font-semibold text-[#09090B] tabular-nums">
              Rp {finalBillTotal.toLocaleString("id-ID")}
            </span>
          </div>

          <button
            type="button"
            onClick={handlePayClick}
            className="border-specular-status flex h-[46px] shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-6 text-[14px] font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-95"
          >
            {isPaid ? "Lihat Struk" : "Bayar"}
          </button>
        </div>
      </div>

      <PaymentDrawer
        tableParam={tableId}
        tableCode={tableCode}
        enabledMethods={settings?.enabled_payment_methods}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        selectedChannelId={activeChannel.id}
        onSelectChannel={setSelectedChannelId}
      />

      <QrPaidTransitionOverlay
        isVisible={showPaidTransition}
        amountRp={serverSession?.total_amount ?? finalBillTotal}
        redirectHref={qrRoute.buildPath("bayar/success")}
      />
    </div>
  );
}
