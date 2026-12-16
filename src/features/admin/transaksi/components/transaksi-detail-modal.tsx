"use client";

import { useEffect } from "react";
import { X, Printer, CheckCircle2, AlertTriangle } from "lucide-react";
import {
  PaymentMethodBrandBadge,
  resolveMethodBrandKind,
} from "@/components/shared/payment-brand-logos";
import { formatRupiah } from "../data";
import type { AdminTransaction } from "../types";

interface TransaksiDetailModalProps {
  transaction: AdminTransaction | null;
  isOpen: boolean;
  onClose: () => void;
  onMarkPaid: (txId: string) => void;
  onPrintReceipt: (tx: AdminTransaction) => void;
}

export function TransaksiDetailModal({
  transaction,
  isOpen,
  onClose,
  onMarkPaid,
  onPrintReceipt,
}: TransaksiDetailModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !transaction) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/60 p-4 backdrop-blur-[4px] fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaksi-detail-title"
    >
      <div className="border-specular-neutral flex max-h-[90dvh] w-full max-w-[500px] animate-in flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_20px_40px_rgba(9,9,11,0.18)] duration-150 zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 pt-4 pb-3.5">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h3 id="transaksi-detail-title" className="text-[15px] font-semibold text-[#09090B]">
                Detail Transaksi{" "}
                <span className="font-mono text-[#2563EB]">{transaction.orderCode}</span>
              </h3>
              <span className="rounded-full bg-[#F4F4F6] px-2 py-0.5 font-mono text-[11px] font-medium text-[#52525B]">
                {transaction.sessionCode}
              </span>
            </div>
            <p className="text-[12px] text-[#71717A]">
              {transaction.tableCode} ({transaction.tableArea}) · {transaction.createdAt}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail transaksi"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#71717A] transition-colors hover:bg-zinc-100 hover:text-[#09090B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
          {/* Metadata Grid */}
          <div className="border-specular-neutral grid grid-cols-2 gap-3 rounded-[12px] bg-[#F8F8FA] p-3.5 text-[12px]">
            <div>
              <span className="text-[#71717A]">Tamu / Meja</span>
              <p className="font-semibold text-[#09090B]">{transaction.guestName}</p>
            </div>
            <div>
              <span className="text-[#71717A]">Kanal Pemesanan</span>
              <p className="font-semibold text-[#09090B]">{transaction.channel}</p>
            </div>
            <div>
              <span className="text-[#71717A]">Kasir / Staf PIC</span>
              <p className="font-semibold text-[#09090B]">{transaction.staffName}</p>
            </div>
            <div>
              <span className="text-[#71717A]">Metode Pembayaran</span>
              <div className="mt-0.5 flex items-center gap-2 font-semibold text-[#09090B]">
                <PaymentMethodBrandBadge
                  kind={resolveMethodBrandKind(transaction.paymentMethod)}
                  bankName={transaction.paymentMethod}
                  size="xs"
                />
                <span>
                  {transaction.paymentMethod} · {transaction.status}
                </span>
              </div>
            </div>
          </div>

          {/* Void / Refund Audit Notice */}
          {(transaction.status === "Void" || transaction.status === "Refund") && (
            <div className="flex items-start gap-2.5 rounded-[12px] border-[1.5px] border-[#F43F5E]/60 bg-[#FFE4E6]/50 p-3 text-[12px] text-[#9F1239]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="flex flex-col gap-0.5">
                <span className="font-semibold">Catatan Audit {transaction.status}</span>
                <span>{transaction.voidReason}</span>
                {transaction.authorizedBy && (
                  <span className="text-[11px] opacity-85">
                    Otorisasi PIN: {transaction.authorizedBy}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Order Items */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
              Rincian Item Pesanan
            </span>
            <div className="border-specular-neutral divide-y divide-[#F4F4F5] rounded-[12px] bg-white">
              {transaction.items.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-3 px-3.5 py-2.5">
                  <div className="flex min-w-0 flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[12px] font-semibold text-[#09090B] tabular-nums">
                        {item.qty}x
                      </span>
                      <span className="truncate text-[13px] font-medium text-[#09090B]">
                        {item.name}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#71717A]">
                      <span>Station: {item.station}</span>
                      {item.note && <span>· Catatan: {item.note}</span>}
                    </div>
                  </div>
                  <span className="shrink-0 text-[13px] font-medium text-[#09090B] tabular-nums">
                    {formatRupiah(item.qty * item.unitPriceRp)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Financial Summary */}
          <div className="border-specular-neutral flex flex-col gap-1.5 rounded-[12px] bg-[#F8F8FA] p-3.5 text-[12.5px]">
            <div className="flex justify-between text-[#52525B]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatRupiah(transaction.subtotalRp)}</span>
            </div>
            <div className="flex justify-between text-[#52525B]">
              <span>Service Charge</span>
              <span className="tabular-nums">{formatRupiah(transaction.serviceChargeRp)}</span>
            </div>
            <div className="flex justify-between text-[#52525B]">
              <span>Pajak Restoran (PB1)</span>
              <span className="tabular-nums">{formatRupiah(transaction.taxRp)}</span>
            </div>
            {transaction.discountRp > 0 && (
              <div className="flex justify-between text-[#065F46]">
                <span>Diskon</span>
                <span className="tabular-nums">-{formatRupiah(transaction.discountRp)}</span>
              </div>
            )}
            <div className="mt-1 flex justify-between border-t border-[#E4E4E7] pt-2 text-[14px] font-bold text-[#09090B]">
              <span>Total Tagihan</span>
              <span className="tabular-nums">{formatRupiah(transaction.totalRp)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#E4E4E7] px-5 py-3.5">
          <button
            type="button"
            onClick={() => onPrintReceipt(transaction)}
            className="border-specular-neutral flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[10px] bg-white px-3.5 text-[12px] font-medium text-[#18181B] shadow-2xs transition-colors hover:bg-zinc-50"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Cetak Salinan Struk</span>
          </button>

          <div className="flex items-center gap-2">
            {transaction.status === "Open Bill" && (
              <button
                type="button"
                onClick={() => {
                  onMarkPaid(transaction.id);
                  onClose();
                }}
                className="border-specular-primary flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[10px] px-4 text-[12px] font-medium text-white shadow-xs transition-opacity hover:opacity-95"
                style={{
                  background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                }}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Tandai Lunas</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="border-specular-neutral flex h-[34px] cursor-pointer items-center justify-center rounded-[10px] bg-white px-4 text-[12px] font-medium text-[#18181B] shadow-2xs transition-colors hover:bg-zinc-50"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
