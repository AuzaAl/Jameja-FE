"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  Receipt,
  QrCode,
  CreditCard,
  Banknote,
  Wallet,
  ChevronRight,
  ShieldCheck,
  Check,
} from "lucide-react";

import { AmberButton } from "@/features/customer/components/amber-button";
import { HairlineDivider } from "@/features/customer/components/hairline-divider";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import type { CustomerPaymentMethod } from "@/features/customer/types";

const PAYMENT_METHODS = [
  {
    id: "qris" as CustomerPaymentMethod,
    name: "QRIS Mandiri (Instan)",
    description: "Scan instan via BCA, Mandiri, GoPay, OVO, ShopeePay, Dana",
    icon: QrCode,
    badge: "Paling Populer",
  },
  {
    id: "cash" as CustomerPaymentMethod,
    name: "Bayar Tunai di Kasir",
    description: "Dapatkan barcode transaksi dan bayar tunai di meja kasir depan",
    icon: Banknote,
  },
  {
    id: "card" as CustomerPaymentMethod,
    name: "Kartu Debit / Kredit (EDC)",
    description: "Pelayan akan membawakan mesin EDC nirkabel langsung ke meja",
    icon: CreditCard,
  },
  {
    id: "ewallet" as CustomerPaymentMethod,
    name: "E-Wallet Direct Deep Link",
    description: "Buka langsung aplikasi GoPay, OVO, Dana tanpa perlu scan kamera",
    icon: Wallet,
  },
];

