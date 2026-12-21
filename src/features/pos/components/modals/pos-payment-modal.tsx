"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Delete, Printer, Ticket, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  ALL_CARD_EDC_BRANDS,
  PaymentBrandLogo,
  PaymentBrandStrip,
  PaymentMethodBrandBadge,
  QRIS_SUPPORT_BRANDS,
} from "@/components/shared/payment-brand-logos";
import { PaymentSuccessMark } from "@/components/shared/payment-success-mark";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type PosPaymentTab = "tunai" | "qris" | "edc" | "lainnya";

export interface PosPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderCode?: string;
  tableLabel?: string;
  guestInfo?: string;
  itemCount?: number;
  subtotalRp?: number;
  discountPercent?: number;
  discountAmountRp?: number;
  taxPercent?: number;
  taxAmountRp?: number;
  serviceChargePercent?: number;
  serviceChargeAmountRp?: number;
  roundingIncrement?: number;
  roundingAmountRp?: number;
  totalDueRp?: number;
  onOpenSplitBill?: () => void;
  onPrintReceipt?: () => void | Promise<unknown>;
  onCloseTable?: () => void | Promise<unknown>;
  onConfirmPaid: (payload: {
    method: PosPaymentTab;
    totalPaidRp: number;
    cashReceivedRp: number;
    changeRp: number;
    reference?: string;
    notes?: string;
  }) => void | boolean | Promise<void | boolean>;
}

function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

const RUPIAH_DENOMINATIONS = [100000, 50000, 20000, 10000, 5000, 2000, 1000, 500, 200, 100];

function formatChangeBreakdown(amount: number): string | null {
  let remaining = Math.round(amount);
  if (remaining <= 0) return null;

  const parts: string[] = [];
  for (const denom of RUPIAH_DENOMINATIONS) {
    const qty = Math.floor(remaining / denom);
    if (qty <= 0) continue;
    remaining -= qty * denom;
    const unit = denom >= 1000 ? "lembar" : "koin";
    parts.push(`${qty} ${unit} Rp ${denom.toLocaleString("id-ID")}`);
  }

  return parts.length > 0 ? parts.join(", ") : null;
}

function stripMiddleDot(text: string): string {
  return text.replace(/\s*·\s*/g, " ").trim();
}

