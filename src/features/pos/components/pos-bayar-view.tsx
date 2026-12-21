"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { Users, CheckCircle2, Download, RotateCcw, Printer, X } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ALL_CARD_EDC_BRANDS,
  EWALLET_BRANDS,
  PaymentBrandLogo,
  PaymentBrandStrip,
  QRIS_SUPPORT_BRANDS,
} from "@/components/shared/payment-brand-logos";
import { PaymentMethodSelector } from "@/components/shared/payment-method-selector";
import { useSession } from "@/features/auth/hooks";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import {
  buildThermalReceiptHtml,
  printHtmlDocument,
  printOrderReceipt,
  type ThermalReceiptPayload,
} from "@/lib/thermal-print";
import { toastAction } from "@/lib/toast-action";
import {
  closeTableSession,
  createQrisPayment,
  fetchBillSplits,
  fetchOrderDetail,
  fetchOrderPayments,
  fetchOrders,
  fetchPosTables,
  mapUiPaymentMethodToBe,
  recordManualPayment,
  refundOrderPayment,
} from "../api";
import { useOutletRealtime } from "../hooks/use-outlet-realtime";

function formatIdr(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

interface PosBayarViewProps {
  tableParam?: string;
  orderIdParam?: string;
  billSplitIdParam?: string;
}

export function PosBayarView({ tableParam, orderIdParam, billSplitIdParam }: PosBayarViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { currentOutlet, user } = useSession();

  useOutletRealtime({
    outletId: currentOutlet?.id,
    listenCashier: true,
    listenOrders: true,
  });

  const parsedOrderId = useMemo(() => {
    if (!orderIdParam) return null;
    const match = orderIdParam.match(/\d+/);
    return match ? Number(match[0]) : null;
  }, [orderIdParam]);
  const [receiptPreview, setReceiptPreview] = useState<ThermalReceiptPayload | null>(null);

  const activeSplitId = useMemo(() => {
    if (!billSplitIdParam) return null;
    const match = billSplitIdParam.match(/\d+/);
    return match ? Number(match[0]) : null;
  }, [billSplitIdParam]);

  const tablesQuery = useQuery({
    queryKey: queryKeys.tables.list(),
    queryFn: fetchPosTables,
    enabled: parsedOrderId === null,
  });

  const activeOrdersQuery = useQuery({
    queryKey: queryKeys.orders.list({ active: true }),
    queryFn: () => fetchOrders({ active: true, per_page: 50 }),
    enabled: parsedOrderId === null,
  });

  const resolvedOrderId = useMemo(() => {
    if (parsedOrderId !== null) return parsedOrderId;
    const activeOrders = activeOrdersQuery.data ?? [];
    if (tableParam) {
      const normalized = tableParam.toLowerCase();
      const matchedTable = (tablesQuery.data ?? []).find(
        (t) =>
          String(t.id) === tableParam ||
          t.code.toLowerCase() === normalized ||
          t.code.toLowerCase() === `t-${normalized}`,
      );
      if (matchedTable) {
        const orderForTable = activeOrders.find((o) => o.dining_table_id === matchedTable.id);
        if (orderForTable) return orderForTable.id;
      }
    }
    return activeOrders.find((o) => o.payment_status !== "paid")?.id ?? activeOrders[0]?.id ?? null;
  }, [parsedOrderId, tableParam, tablesQuery.data, activeOrdersQuery.data]);

  const orderQuery = useQuery({
    queryKey: queryKeys.orders.detail(resolvedOrderId ?? "none"),
    queryFn: () => fetchOrderDetail(resolvedOrderId!),
    enabled: resolvedOrderId !== null,
    refetchOnMount: "always",
  });

  const paymentsQuery = useQuery({
    queryKey: queryKeys.payments.detail(resolvedOrderId ?? "none"),
    queryFn: () => fetchOrderPayments(resolvedOrderId!),
    enabled: resolvedOrderId !== null,
    refetchOnMount: "always",
    refetchInterval: (q) => (q.state.data?.latest_payment?.status === "pending" ? 5000 : false),
  });

  const splitsQuery = useQuery({
    queryKey: [...queryKeys.orders.detail(resolvedOrderId ?? "none"), "splits"],
    queryFn: () => fetchBillSplits(resolvedOrderId!),
    enabled: resolvedOrderId !== null,
    refetchOnMount: "always",
  });

  const [selectedSplitId, setSelectedSplitId] = useState<number | null>(null);
  const splits = useMemo(() => splitsQuery.data?.splits ?? [], [splitsQuery.data]);

  const order = orderQuery.data;
  const items = useMemo(
    () => (order?.items ?? []).filter((item) => !item.voided_at),
    [order?.items],
  );
  const activeSplit = useMemo(() => {
    if (splits.length === 0) return null;
    if (selectedSplitId !== null) {
      const manual = splits.find((s) => s.id === selectedSplitId);
      if (manual) return manual;
    }
    const fromParam = activeSplitId ? splits.find((s) => s.id === activeSplitId) : undefined;
    if (fromParam && fromParam.remaining_amount > 0) return fromParam;
    return splits.find((s) => s.remaining_amount > 0) ?? fromParam ?? splits[0] ?? null;
  }, [splits, selectedSplitId, activeSplitId]);

  const dueAmount = useMemo(() => {
    if (activeSplit) return Math.max(0, activeSplit.remaining_amount);
    if (!order) return 0;
    if (order.payment_status === "paid") return 0;
    return typeof order.remaining_amount === "number"
      ? Math.max(0, order.remaining_amount)
      : order.total_amount;
  }, [order, activeSplit]);

  const [paymentMethod, setPaymentMethod] = useState<string>("cash");
  const [cashGivenOverride, setCashGivenOverride] = useState<number | null>(null);
  const [referenceInput, setReferenceInput] = useState<string>("");
  const [refundReason, setRefundReason] = useState<string>("");
  const [showRefundBox, setShowRefundBox] = useState<boolean>(false);

  const cashGiven = cashGivenOverride ?? (dueAmount > 0 ? dueAmount : 0);
  const changeAmount = Math.max(0, cashGiven - dueAmount);
  const latestPayment = paymentsQuery.data?.latest_payment ?? null;
  const hasUnpaidSplits = splits.some((s) => s.remaining_amount > 0);
  const isPaid = order?.payment_status === "paid" || (!hasUnpaidSplits && dueAmount === 0);

  const presets = useMemo(() => {
    if (dueAmount <= 0) return [];
    const round50 = Math.ceil(dueAmount / 50000) * 50000;
    const round100 = Math.ceil(dueAmount / 100000) * 100000;
    const values = Array.from(
      new Set([dueAmount, round50, round100, Math.max(round100 + 100000, 500000)]),
    ).slice(0, 4);
    return values.map((v, i) => ({
      label: i === 0 ? "Uang Pas" : formatIdr(v),
      value: v,
    }));
  }, [dueAmount]);

  const invalidatePaymentState = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.payments.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.customerRequests.all }),
    ]);
  };

  const payMutation = useMutation({
    mutationFn: async () => {
      if (!order) throw new Error("Pesanan belum dipilih.");
      if (dueAmount <= 0) throw new Error("Tagihan sudah lunas.");

      const mapped = mapUiPaymentMethodToBe(paymentMethod);
      if (mapped.kind === "qris") {
        return createQrisPayment(order.id, activeSplit?.id ?? null);
      }

      if (mapped.manualMethod === "cash" && cashGiven < dueAmount) {
        throw new Error("Nominal tunai belum mencukupi sisa tagihan.");
      }

      return recordManualPayment(order.id, {
        amount: dueAmount,
        method: mapped.manualMethod,
        bill_split_id: activeSplit?.id ?? null,
        reference: referenceInput.trim() || null,
        notes:
          mapped.manualMethod === "cash"
            ? `Tunai diterima ${formatIdr(cashGiven)}, kembalian ${formatIdr(changeAmount)}`
            : `Pembayaran ${paymentMethod.toUpperCase()}`,
      });
    },
    onSuccess: async (res) => {
      setCashGivenOverride(null);
      setSelectedSplitId(null);
      await invalidatePaymentState();
      if (res.payment.status === "pending") {
        toastAction("info", `QRIS ${res.order.code} dibuat · Menunggu scan pembayaran`);
      } else {
        toastAction("save", `Pembayaran ${res.order.code} tercatat (${res.payment.status_label})`);
      }
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const closeTableMutation = useMutation({
    mutationFn: async () => {
      if (!order?.dining_table_id) throw new Error("Meja tidak ditemukan.");
      return closeTableSession(order.dining_table_id, "Checkout kasir selesai");
    },
    onSuccess: async () => {
      await invalidatePaymentState();
      toastAction("save", "Meja berhasil ditutup & kembali tersedia");
      router.push("/pos" as Route);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const refundMutation = useMutation({
    mutationFn: async () => {
      if (!order) throw new Error("Pesanan tidak ditemukan.");
      if (refundReason.trim().length < 3) {
        throw new Error("Alasan refund wajib diisi minimal 3 karakter.");
      }
      return refundOrderPayment(order.id, refundReason.trim());
    },
    onSuccess: async (res) => {
      await invalidatePaymentState();
      setShowRefundBox(false);
      setRefundReason("");
      toastAction("reject", `Refund penuh untuk ${res.order.code} berhasil diproses`);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const tableCode = order?.dining_table?.code ?? tableParam ?? "-";

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-white select-none dark:bg-zinc-950">
      <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-3">
          <Link
            href="/pos"
            title="Kembali ke POS"
            className="flex h-[26.35px] w-[28px] items-center justify-center rounded-lg bg-[#18181B] text-white shadow-xs transition hover:opacity-90 active:scale-95 dark:bg-zinc-800"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 6h16" />
              <path d="M7 6v12" />
              <path d="M17 6v12" />
              <path d="M4 10h16" />
            </svg>
          </Link>

          <div className="h-3.5 w-px bg-[#E4E4E7] dark:bg-zinc-800" />

          <span className="text-[13px] font-normal text-[#71717A] dark:text-zinc-400">
            POS / Bayar Kasir · Meja {tableCode}
          </span>
        </div>

        <span className="text-xs font-medium text-zinc-500">{user?.name ?? "Kasir"}</span>
      </header>

      {orderQuery.isError ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
          <p className="text-sm font-semibold text-zinc-900">Gagal memuat tagihan kasir</p>
          <p className="text-xs text-zinc-500">{toApiError(orderQuery.error).message}</p>
          <Link href="/pos" className="mt-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs text-white">
            Kembali ke Denah Meja
          </Link>
        </div>
      ) : !order ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center text-xs text-zinc-500">
          {resolvedOrderId === null && !activeOrdersQuery.isLoading
            ? "Belum ada pesanan aktif yang perlu dibayar."
            : "Memuat rincian tagihan..."}
        </div>
      ) : (
        <div className="flex flex-1 overflow-hidden">
          <main className="flex flex-1 flex-col overflow-y-auto bg-[#FAFAFA] p-5 xl:p-6 dark:bg-zinc-950/60">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-[18px] font-semibold text-[#18181B] dark:text-zinc-100">
                  Konfirmasi Tagihan Meja {tableCode}
                  {activeSplit ? ` · ${activeSplit.label}` : ""}
                </h1>
                <p className="mt-0.5 text-[12px] font-medium text-[#71717A] dark:text-zinc-400">
                  Order: {order.code} · {order.payment_status_label ?? order.payment_status} ·
                  Opened by {order.opened_by?.name ?? "Staff"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-medium text-[#92400E]">
                  <Users className="size-3.5" />
                  <span>{order.dining_table?.status_label ?? "Aktif"}</span>
                </span>
                {isPaid && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-medium text-[#166534]">
                    <CheckCircle2 className="size-3.5" />
                    <span>Lunas</span>
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-1 flex-col gap-4 xl:flex-row">
              <div className="border-specular-neutral flex flex-1 flex-col rounded-xl bg-white p-4 shadow-2xs xl:max-w-[580px] xl:p-5 dark:bg-zinc-900">
                <h2 className="text-[14px] font-semibold text-[#18181B] dark:text-zinc-100">
                  Daftar Menu Dipesan ({items.length} Item)
                </h2>

                <div className="mt-3 flex flex-1 flex-col gap-2.5 overflow-y-auto">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="border-specular-neutral flex min-h-[49px] items-center justify-between rounded-lg bg-[#FAFAFA] px-3 py-2 dark:bg-zinc-800/50"
                    >
                      <div className="flex flex-col">
                        <span className="text-[13px] font-semibold text-[#18181B] dark:text-zinc-200">
                          {item.menu_name} ({item.quantity}x)
                        </span>
                        <span className="text-[11px] font-normal text-[#71717A]">
                          {formatIdr(item.unit_price)} / porsi
                          {item.notes ? ` · ${item.notes}` : ""}
                        </span>
                      </div>

                      <div className="flex flex-col items-end">
                        <span className="text-[13px] font-semibold text-[#09090B] tabular-nums dark:text-zinc-100">
                          {formatIdr(item.line_total)}
                        </span>
                        <span className="text-[10px] font-medium text-[#059669]">
                          {item.status_label ?? item.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex w-full shrink-0 flex-col gap-3.5 xl:w-[360px]">
                <div className="border-specular-neutral flex flex-col gap-3 rounded-xl bg-white p-4 shadow-2xs xl:p-5 dark:bg-zinc-900">
                  <h2 className="text-[14px] font-semibold text-[#18181B] dark:text-zinc-100">
                    Rincian Tagihan
                  </h2>

                  <div className="space-y-2 text-[12px]">
                    <div className="flex items-center justify-between">
                      <span className="text-[#71717A]">Subtotal Menu</span>
                      <span className="font-medium tabular-nums">{formatIdr(order.subtotal)}</span>
                    </div>
                    {order.discount_amount > 0 && (
                      <div className="flex items-center justify-between text-emerald-700">
                        <span>Diskon</span>
                        <span className="font-medium tabular-nums">
                          -{formatIdr(order.discount_amount)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-[#71717A]">
                        Service Charge ({order.service_charge_percent}%)
                      </span>
                      <span className="font-medium tabular-nums">
                        {formatIdr(order.service_charge_amount)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#71717A]">Pajak Resto ({order.tax_percent}%)</span>
                      <span className="font-medium tabular-nums">
                        {formatIdr(order.tax_amount)}
                      </span>
                    </div>
                    {order.rounding_amount !== 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-[#71717A]">Pembulatan</span>
                        <span className="font-medium tabular-nums">
                          {formatIdr(order.rounding_amount)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between border-t border-zinc-200 pt-2">
                      <span className="font-semibold text-zinc-900">Total Tagihan</span>
                      <span className="font-bold tabular-nums">
                        {formatIdr(order.total_amount)}
                      </span>
                    </div>
                    {order.paid_amount > 0 && (
                      <div className="flex items-center justify-between text-emerald-700">
                        <span>Sudah Dibayar</span>
                        <span className="font-semibold tabular-nums">
                          -{formatIdr(order.paid_amount)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-[15px] font-bold text-zinc-900">
                      <span>Sisa Bayar</span>
                      <span className="tabular-nums">{formatIdr(dueAmount)}</span>
                    </div>
                  </div>
                </div>

                {order.paid_amount > 0 && (
                  <div className="border-specular-neutral rounded-xl bg-white p-4">
                    <button
                      type="button"
                      onClick={() => setShowRefundBox((prev) => !prev)}
                      className="flex w-full cursor-pointer items-center justify-between text-xs font-semibold text-rose-600"
                    >
                      <span className="flex items-center gap-1.5">
                        <RotateCcw className="size-3.5" />
                        Refund Pembayaran
                      </span>
                      <span>{showRefundBox ? "Tutup" : "Buka"}</span>
                    </button>

                    {showRefundBox && (
                      <div className="mt-3 space-y-2">
                        <input
                          type="text"
                          value={refundReason}
                          onChange={(e) => setRefundReason(e.target.value)}
                          placeholder="Alasan refund (wajib min. 3 karakter)"
                          className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-xs"
                        />
                        <button
                          type="button"
                          disabled={refundMutation.isPending}
                          onClick={() => refundMutation.mutate()}
                          className="h-9 w-full cursor-pointer rounded-lg bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                        >
                          {refundMutation.isPending ? "Memproses Refund..." : "Konfirmasi Refund"}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </main>

          <aside className="flex w-[400px] shrink-0 flex-col justify-between overflow-y-auto border-l border-[#E4E4E7] bg-white p-4 xl:p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="space-y-3.5">
              <div>
                <h2 className="text-[16px] font-semibold text-[#18181B] dark:text-zinc-100">
                  Metode Pembayaran
                </h2>
                <p className="mt-0.5 text-[12px] font-medium text-[#71717A] tabular-nums">
                  Sisa Tagihan: {formatIdr(dueAmount)}
                </p>
              </div>

              {splits.length > 0 && !isPaid && (
                <div className="border-specular-neutral flex flex-col gap-2 rounded-[10px] bg-[#FAFAFA] p-3">
                  <span className="text-[11px] font-semibold text-[#52525B]">
                    Pilih Split Tagihan
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {splits.map((split) => {
                      const splitDone = split.remaining_amount <= 0;
                      const selected = activeSplit?.id === split.id;
                      return (
                        <button
                          key={split.id}
                          type="button"
                          disabled={splitDone}
                          onClick={() => {
                            setSelectedSplitId(split.id);
                            setCashGivenOverride(null);
                          }}
                          className={`flex flex-col items-start rounded-lg border px-2.5 py-2 text-left text-[11px] transition ${
                            splitDone
                              ? "cursor-default border-emerald-200 bg-emerald-50 text-emerald-700"
                              : selected
                                ? "cursor-pointer border-[#18181B] bg-white font-semibold text-[#18181B] shadow-2xs"
                                : "cursor-pointer border-zinc-200 bg-white text-[#52525B] hover:border-zinc-400"
                          }`}
                        >
                          <span className="truncate font-semibold">{split.label}</span>
                          <span className="tabular-nums">
                            {splitDone ? "Lunas" : formatIdr(split.remaining_amount)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} />

              {paymentMethod === "cash" && dueAmount > 0 && (
                <div className="border-specular-neutral flex flex-col gap-2.5 rounded-[10px] bg-[#FAFAFA] p-3.5">
                  <span className="text-[12px] font-semibold text-[#52525B]">
                    Nominal Tunai Diterima
                  </span>

                  <div className="grid grid-cols-2 gap-1.5">
                    {presets.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setCashGivenOverride(p.value)}
                        className={`flex h-[32px] cursor-pointer items-center justify-center rounded-[6px] px-2 text-[11.5px] font-medium whitespace-nowrap tabular-nums transition ${
                          cashGiven === p.value
                            ? "border-specular-status bg-white font-semibold text-[#18181B] [--specular-color:#09090B]"
                            : "border-specular-neutral bg-white text-[#18181B]"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={cashGiven}
                    onChange={(e) => setCashGivenOverride(Number(e.target.value) || 0)}
                    className="h-[42px] w-full rounded-lg border border-zinc-200 bg-white px-3 text-right text-[16px] font-semibold text-[#18181B] tabular-nums"
                  />

                  <div className="border-specular-status flex h-[42px] items-center justify-between rounded-lg bg-[#ECFDF5] px-3.5 [--specular-color:#10B981]">
                    <span className="text-[12px] font-semibold text-[#065F46]">
                      Kembalian Kasir:
                    </span>
                    <span className="text-[18px] font-semibold text-[#059669] tabular-nums">
                      {formatIdr(changeAmount)}
                    </span>
                  </div>
                </div>
              )}

              {(paymentMethod === "card" || paymentMethod === "ewallet") && dueAmount > 0 && (
                <div className="border-specular-neutral flex flex-col gap-2.5 rounded-[10px] bg-[#FAFAFA] p-3.5">
                  <label className="text-[12px] font-semibold text-[#52525B]">
                    Kode Referensi / Approval {paymentMethod === "card" ? "EDC" : "E-Wallet"}
                  </label>
                  <PaymentBrandStrip
                    brands={paymentMethod === "card" ? ALL_CARD_EDC_BRANDS : EWALLET_BRANDS}
                    size="xs"
                  />
                  <input
                    type="text"
                    value={referenceInput}
                    onChange={(e) => setReferenceInput(e.target.value)}
                    placeholder="Contoh: APPR-88412"
                    className="h-[38px] w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs text-zinc-900"
                  />
                </div>
              )}

              {paymentMethod === "qris" && latestPayment?.method === "qris" && (
                <div className="border-specular-neutral flex flex-col items-center gap-2.5 rounded-[10px] bg-[#FAFAFA] p-4 text-center">
                  <PaymentBrandLogo brand="qris" size="md" />
                  {latestPayment.qr_url ? (
                    <Image
                      src={latestPayment.qr_url}
                      alt="QRIS Code"
                      width={160}
                      height={160}
                      unoptimized
                      className="rounded-lg border border-zinc-200 bg-white p-1"
                    />
                  ) : (
                    <Image
                      src="/images/qris-code.png"
                      alt="QRIS Code"
                      width={140}
                      height={140}
                      className="rounded-lg border border-zinc-200 bg-white object-contain p-1"
                    />
                  )}
                  <a
                    href={latestPayment.qr_url ?? "/images/qris-code.png"}
                    download={`QRIS-JaMeja-${order.code}.png`}
                    target={latestPayment.qr_url ? "_blank" : undefined}
                    rel={latestPayment.qr_url ? "noopener noreferrer" : undefined}
                    onClick={() => toast.success("Kode QRIS berhasil diunduh")}
                    className="border-specular-neutral inline-flex h-[34px] cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-white px-3.5 text-[12px] font-semibold text-[#09090B] shadow-2xs transition hover:bg-zinc-50 active:scale-95"
                  >
                    <Download className="size-3.5 text-[#18181B]" />
                    <span>Unduh QRIS</span>
                  </a>
                  <span className="text-xs font-semibold text-zinc-900">
                    Status QRIS: {latestPayment.status_label}
                  </span>
                  <PaymentBrandStrip
                    brands={QRIS_SUPPORT_BRANDS}
                    size="xs"
                    className="justify-center"
                  />
                  {latestPayment.qr_string && (
                    <p className="w-full truncate text-[10px] text-zinc-500 tabular-nums">
                      {latestPayment.qr_string}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-2 pt-2">
              {!isPaid ? (
                <button
                  type="button"
                  onClick={() => payMutation.mutate()}
                  disabled={
                    payMutation.isPending || orderQuery.isFetching || splitsQuery.isFetching
                  }
                  className="border-specular-primary flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[10px] bg-[#18181B] bg-gradient-to-r from-[#52525B] to-[#0A0A0A] text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 disabled:opacity-50"
                >
                  {payMutation.isPending
                    ? "Memproses Pembayaran..."
                    : paymentMethod === "qris"
                      ? `Buat QRIS (${formatIdr(dueAmount)})`
                      : `Konfirmasi Bayar ${formatIdr(dueAmount)}`}
                </button>
              ) : (
                order.dining_table_id && (
                  <button
                    type="button"
                    onClick={() => closeTableMutation.mutate()}
                    disabled={closeTableMutation.isPending}
                    className="border-specular-primary flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[10px] bg-emerald-600 text-[13px] font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {closeTableMutation.isPending
                      ? "Menutup Meja..."
                      : `Tutup Meja ${tableCode} (Selesai)`}
                  </button>
                )
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await printOrderReceipt(order.id, undefined, {
                        previewOnly: true,
                      });
                      if (!res.dispatched) {
                        setReceiptPreview(res.payload);
                      }
                      toastAction(
                        "print",
                        res.dispatched
                          ? "Struk dikirim ke Print Agent"
                          : `Preview cetak ${isPaid ? "struk" : "bill"} dibuka`,
                      );
                    } catch (err) {
                      toast.error(toApiError(err).message);
                    }
                  }}
                  className="flex h-[38px] cursor-pointer items-center justify-center rounded-[10px] border border-zinc-200 text-[13px] font-medium text-[#18181B] transition hover:bg-zinc-50"
                >
                  {isPaid ? "Cetak Struk" : "Cetak Bill"}
                </button>
                <Link
                  href={`/pos/order/${order.id}` as Route}
                  className="flex h-[38px] items-center justify-center rounded-[10px] border border-zinc-200 text-[13px] font-medium text-[#18181B] transition hover:bg-zinc-50"
                >
                  Detail Order
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}

      {receiptPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Preview Struk Pembayaran"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[4px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReceiptPreview(null);
          }}
        >
          <div className="border-specular-neutral flex w-full max-w-[420px] flex-col overflow-hidden rounded-[16px] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3.5">
              <div>
                <h2 className="text-[15px] font-semibold text-[#09090B]">
                  {receiptPreview.type === "guest_check"
                    ? "Preview Bill Sementara"
                    : "Preview Struk Pembayaran"}
                </h2>
                <p className="text-xs text-[#71717A] tabular-nums">
                  {receiptPreview.order.code} · {receiptPreview.printer.width}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptPreview(null)}
                aria-label="Tutup preview struk"
                className="flex size-8 cursor-pointer items-center justify-center rounded-[8px] border border-zinc-200 text-zinc-600 transition hover:bg-zinc-50"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex max-h-[65dvh] justify-center overflow-auto bg-[#F8F8FA] p-4">
              <iframe
                title="Preview Struk Thermal"
                srcDoc={buildThermalReceiptHtml(receiptPreview)}
                className="h-[420px] w-[320px] rounded-[8px] border border-zinc-200 bg-white shadow-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-zinc-200 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setReceiptPreview(null)}
                className="h-10 cursor-pointer rounded-[10px] border border-zinc-200 px-4 text-[13px] font-semibold text-[#09090B] transition hover:bg-zinc-50"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  printHtmlDocument(buildThermalReceiptHtml(receiptPreview));
                }}
                className="border-specular-primary flex h-10 cursor-pointer items-center gap-1.5 rounded-[10px] bg-[#09090B] px-4 text-[13px] font-semibold text-white transition hover:bg-zinc-800"
              >
                <Printer className="size-4" />
                <span>Cetak via Browser</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
