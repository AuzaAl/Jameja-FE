"use client";

import type { CSSProperties } from "react";
import {
  PaymentMethodBrandBadge,
  resolveMethodBrandKind,
} from "@/components/shared/payment-brand-logos";
import { formatRupiah } from "../data";
import type { AdminTransaction, TransactionStatus } from "../types";

interface TransaksiTableProps {
  transactions: AdminTransaction[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onSelectTransaction: (tx: AdminTransaction) => void;
}

const STATUS_BADGE_MAP: Record<
  TransactionStatus,
  { bg: string; text: string; dot: string; specular: string }
> = {
  Lunas: {
    bg: "bg-[#ECFDF5]",
    text: "text-[#065F46]",
    dot: "bg-[#10B981]",
    specular: "#10B981",
  },
  "Open Bill": {
    bg: "bg-[#FEF3C7]",
    text: "text-[#92400E]",
    dot: "bg-[#F59E0B]",
    specular: "#F59E0B",
  },
  Void: {
    bg: "bg-[#FFE4E6]",
    text: "text-[#9F1239]",
    dot: "bg-[#F43F5E]",
    specular: "#F43F5E",
  },
  Refund: {
    bg: "bg-[#FFEDD5]",
    text: "text-[#9A3412]",
    dot: "bg-[#EA580C]",
    specular: "#EA580C",
  },
};

export function TransaksiTable({
  transactions,
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onSelectTransaction,
}: TransaksiTableProps) {
  const startIdx = (currentPage - 1) * pageSize + 1;
  const endIdx = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Table Content */}
      <div className="no-scrollbar flex-1 overflow-x-auto overflow-y-auto">
        <table className="w-full min-w-[960px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA]/70">
              <th className="min-w-[210px] px-5 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                ORDER &amp; SESI
              </th>
              <th className="w-[260px] min-w-[235px] px-4 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                MEJA &amp; KANAL
              </th>
              <th className="w-[130px] px-4 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                STAF / KASIR
              </th>
              <th className="w-[120px] px-4 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                METODE
              </th>
              <th className="w-[130px] px-4 py-2.5 text-right text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                TOTAL
              </th>
              <th className="w-[130px] px-4 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                STATUS
              </th>
              <th className="w-[90px] px-5 py-2.5 text-right text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                AKSI
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F4F4F5]">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-[13px] text-[#71717A]">
                  Tidak ada transaksi yang cocok dengan filter atau pencarian.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => {
                const badge = STATUS_BADGE_MAP[tx.status];
                return (
                  <tr key={tx.id} className="group transition-colors hover:bg-zinc-50/70">
                    {/* ORDER & SESI */}
                    <td className="px-5 py-2.5">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[13px] font-semibold text-[#09090B]">
                            {tx.orderCode}
                          </span>
                          <span className="rounded-full bg-[#F4F4F6] px-2 py-0.5 font-mono text-[10.5px] font-medium text-[#52525B]">
                            {tx.sessionCode}
                          </span>
                        </div>
                        <span className="text-[11.5px] text-[#71717A]">
                          {tx.createdAt} · {tx.items.length} item
                        </span>
                      </div>
                    </td>

                    {/* MEJA & KANAL */}
                    <td className="max-w-[280px] px-4 py-2.5">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span className="shrink-0 rounded-[5px] bg-[#F4F4F5] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#18181B]">
                            {tx.tableCode}
                          </span>
                          <span
                            title={tx.guestName}
                            className="min-w-0 truncate text-[13px] font-medium text-[#09090B]"
                          >
                            {tx.guestName}
                          </span>
                        </div>
                        <span className="text-[11.5px] text-[#71717A]">{tx.channel}</span>
                      </div>
                    </td>

                    {/* STAF / KASIR */}
                    <td className="px-4 py-2.5 text-[13px] font-normal text-[#09090B]">
                      {tx.staffName}
                    </td>

                    {/* METODE */}
                    <td className="px-4 py-2.5 text-[12.5px] font-medium text-[#52525B]">
                      <div className="inline-flex items-center gap-2 whitespace-nowrap">
                        <PaymentMethodBrandBadge
                          kind={resolveMethodBrandKind(tx.paymentMethod)}
                          bankName={tx.paymentMethod}
                          size="xs"
                        />
                        <span>{tx.paymentMethod}</span>
                      </div>
                    </td>

                    {/* TOTAL */}
                    <td className="px-4 py-2.5 text-right text-[13px] font-semibold text-[#09090B] tabular-nums">
                      {formatRupiah(tx.totalRp)}
                    </td>

                    {/* STATUS */}
                    <td className="px-4 py-2.5">
                      <span
                        style={{ "--specular-color": badge.specular } as CSSProperties}
                        className={`border-specular-status inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium ${badge.bg} ${badge.text}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                        {tx.status}
                      </span>
                    </td>

                    {/* AKSI */}
                    <td className="px-5 py-2.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectTransaction(tx)}
                        className="border-specular-neutral inline-flex h-[30px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-white px-3.5 text-[12px] font-medium whitespace-nowrap text-[#09090B] shadow-2xs transition-colors hover:bg-zinc-50"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer / Pager */}
      <div className="flex shrink-0 items-center justify-between border-t border-[#E4E4E7] bg-white px-5 py-3">
        <span className="text-[12px] font-normal text-[#71717A] tabular-nums">
          {totalItems > 0
            ? `Menampilkan ${startIdx}–${endIdx} dari ${totalItems} transaksi`
            : "Menampilkan 0 dari 0 transaksi"}
        </span>

        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalPages }).map((_, i) => {
            const pageNum = i + 1;
            const isActive = pageNum === currentPage;
            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => onPageChange(pageNum)}
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] text-[12px] font-medium tabular-nums transition-colors ${
                  isActive
                    ? "border-specular-status bg-[#EFF6FF] text-[#2563EB] [--specular-color:#2563EB]"
                    : "text-[#52525B] hover:bg-zinc-100"
                }`}
              >
                {pageNum}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