export function PosPaymentModal({
  isOpen,
  onClose,
  orderCode = "-",
  tableLabel = "Dine In",
  guestInfo = "Tamu",
  itemCount = 0,
  subtotalRp = 0,
  discountPercent = 0,
  discountAmountRp,
  taxPercent = 0,
  taxAmountRp,
  serviceChargePercent = 0,
  serviceChargeAmountRp,
  roundingIncrement = 0,
  roundingAmountRp,
  totalDueRp,
  onOpenSplitBill,
  onPrintReceipt,
  onCloseTable,
  onConfirmPaid,
}: PosPaymentModalProps) {
  const discountAmount =
    typeof discountAmountRp === "number"
      ? discountAmountRp
      : Math.round((subtotalRp * discountPercent) / 100);
  const afterDiscount = Math.max(0, subtotalRp - discountAmount);
  const serviceCharge =
    typeof serviceChargeAmountRp === "number"
      ? serviceChargeAmountRp
      : Math.round((afterDiscount * serviceChargePercent) / 100);
  const pb1Tax =
    typeof taxAmountRp === "number"
      ? taxAmountRp
      : Math.round(((afterDiscount + serviceCharge) * taxPercent) / 100);
  const computedBeforeRounding = afterDiscount + serviceCharge + pb1Tax;
  const hasAuthoritativeTotal = typeof totalDueRp === "number";
  const roundedCashTotal = hasAuthoritativeTotal
    ? Math.max(0, totalDueRp)
    : roundingIncrement > 0
      ? Math.round(computedBeforeRounding / roundingIncrement) * roundingIncrement
      : computedBeforeRounding;
  const rawTotal = hasAuthoritativeTotal ? Math.max(0, totalDueRp) : computedBeforeRounding;
  const cashRounding =
    typeof roundingAmountRp === "number" ? roundingAmountRp : roundedCashTotal - rawTotal;

  const [activeTab, setActiveTab] = useState<PosPaymentTab>("tunai");
  const [cashReceived, setCashReceived] = useState<number>(roundedCashTotal);
  const [edcBank, setEdcBank] = useState<string>("EDC BCA · Debit / Kredit");
  const [edcRef, setEdcRef] = useState<string>("");
  const [voucherCode, setVoucherCode] = useState<string>("");
  const [phase, setPhase] = useState<"input" | "review" | "submitting" | "success">("input");
  const [cashVerified, setCashVerified] = useState(false);
  const [paidSnapshot, setPaidSnapshot] = useState<{
    method: PosPaymentTab;
    totalPaidRp: number;
    changeRp: number;
  } | null>(null);
  const [closingTable, setClosingTable] = useState(false);
  const [autoClosePaused, setAutoClosePaused] = useState(false);
  const onCloseRef = useRef(onClose);
  const prefersReducedMotion = useReducedMotion();

  const effectiveTotal = activeTab === "tunai" ? roundedCashTotal : rawTotal;
  const changeOrDiff = cashReceived - effectiveTotal;
  const isInsufficient = activeTab === "tunai" && cashReceived < effectiveTotal;
  const isSuspiciousHighCash =
    activeTab === "tunai" && effectiveTotal > 0 && cashReceived >= effectiveTotal * 5;
  const changeBreakdown =
    activeTab === "tunai" ? formatChangeBreakdown(Math.max(0, changeOrDiff)) : null;

  const submitPayment = useCallback(async () => {
    const payload = {
      method: activeTab,
      totalPaidRp: effectiveTotal,
      cashReceivedRp: activeTab === "tunai" ? cashReceived : effectiveTotal,
      changeRp: activeTab === "tunai" ? Math.max(0, changeOrDiff) : 0,
      reference: activeTab === "edc" ? edcRef : activeTab === "lainnya" ? voucherCode : undefined,
      notes: activeTab === "edc" ? edcBank : undefined,
    };
    setPhase("submitting");
    try {
      const result = await onConfirmPaid(payload);
      if (result === false) {
        onCloseRef.current();
        return;
      }
      setPaidSnapshot({
        method: payload.method,
        totalPaidRp: payload.totalPaidRp,
        changeRp: payload.changeRp,
      });
      setAutoClosePaused(false);
      setPhase("success");
    } catch {
      setPhase(activeTab === "tunai" ? "review" : "input");
    }
  }, [
    activeTab,
    cashReceived,
    changeOrDiff,
    edcBank,
    edcRef,
    effectiveTotal,
    onConfirmPaid,
    voucherCode,
  ]);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    // When onCloseTable is provided (Opsi A), keep the success screen open until the cashier chooses
    // between "Tutup Meja Sekarang" and "Biarkan Lunas" so paid tables are never missed.
    if (!isOpen || phase !== "success" || autoClosePaused || onCloseTable) return;
    const timer = window.setTimeout(() => {
      onCloseRef.current();
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [isOpen, phase, autoClosePaused, onCloseTable]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (phase === "review") {
          event.preventDefault();
          setCashVerified(false);
          setPhase("input");
        } else if (phase === "input" || phase === "success") {
          onCloseRef.current();
        }
        return;
      }

      if (event.key !== "Enter") return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName.toLowerCase();
      if (tag === "button" || tag === "input" || tag === "textarea" || tag === "select") {
        return;
      }

      if (phase === "input" && activeTab === "tunai" && !isInsufficient) {
        event.preventDefault();
        setCashVerified(false);
        setPhase("review");
      } else if (phase === "review" && cashVerified) {
        event.preventDefault();
        void submitPayment();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTab, cashVerified, isInsufficient, isOpen, phase, submitPayment]);

  if (!isOpen) return null;

  const methodLabelMap: Record<PosPaymentTab, string> = {
    tunai: "tunai",
    qris: "QRIS",
    edc: "kartu EDC",
    lainnya: "voucher",
  };

  const isCashReviewStage = phase === "review" || (phase === "submitting" && activeTab === "tunai");

  const next50k = Math.max(50000, Math.ceil(roundedCashTotal / 50000) * 50000);
  const presets = [
    {
      label: `Uang Pas`,
      value: roundedCashTotal,
    },
    { label: formatRp(next50k), value: next50k },
    { label: formatRp(next50k + 50000), value: next50k + 50000 },
    {
      label: formatRp(next50k + 100000),
      value: next50k + 100000,
    },
  ];

  const handleNumpad = (key: string) => {
    if (key === "BACK") {
      setCashReceived((prev) => Math.floor(prev / 10));
      return;
    }
    if (key === "000") {
      setCashReceived((prev) => {
        const next = prev * 1000;
        return next > 99999999 ? prev : next;
      });
      return;
    }
    const digit = Number(key);
    setCashReceived((prev) => {
      const next = prev * 10 + digit;
      return next > 99999999 ? prev : next;
    });
  };

  const edcOptions = [
    "EDC BCA · Debit / Kredit",
    "EDC Mandiri · Debit / Kredit",
    "EDC BRI · Debit / Kredit",
    "EDC BNI · Debit / Kredit",
    "EDC BSI · Debit / Kredit",
  ];

  const tabs: Array<{ id: PosPaymentTab; label: string }> = [
    { id: "tunai", label: "Tunai" },
    { id: "qris", label: "QRIS / E-Wallet" },
    { id: "edc", label: "Kartu EDC" },
    { id: "lainnya", label: "Lainnya / Voucher" },
  ];

  const numpadRows = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    ["000", "0", "BACK"],
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/50 p-4 backdrop-blur-[4px] duration-150 select-none fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="flex max-h-[94dvh] w-full max-w-[1040px] animate-in flex-col gap-5 overflow-y-auto rounded-[20px] bg-white p-6 shadow-[0_24px_60px_rgba(9,9,11,0.22)] duration-150 zoom-in-95"
        style={{
          border: "1px solid transparent",
          backgroundImage:
            "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
          backgroundOrigin: "border-box",
          backgroundClip: "padding-box, border-box",
        }}
      >
        {phase === "success" && paidSnapshot ? (
          <motion.div
            key="success"
            role="status"
            aria-live="polite"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.22 }}
            onMouseEnter={() => setAutoClosePaused(true)}
            onMouseLeave={() => setAutoClosePaused(false)}
            className="flex min-h-[380px] flex-col items-center justify-center px-6 py-10 text-center"
          >
            <PaymentSuccessMark size="lg" />

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 text-[24px] font-semibold tracking-tight text-[#09090B]"
            >
              Pembayaran Berhasil
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mt-1.5 text-[14px] text-[#52525B] tabular-nums"
            >
              {formatRp(paidSnapshot.totalPaidRp)} sudah diterima melalui{" "}
              {methodLabelMap[paidSnapshot.method]}
            </motion.p>

            {paidSnapshot.method === "tunai" && paidSnapshot.changeRp > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="mt-4 rounded-[12px] bg-[#ECFDF5] px-5 py-2.5 text-[14px] font-semibold text-[#065F46] tabular-nums"
              >
                Kembalian {formatRp(paidSnapshot.changeRp)}
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.42 }}
              className="mt-7 flex flex-wrap items-center justify-center gap-2.5"
            >
              {onCloseTable && (
                <button
                  type="button"
                  disabled={closingTable}
                  onClick={async () => {
                    if (closingTable) return;
                    setClosingTable(true);
                    try {
                      await onCloseTable();
                      onClose();
                    } catch {
                      setClosingTable(false);
                    }
                  }}
                  className="flex h-10 cursor-pointer items-center justify-center rounded-[10px] bg-[#09090B] px-5 text-[13px] font-semibold whitespace-nowrap text-white transition hover:bg-[#27272A] active:scale-95 disabled:opacity-60"
                >
                  {closingTable ? "Menutup Meja..." : "Tutup Meja Sekarang"}
                </button>
              )}
              {onPrintReceipt && (
                <button
                  type="button"
                  onClick={() => {
                    setAutoClosePaused(true);
                    void onPrintReceipt();
                  }}
                  className="border-specular-neutral flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-white px-4 text-[13px] font-semibold whitespace-nowrap text-[#09090B] transition hover:bg-zinc-50 active:scale-95"
                >
                  <Printer className="size-4" />
                  <span>Cetak Struk</span>
                </button>
              )}
              <button
                type="button"
                disabled={closingTable}
                onClick={onClose}
                className={
                  onCloseTable
                    ? "border-specular-neutral flex h-10 cursor-pointer items-center justify-center rounded-[10px] bg-white px-5 text-[13px] font-semibold whitespace-nowrap text-[#52525B] transition hover:bg-zinc-50 hover:text-[#09090B] active:scale-95 disabled:opacity-60"
                    : "flex h-10 cursor-pointer items-center justify-center rounded-[10px] bg-[#09090B] px-5 text-[13px] font-semibold whitespace-nowrap text-white transition hover:bg-[#27272A] active:scale-95"
                }
              >
                {onCloseTable ? "Biarkan Lunas" : "Tutup"}
              </button>
            </motion.div>
          </motion.div>
        ) : isCashReviewStage ? (
          <motion.div
            key="cash-review"
            initial={prefersReducedMotion ? false : { opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[12px] font-medium text-[#71717A]">Langkah 2 dari 2</span>
                <h2 className="mt-0.5 text-[19px] font-semibold tracking-tight text-[#09090B]">
                  Verifikasi Pembayaran Tunai
                </h2>
              </div>
              <button
                type="button"
                disabled={phase === "submitting"}
                onClick={onClose}
                aria-label="Tutup modal pembayaran"
                className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[#F4F4F5] text-[#09090B] transition hover:bg-zinc-200 active:scale-95 disabled:opacity-40"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mx-auto flex w-full max-w-[580px] flex-col gap-4">
              {/* Identity Check */}
              <div className="grid grid-cols-1 gap-2.5 rounded-[14px] bg-[#F8F8FA] p-4 text-[13px] sm:grid-cols-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11.5px] text-[#71717A]">Meja</span>
                  <span className="font-semibold text-[#09090B]">{stripMiddleDot(tableLabel)}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11.5px] text-[#71717A]">Kode Pesanan</span>
                  <span className="font-semibold text-[#09090B]">{orderCode}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11.5px] text-[#71717A]">Tamu</span>
                  <span className="truncate font-semibold text-[#09090B]">
                    {stripMiddleDot(guestInfo)}
                  </span>
                </div>
              </div>

              {/* Reconciliation Summary */}
              <div className="rounded-[16px] bg-white p-5 shadow-[0_1px_3px_rgba(9,9,11,0.06)] ring-1 ring-[#E4E4E7]">
                <div className="space-y-3 text-[14px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#52525B]">Total Tagihan</span>
                    <span className="font-semibold text-[#09090B] tabular-nums">
                      {formatRp(effectiveTotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#52525B]">Uang Diterima</span>
                    <span className="font-semibold text-[#09090B] tabular-nums">
                      {formatRp(cashReceived)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 rounded-[12px] bg-[#ECFDF5] px-4 py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-[#065F46]">
                      Kembalian Pelanggan
                    </span>
                    <span className="text-[28px] font-semibold tracking-tight text-[#065F46] tabular-nums">
                      {formatRp(Math.max(0, changeOrDiff))}
                    </span>
                  </div>
                  {changeBreakdown && (
                    <p className="mt-1.5 text-[12px] text-[#065F46]/80">
                      Saran pecahan: {changeBreakdown}
                    </p>
                  )}
                </div>
              </div>

              {isSuspiciousHighCash && (
                <p className="px-1 text-[12.5px] leading-relaxed text-[#71717A]">
                  Nominal uang diterima jauh di atas total tagihan. Pastikan tidak ada kelebihan
                  angka nol sebelum mengonfirmasi.
                </p>
              )}

              {/* Single Required Cash Verification Checkbox */}
              <label className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-[12px] bg-[#F8F8FA] px-4 py-3 transition hover:bg-[#F1F5F9]">
                <input
                  type="checkbox"
                  checked={cashVerified}
                  disabled={phase === "submitting"}
                  onChange={(e) => setCashVerified(e.target.checked)}
                  className="size-4.5 shrink-0 cursor-pointer accent-[#059669]"
                />
                <span className="text-[13.5px] font-medium text-[#09090B]">
                  Uang fisik sudah dihitung dan sesuai
                </span>
              </label>

              <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row">
                <button
                  type="button"
                  disabled={phase === "submitting"}
                  onClick={() => {
                    setCashVerified(false);
                    setPhase("input");
                  }}
                  className="border-specular-neutral flex h-[52px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-white px-5 text-[14px] font-semibold whitespace-nowrap text-[#09090B] transition hover:bg-zinc-50 active:scale-[0.99] disabled:opacity-45"
                >
                  <ArrowLeft className="size-4" />
                  <span>Ubah Nominal</span>
                </button>

                <button
                  type="button"
                  disabled={!cashVerified || phase === "submitting"}
                  onClick={() => void submitPayment()}
                  className="flex h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] text-[15px] font-semibold whitespace-nowrap text-white shadow-sm transition hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
                  style={{
                    background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                  }}
                >
                  <Check className="size-4.5 text-white" />
                  <span>
                    {phase === "submitting" ? "Memproses pembayaran..." : "Konfirmasi Lunas"}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="input"
            initial={prefersReducedMotion ? false : { opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-5"
          >
            {/* Payment Modal Header (990x36) */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-[18px] font-semibold tracking-tight text-[#09090B]">
                  Pembayaran · {orderCode}
                </h2>
                <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[12px] font-semibold text-[#2563EB]">
                  {tableLabel}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="inline-flex items-center rounded-full bg-[#F4F4F5] px-3 py-1.5 text-[12px] font-semibold text-[#09090B] tabular-nums">
                  Sisa Tagihan: {formatRp(effectiveTotal)}
                </span>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup modal pembayaran"
                  className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[#F4F4F5] text-[#09090B] transition hover:bg-zinc-200 active:scale-95"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Payment Modal Body (990x438) */}
            <div className="flex flex-col gap-6 lg:flex-row">
              {/* Left: Guest Check Summary (340px) */}
              <div
                className="flex w-full shrink-0 flex-col gap-3 self-start rounded-[16px] bg-[#F8F8FA] p-5 lg:w-[340px]"
                style={{
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }}
              >
                {/* Receipt Eyebrow */}
                <div className="flex items-center justify-between text-[12px] text-[#71717A]">
                  <span className="font-semibold tracking-wide uppercase">GUEST CHECK</span>
                  <span className="font-medium">Kasir #01</span>
                </div>

                <div className="text-[14px] font-semibold text-[#09090B]">
                  {guestInfo} ({itemCount} item)
                </div>

                <div className="h-[1px] w-full bg-[#E4E4E7]" />

                {/* Breakdown KV Rows */}
                <div className="flex flex-col gap-2.5 text-[12px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#64748B]">Subtotal ({itemCount} item)</span>
                    <span className="font-medium text-[#09090B] tabular-nums">
                      {formatRp(subtotalRp)}
                    </span>
                  </div>

                  {(discountPercent > 0 || discountAmount > 0) && (
                    <div className="flex items-center justify-between">
                      <span className="text-[#64748B]">
                        {discountPercent > 0 ? `Diskon (${discountPercent}%)` : "Diskon"}
                      </span>
                      <span className="font-medium text-[#2563EB] tabular-nums">
                        -{formatRp(discountAmount)}
                      </span>
                    </div>
                  )}

                  {(serviceChargePercent > 0 || serviceCharge > 0) && (
                    <div className="flex items-center justify-between">
                      <span className="text-[#64748B]">
                        Service Charge ({serviceChargePercent}%)
                      </span>
                      <span className="font-medium text-[#09090B] tabular-nums">
                        {formatRp(serviceCharge)}
                      </span>
                    </div>
                  )}

                  {(taxPercent > 0 || pb1Tax > 0) && (
                    <div className="flex items-center justify-between">
                      <span className="text-[#64748B]">PB1 Restoran ({taxPercent}%)</span>
                      <span className="font-medium text-[#09090B] tabular-nums">
                        {formatRp(pb1Tax)}
                      </span>
                    </div>
                  )}

                  {activeTab === "tunai" && roundingIncrement > 0 && cashRounding !== 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-[#64748B]">
                        Pembulatan Tunai (Rp {roundingIncrement})
                      </span>
                      <span className="font-medium text-[#2563EB] tabular-nums">
                        {cashRounding > 0
                          ? `+${formatRp(cashRounding)}`
                          : `-${formatRp(Math.abs(cashRounding))}`}
                      </span>
                    </div>
                  )}
                </div>

                <div className="h-[1px] w-full bg-[#E4E4E7]" />

                {/* Total Row */}
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-semibold text-[#09090B]">
                    {activeTab === "tunai" ? "Total Bayar Tunai" : "Total Tagihan"}
                  </span>
                  <span className="text-[20px] font-semibold text-[#09090B] tabular-nums">
                    {formatRp(effectiveTotal)}
                  </span>
                </div>

                {/* Receipt Footer */}
                <div className="flex items-center justify-between pt-1 text-[12px]">
                  <button
                    type="button"
                    onClick={onOpenSplitBill}
                    className="cursor-pointer font-semibold text-[#2563EB] transition hover:underline"
                  >
                    Split Bill / Multi-Bayar
                  </button>
                  <span className="font-medium text-[#64748B]">Bill Tercetak (1x)</span>
                </div>
              </div>

              {/* Right: Tender Stage (626px) */}
              <div className="flex flex-1 flex-col gap-4">
                {/* Method Bar (626x44) */}
                <div className="grid h-[44px] grid-cols-2 gap-1 rounded-[12px] bg-[#F4F4F5] p-1 sm:grid-cols-4">
                  {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-2 text-[13px] transition ${
                          isActive
                            ? "bg-[#EFF6FF] font-semibold text-[#2563EB]"
                            : "font-medium text-[#64748B] hover:text-[#09090B]"
                        }`}
                        style={
                          isActive
                            ? {
                                border: "1px solid transparent",
                                backgroundImage:
                                  "linear-gradient(#EFF6FF, #EFF6FF), linear-gradient(to bottom, #2563EB 0%, rgba(37, 99, 235, 0.1) 100%)",
                                backgroundOrigin: "border-box",
                                backgroundClip: "padding-box, border-box",
                              }
                            : undefined
                        }
                      >
                        {tab.id === "tunai" ? (
                          <PaymentMethodBrandBadge kind="cash" size="xs" />
                        ) : tab.id === "qris" ? (
                          <PaymentMethodBrandBadge kind="qris" size="xs" />
                        ) : tab.id === "edc" ? (
                          <PaymentMethodBrandBadge kind="card" size="xs" />
                        ) : (
                          <Ticket className="size-3.5 shrink-0" />
                        )}
                        <span className="truncate">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Tab Stage Content */}
                {activeTab === "tunai" ? (
                  <div className="flex flex-col gap-4 sm:flex-row">
                    {/* Cash Display & Presets (370px) */}
                    <div className="flex flex-1 flex-col gap-3">
                      <span className="text-[12px] font-medium text-[#64748B]">
                        Uang Tunai Diterima
                      </span>

                      {/* Amount Box (370x50) */}
                      <div
                        className="flex h-[50px] items-center justify-between rounded-[12px] bg-[#F8F8FA] px-4"
                        style={{
                          border: "1px solid transparent",
                          backgroundImage:
                            "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                          backgroundOrigin: "border-box",
                          backgroundClip: "padding-box, border-box",
                        }}
                      >
                        <span className="text-[20px] font-semibold text-[#09090B] tabular-nums">
                          {formatRp(cashReceived)}
                        </span>
                        <span className="text-[12px] font-medium text-[#71717A]">Bulat Rp 100</span>
                      </div>

                      {/* Presets 2x2 Grid */}
                      <div className="grid grid-cols-2 gap-2">
                        {presets.map((preset) => {
                          const isSelected = cashReceived === preset.value;
                          return (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() => setCashReceived(preset.value)}
                              className={`flex h-10 cursor-pointer items-center justify-center rounded-[10px] px-2.5 text-[12px] transition ${
                                isSelected
                                  ? "bg-[#EFF6FF] font-semibold text-[#2563EB]"
                                  : "bg-white font-medium text-[#09090B] hover:bg-zinc-50"
                              }`}
                              style={{
                                border: "1px solid transparent",
                                backgroundImage: isSelected
                                  ? "linear-gradient(#EFF6FF, #EFF6FF), linear-gradient(to bottom, #2563EB 0%, rgba(37, 99, 235, 0.1) 100%)"
                                  : "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                                backgroundOrigin: "border-box",
                                backgroundClip: "padding-box, border-box",
                              }}
                            >
                              <span className="truncate">{preset.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Numpad 3x4 (240x226) */}
                    <div className="flex w-full shrink-0 flex-col gap-1.5 sm:w-[240px]">
                      {numpadRows.map((row, rIdx) => (
                        <div key={rIdx} className="grid grid-cols-3 gap-1.5">
                          {row.map((key) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => handleNumpad(key)}
                              className="flex h-[52px] cursor-pointer items-center justify-center rounded-[10px] bg-[#F8F8FA] text-[18px] font-semibold text-[#09090B] transition hover:bg-zinc-100 active:scale-95"
                              style={{
                                border: "1px solid transparent",
                                backgroundImage:
                                  "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                                backgroundOrigin: "border-box",
                                backgroundClip: "padding-box, border-box",
                              }}
                            >
                              {key === "BACK" ? <Delete className="size-5 text-[#09090B]" /> : key}
                            </button>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : activeTab === "qris" ? (
                  <div
                    className="flex min-h-[226px] flex-col items-center justify-center gap-3 rounded-[14px] bg-[#F8F8FA] p-6 text-center"
                    style={{
                      border: "1px solid transparent",
                      backgroundImage:
                        "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                      backgroundOrigin: "border-box",
                      backgroundClip: "padding-box, border-box",
                    }}
                  >
                    <div className="border-specular-neutral flex h-14 items-center justify-center rounded-2xl bg-white px-5 shadow-2xs">
                      <PaymentBrandLogo brand="qris" size="lg" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[14px] font-semibold text-[#09090B]">
                        QRIS Dinamis · Midtrans Production
                      </p>
                      <p className="max-w-sm text-[12px] text-[#64748B]">
                        Nominal {formatRp(effectiveTotal)} otomatis terkunci pada layar Customer
                        Display. Status akan berubah menjadi PAID setelah callback diterima.
                      </p>
                    </div>
                    <PaymentBrandStrip
                      brands={QRIS_SUPPORT_BRANDS}
                      size="sm"
                      className="justify-center pt-1"
                    />
                  </div>
                ) : activeTab === "edc" ? (
                  <div
                    className="flex min-h-[226px] flex-col justify-center gap-3 rounded-[14px] bg-[#F8F8FA] p-5"
                    style={{
                      border: "1px solid transparent",
                      backgroundImage:
                        "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                      backgroundOrigin: "border-box",
                      backgroundClip: "padding-box, border-box",
                    }}
                  >
                    <div className="flex items-center gap-2.5 text-[14px] font-semibold text-[#09090B]">
                      <PaymentMethodBrandBadge kind="bank" bankName={edcBank} size="sm" />
                      <span>Terminal Mesin EDC Bank</span>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="flex flex-col gap-1">
                        <label className="text-[12px] font-medium text-[#64748B]">Mesin EDC</label>
                        <Select value={edcBank} onValueChange={setEdcBank}>
                          <SelectTrigger className="h-10 w-full rounded-[10px] bg-white px-3 text-[13px] font-medium text-[#09090B]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {edcOptions.map((opt) => (
                              <SelectItem key={opt} value={opt}>
                                <span className="inline-flex items-center gap-2">
                                  <PaymentMethodBrandBadge kind="bank" bankName={opt} size="xs" />
                                  <span>{opt}</span>
                                </span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[12px] font-medium text-[#64748B]">
                          Kode Approval / Trace No.
                        </label>
                        <input
                          type="text"
                          value={edcRef}
                          onChange={(e) => setEdcRef(e.target.value)}
                          placeholder="Masukkan kode approval EDC..."
                          className="border-specular-neutral h-10 rounded-[10px] bg-white px-3 text-[13px] font-medium text-[#09090B] tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/25"
                        />
                      </div>
                    </div>
                    <PaymentBrandStrip brands={ALL_CARD_EDC_BRANDS} size="xs" className="pt-1" />
                  </div>
                ) : (
                  <div
                    className="flex min-h-[226px] flex-col justify-center gap-3 rounded-[14px] bg-[#F8F8FA] p-5"
                    style={{
                      border: "1px solid transparent",
                      backgroundImage:
                        "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                      backgroundOrigin: "border-box",
                      backgroundClip: "padding-box, border-box",
                    }}
                  >
                    <div className="flex items-center gap-2 text-[14px] font-semibold text-[#09090B]">
                      <Ticket className="size-4 text-[#2563EB]" />
                      <span>Voucher Korporat / Complimentary</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[12px] font-medium text-[#64748B]">
                        Kode Voucher / Referensi Pembayaran
                      </label>
                      <input
                        type="text"
                        value={voucherCode}
                        onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                        placeholder="Contoh: JAMEJA15"
                        className="border-specular-neutral h-10 rounded-[10px] bg-white px-3 font-mono text-[13px] font-medium text-[#09090B] uppercase outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/25"
                      />
                    </div>
                  </div>
                )}

                {/* Dominant Kembalian Banner (626x68) */}
                <div
                  className={`flex min-h-[68px] flex-wrap items-center justify-between gap-2 rounded-[12px] px-5 py-4 ${
                    isInsufficient ? "bg-[#FFF1F2]" : "bg-[#ECFDF5]"
                  }`}
                  style={{
                    border: "1px solid transparent",
                    backgroundImage: isInsufficient
                      ? "linear-gradient(#FFF1F2, #FFF1F2), linear-gradient(to bottom, #E11D48 0%, rgba(225, 29, 72, 0.1) 100%)"
                      : "linear-gradient(#ECFDF5, #ECFDF5), linear-gradient(to bottom, #10B981 0%, rgba(16, 185, 129, 0.1) 100%)",
                    backgroundOrigin: "border-box",
                    backgroundClip: "padding-box, border-box",
                  }}
                >
                  <div className="flex flex-col gap-0.5">
                    <span
                      className={`text-[13px] font-semibold ${
                        isInsufficient ? "text-[#9F1239]" : "text-[#065F46]"
                      }`}
                    >
                      {isInsufficient
                        ? "Nominal Tunai Belum Cukup"
                        : activeTab === "tunai"
                          ? "Kembalian Pelanggan"
                          : "Pembayaran Non-Tunai Pas"}
                    </span>
                    <span
                      className={`text-[12px] ${
                        isInsufficient ? "text-[#9F1239]/80" : "text-[#065F46]"
                      }`}
                    >
                      {isInsufficient
                        ? "Tambahkan nominal tunai hingga memenuhi sisa tagihan."
                        : activeTab === "tunai"
                          ? "Pastikan uang kembalian sesuai sebelum menyelesaikan pembayaran."
                          : "Pembayaran tercatat sesuai nominal total tagihan."}
                    </span>
                  </div>

                  <span
                    className={`text-[28px] font-semibold tracking-tight tabular-nums ${
                      isInsufficient ? "text-[#9F1239]" : "text-[#065F46]"
                    }`}
                  >
                    {isInsufficient
                      ? `Kurang ${formatRp(Math.abs(changeOrDiff))}`
                      : activeTab === "tunai"
                        ? formatRp(Math.max(0, changeOrDiff))
                        : "Rp 0"}
                  </span>
                </div>

                {/* Primary Step 1 CTA (626x52) */}
                <button
                  type="button"
                  disabled={isInsufficient || phase === "submitting"}
                  onClick={() => {
                    if (activeTab === "tunai") {
                      setCashVerified(false);
                      setPhase("review");
                      return;
                    }
                    void submitPayment();
                  }}
                  className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] text-[15px] font-semibold text-white shadow-sm transition hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
                  style={{
                    background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                  }}
                >
                  {activeTab === "tunai" ? (
                    <>
                      <span>Lanjut Verifikasi</span>
                      <ArrowRight className="size-4.5 text-white" />
                    </>
                  ) : (
                    <>
                      <Check className="size-4.5 text-white" />
                      <span>
                        {phase === "submitting"
                          ? "Memproses pembayaran..."
                          : `Konfirmasi Lunas ${formatRp(effectiveTotal)}`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
