"use client";

import { useState } from "react";
import { X, Check, Delete, Ticket } from "lucide-react";
import {
  ALL_CARD_EDC_BRANDS,
  PaymentBrandLogo,
  PaymentBrandStrip,
  PaymentMethodBrandBadge,
  QRIS_SUPPORT_BRANDS,
} from "@/components/shared/payment-brand-logos";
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
  taxPercent?: number;
  serviceChargePercent?: number;
  roundingIncrement?: number;
  onOpenSplitBill?: () => void;
  onConfirmPaid: (payload: {
    method: PosPaymentTab;
    totalPaidRp: number;
    cashReceivedRp: number;
    changeRp: number;
    reference?: string;
    notes?: string;
  }) => void;
}

function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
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
  taxPercent = 10,
  serviceChargePercent = 5,
  roundingIncrement = 100,
  onOpenSplitBill,
  onConfirmPaid,
}: PosPaymentModalProps) {
  const discountAmount = Math.round((subtotalRp * discountPercent) / 100);
  const afterDiscount = Math.max(0, subtotalRp - discountAmount);
  const serviceCharge = Math.round((afterDiscount * serviceChargePercent) / 100);
  const pb1Tax = Math.round(((afterDiscount + serviceCharge) * taxPercent) / 100);
  const rawTotal = afterDiscount + serviceCharge + pb1Tax;
  const roundedCashTotal =
    roundingIncrement > 0 ? Math.ceil(rawTotal / roundingIncrement) * roundingIncrement : rawTotal;
  const cashRounding = roundedCashTotal - rawTotal;

  const [activeTab, setActiveTab] = useState<PosPaymentTab>("tunai");
  const [cashReceived, setCashReceived] = useState<number>(roundedCashTotal);
  const [edcBank, setEdcBank] = useState<string>("EDC BCA · Debit / Kredit");
  const [edcRef, setEdcRef] = useState<string>("");
  const [voucherCode, setVoucherCode] = useState<string>("");

  if (!isOpen) return null;

  const effectiveTotal = activeTab === "tunai" ? roundedCashTotal : rawTotal;
  const changeOrDiff = cashReceived - effectiveTotal;
  const isInsufficient = activeTab === "tunai" && cashReceived < effectiveTotal;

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

              {discountPercent > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Diskon Member ({discountPercent}%)</span>
                  <span className="font-medium text-[#2563EB] tabular-nums">
                    -{formatRp(discountAmount)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Service Charge (5%)</span>
                <span className="font-medium text-[#09090B] tabular-nums">
                  {formatRp(serviceCharge)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">PB1 Restoran (10%)</span>
                <span className="font-medium text-[#09090B] tabular-nums">{formatRp(pb1Tax)}</span>
              </div>

              {activeTab === "tunai" && (
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Pembulatan Tunai (Rp 100)</span>
                  <span className="font-medium text-[#2563EB] tabular-nums">
                    +{formatRp(cashRounding)}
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
                      className="border-specular-neutral h-10 rounded-[10px] bg-white px-3 font-mono text-[13px] font-medium text-[#09090B] outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/25"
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

            {/* Konfirmasi Lunas CTA (626x52) */}
            <button
              type="button"
              disabled={isInsufficient}
              onClick={() => {
                onConfirmPaid({
                  method: activeTab,
                  totalPaidRp: effectiveTotal,
                  cashReceivedRp: activeTab === "tunai" ? cashReceived : effectiveTotal,
                  changeRp: activeTab === "tunai" ? Math.max(0, changeOrDiff) : 0,
                  reference:
                    activeTab === "edc"
                      ? edcRef
                      : activeTab === "lainnya"
                        ? voucherCode
                        : undefined,
                  notes: activeTab === "edc" ? edcBank : undefined,
                });
                onClose();
              }}
              className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] text-[15px] font-semibold text-white shadow-sm transition hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
              style={{
                background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
              }}
            >
              <Check className="size-4.5 text-white" />
              <span>Konfirmasi Lunas · {formatRp(effectiveTotal)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
