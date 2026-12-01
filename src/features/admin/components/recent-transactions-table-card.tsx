"use client";

import Link from "next/link";
import type { Route } from "next";
import { SlidersHorizontal, MoreHorizontal, Receipt } from "lucide-react";
import type { OrderDto } from "@/features/pos/api";

interface RecentTransactionsTableCardProps {
  orders?: OrderDto[];
}

export function RecentTransactionsTableCard({ orders = [] }: RecentTransactionsTableCardProps) {
  const transactions = orders.slice(0, 6).map((order) => {
    const status = (order.status ?? "").toLowerCase();
    const isCancelled = status === "cancelled";
    const isServed = status === "served" || order.payment_status === "paid";
    return {
      id: `${order.code} · Meja ${order.dining_table?.code ?? "Counter"} (Dine-in)`,
      rawId: order.id,
      time: new Date(order.created_at).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      amount: `Rp ${Math.round(order.total_amount).toLocaleString("id-ID")}`,
      status: order.status_label || order.status,
      statusColor: isCancelled
        ? "bg-[#FFE4E6] text-[#9F1239]"
        : isServed
          ? "bg-[#ECFDF5] text-[#059669]"
          : "bg-[#FEF3C7] text-[#B45309]",
      iconBg: isServed ? "bg-[#F4F4F5] text-zinc-500" : "bg-[#DBEAFE] text-[#2563EB]",
    };
  });

  return (
    <div className="border-specular-neutral flex w-full flex-col justify-between rounded-2xl bg-white p-[16px_20px_14px_20px] shadow-[0_1px_2px_rgba(16,24,40,0.02)] select-none">
      {/* Card Header */}
      <div className="mb-3 flex items-center justify-between gap-4">
        <span className="text-[14px] font-medium text-[#1F2937]">Recent POS Orders</span>
        <Link
          href={"/admin/transaksi" as Route}
          className="border-specular-neutral flex h-[28px] items-center gap-1.5 rounded-[8px] bg-white px-2.5 text-[12px] font-medium text-[#1F2937] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-500" />
          <span>Semua Transaksi</span>
        </Link>
      </div>

      {/* Transaction Table */}
      <div className="flex w-full flex-col">
        {/* Table Head */}
        <div className="border-specular-neutral grid h-[30px] grid-cols-[1.6fr_1.05fr_0.95fr_0.85fr_32px] items-center rounded-[8px] bg-[#F8F9FB] px-3 text-[11.5px] text-[#6B7280]">
          <span>Order Details</span>
          <span>Time</span>
          <span>Amount</span>
          <span>Status</span>
          <div className="flex justify-end">
            <span className="border-specular-neutral flex h-5 w-6 items-center justify-center rounded-[5px] bg-white text-zinc-400">
              <MoreHorizontal className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* Rows */}
        {transactions.length === 0 ? (
          <div className="px-3 py-6 text-center text-[12.5px] text-[#71717A]">
            Belum ada order POS pada outlet aktif.
          </div>
        ) : (
          transactions.map((tx, idx) => (
            <div
              key={tx.rawId}
              className={`grid h-[46px] grid-cols-[1.6fr_1.05fr_0.95fr_0.85fr_32px] items-center px-3 transition-colors hover:bg-zinc-50/60 ${
                idx < transactions.length - 1 ? "border-b border-[#F3F4F6]" : ""
              }`}
            >
              {/* Order Details */}
              <div className="flex min-w-0 items-center gap-2.5 pr-2">
                <div
                  className={`h-5 w-5 rounded-[6px] ${tx.iconBg} flex shrink-0 items-center justify-center`}
                >
                  <Receipt className="h-3 w-3" />
                </div>
                <span className="truncate text-[12.5px] font-normal text-[#111827]">{tx.id}</span>
              </div>

              {/* Time */}
              <span className="text-[12.5px] text-[#111827]">{tx.time}</span>

              {/* Amount */}
              <span className="text-[12.5px] font-medium text-[#111827]">{tx.amount}</span>

              {/* Status */}
              <div>
                <span
                  className={`inline-flex h-[22px] items-center rounded-full px-2.5 text-[11.5px] font-medium ${tx.statusColor}`}
                >
                  {tx.status}
                </span>
              </div>

              {/* More Action */}
              <div className="flex justify-end">
                <Link
                  href={"/admin/transaksi" as Route}
                  title="Detail Transaksi"
                  className="border-specular-neutral flex h-5 w-6 items-center justify-center rounded-[5px] bg-white text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
                >
                  <MoreHorizontal className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