export default function BillPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  const {
    getConsolidatedItems,
    getConsolidatedSubtotal,
    activeVoucher,
    selectedPaymentMethod,
    selectPaymentMethod,
  } = useCustomerStore();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Fallback demo items if no batch is active
  const consolidatedItems =
    getConsolidatedItems().length > 0
      ? getConsolidatedItems()
      : [
          {
            id: "i-demo-1",
            name: "Butter Chicken Masala",
            quantity: 2,
            portion: "Reguler",
            unitPrice: 48000,
            totalPrice: 96000,
            status: "served" as const,
          },
          {
            id: "i-demo-2",
            name: "Garlic Butter Naan",
            quantity: 2,
            portion: "1 Porsi",
            unitPrice: 22000,
            totalPrice: 44000,
            status: "served" as const,
          },
          {
            id: "i-demo-3",
            name: "Mango Lassi Dingin",
            quantity: 1,
            portion: "Reguler",
            unitPrice: 26000,
            totalPrice: 26000,
            status: "served" as const,
          },
        ];

  const subtotal =
    getConsolidatedSubtotal() > 0
      ? getConsolidatedSubtotal()
      : consolidatedItems.reduce((acc, i) => acc + i.totalPrice, 0);

  const discountAmount = activeVoucher?.discountAmount || 0;
  const taxable = Math.max(0, subtotal - discountAmount);
  const pb1 = Math.round(taxable * 0.1);
  const service = Math.round(taxable * 0.05);
  const grandTotal = taxable + pb1 + service;

  const currentMethod =
    PAYMENT_METHODS.find((m) => m.id === selectedPaymentMethod) || PAYMENT_METHODS[0];

  const handleProceedPayment = () => {
    switch (selectedPaymentMethod) {
      case "cash":
        router.push(`/qr/${tableParam}/bayar/cash` as Route);
        break;
      case "card":
        router.push(`/qr/${tableParam}/bayar/card` as Route);
        break;
      case "ewallet":
        router.push(`/qr/${tableParam}/bayar/ewallet` as Route);
        break;
      case "qris":
      default:
        router.push(`/qr/${tableParam}/bayar` as Route);
        break;
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA] pb-28">
      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200/80 bg-white px-4 py-3 shadow-2xs">
        <div className="flex items-center gap-3">
          <Link
            href={`/qr/${tableParam}/status` as Route}
            className="flex size-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 active:scale-95"
            aria-label="Kembali ke Status"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div>
            <h1 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
              Tagihan Meja
            </h1>
            <p className="text-[11px] text-zinc-500">Rincian pesanan & pelunasan</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#78350F]">
            Meja {tableParam}
          </span>
          <span className="rounded-md bg-amber-500/10 px-2 py-0.5 text-[10.5px] font-semibold text-amber-700">
            Belum Bayar
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 space-y-4 px-4 py-4">
        {/* Digital Thermal Struk Card */}
        <div className="space-y-3 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
          {/* Struk Header */}
          <div className="pb-2 text-center">
            <h2 className="text-[15px] font-semibold tracking-tight text-[#09090B]">
              JaMeja Coffee & Eatery
            </h2>
            <p className="font-mono text-[11px] text-zinc-400">
              INV-20261106-042 · Meja {tableParam}
            </p>
            <p className="text-[10.5px] text-zinc-400">06 Nov 2026, 13:42 WIB</p>
          </div>

          <HairlineDivider dashed />

          {/* Itemized Rows */}
          <div className="space-y-2 text-[12.5px]">
            {consolidatedItems.map((item) => (
              <div key={item.id} className="flex items-start justify-between">
                <div>
                  <div className="font-semibold text-[#09090B]">
                    {item.quantity}x {item.name}
                  </div>
                  <div className="font-mono text-[11px] text-zinc-400">
                    @ Rp {item.unitPrice.toLocaleString("id-ID")}
                  </div>
                </div>
                <span className="font-mono font-medium text-[#09090B]">
                  Rp {item.totalPrice.toLocaleString("id-ID")}
                </span>
              </div>
            ))}
          </div>

          <HairlineDivider dashed />

          {/* Subtotals & Taxes */}
          <div className="space-y-1.5 text-[12px]">
            <div className="flex items-center justify-between text-zinc-600">
              <span>Subtotal Hidangan</span>
              <span className="font-mono text-[#09090B]">
                Rp {subtotal.toLocaleString("id-ID")}
              </span>
            </div>

            {discountAmount > 0 && (
              <div className="flex items-center justify-between font-medium text-[#10B981]">
                <span>Diskon Promo JaMeja</span>
                <span className="font-mono">- Rp {discountAmount.toLocaleString("id-ID")}</span>
              </div>
            )}

            <div className="flex items-center justify-between text-zinc-600">
              <span>PB1 Restoran (10%)</span>
              <span className="font-mono text-[#09090B]">Rp {pb1.toLocaleString("id-ID")}</span>
            </div>

            <div className="flex items-center justify-between text-zinc-600">
              <span>Service Charge (5%)</span>
              <span className="font-mono text-[#09090B]">Rp {service.toLocaleString("id-ID")}</span>
            </div>
          </div>

          <HairlineDivider />

          {/* Grand Total */}
          <div className="flex items-baseline justify-between pt-1">
            <span className="text-[14px] font-semibold text-[#09090B]">Total Tagihan</span>
            <span className="font-mono text-[20px] font-semibold text-[#09090B]">
              Rp {grandTotal.toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        {/* Selected Payment Method Card & Drawer Trigger */}
        <div className="space-y-2.5 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              Metode Pembayaran Dipilih:
            </span>
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="text-[12px] font-semibold text-[#F59E0B] hover:underline"
            >
              Ganti Metode
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="flex w-full items-center justify-between rounded-xl border border-amber-200 bg-[#FFFBEB] p-3 text-left transition-colors active:scale-98"
          >
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#78350F]">
                <currentMethod.icon className="size-5" />
              </div>
              <div>
                <span className="text-[13.5px] font-semibold text-[#78350F]">
                  {currentMethod.name}
                </span>
                <p className="line-clamp-1 text-[11px] text-zinc-500">
                  {currentMethod.description}
                </p>
              </div>
            </div>
            <ChevronRight className="size-4 text-zinc-400" />
          </button>
        </div>

        {/* Safe Guarantee Note */}
        <div className="flex items-center gap-2 px-1 text-[11.5px] text-zinc-500">
          <ShieldCheck className="size-4 shrink-0 text-[#10B981]" />
          <span>Transaksi terverifikasi resmi oleh sistem POS JaMeja & Bank Indonesia.</span>
        </div>
      </main>

      {/* Screen 13 & 14: Payment Drawer Modal Sheet */}
      {isDrawerOpen && (
        <div className="backdrop-blur-2xs fixed inset-0 z-50 flex items-end justify-center bg-black/60">
          <div className="max-h-[85vh] w-full max-w-md animate-in space-y-3.5 overflow-y-auto rounded-t-[24px] bg-white p-5 shadow-2xl duration-200 slide-in-from-bottom">
            {/* Grab Handle */}
            <div className="mx-auto h-1 w-9 rounded-full bg-zinc-300" />

            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[16px] font-semibold text-[#09090B]">
                  Pilih Metode Pembayaran
                </h3>
                <p className="text-[12px] text-zinc-500">
                  Total: Rp {grandTotal.toLocaleString("id-ID")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="text-[12.5px] font-semibold text-zinc-500 hover:text-black"
              >
                Tutup
              </button>
            </div>

            <HairlineDivider />

            {/* Payment Options List */}
            <div className="space-y-2">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon;
                const isSelected = selectedPaymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => {
                      selectPaymentMethod(method.id);
                      setIsDrawerOpen(false);
                    }}
                    className={`flex w-full items-start gap-3 rounded-xl p-3 text-left transition-all active:scale-98 ${
                      isSelected
                        ? "border border-[#F59E0B] bg-[#FFFBEB] ring-1 ring-[#F59E0B]/30"
                        : "border border-zinc-200/80 bg-white hover:border-zinc-300"
                    }`}
                  >
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${
                        isSelected ? "bg-[#FEF3C7] text-[#78350F]" : "bg-zinc-100 text-zinc-600"
                      }`}
                    >
                      <Icon className="size-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-[13.5px] font-semibold ${
                            isSelected ? "text-[#78350F]" : "text-[#09090B]"
                          }`}
                        >
                          {method.name}
                        </span>
                        {method.badge && (
                          <span className="py-0.2 rounded bg-amber-500/10 px-1.5 text-[9.5px] font-semibold text-[#D97706]">
                            {method.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11.5px] leading-snug text-zinc-500">
                        {method.description}
                      </p>
                    </div>

                    <div
                      className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? "border-[#F59E0B] bg-[#F59E0B] text-white"
                          : "border-zinc-300 bg-white"
                      }`}
                    >
                      {isSelected && <Check className="size-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Action Dock */}
      <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-zinc-200/80 bg-white/95 px-4 pt-3 pb-5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md">
        <AmberButton onClick={handleProceedPayment} icon={<Receipt className="size-4" />}>
          Konfirmasi & Bayar · Rp {grandTotal.toLocaleString("id-ID")}
        </AmberButton>
      </div>
    </div>
  );
}
