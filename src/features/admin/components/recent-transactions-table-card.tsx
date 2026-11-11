"use client";

import { SlidersHorizontal, MoreHorizontal, Receipt } from "lucide-react";

export function RecentTransactionsTableCard() {
  const transactions = [
    {
      id: "#8421 · Meja T-4 (Dine-in)",
      time: "12:04 PM",
      amount: "$58.54",
      status: "Preparing",
      statusColor: "bg-[#FEF3C7] text-[#B45309]",
      iconBg: "bg-[#DBEAFE] text-[#2563EB]",
    },
    {
      id: "#8420 · Meja T-2 (Dine-in)",
      time: "11:48 AM",
      amount: "$28.80",
      status: "Served",
      statusColor: "bg-[#ECFDF5] text-[#059669]",
      iconBg: "bg-[#F4F4F5] text-zinc-500",
    },
  ];

  return (
    <div className="flex w-full flex-col justify-between rounded-2xl border border-[#EEF0F3] bg-white p-[16px_20px_14px_20px] shadow-[0_1px_2px_rgba(16,24,40,0.02)] select-none">
      {/* Card Header */}
      <div className="mb-3 flex items-center justify-between gap-4">
        <span className="text-[14px] font-medium text-[#1F2937]">Recent POS Orders</span>
        <button
          type="button"
          className="flex h-[28px] items-center gap-1.5 rounded-[8px] border border-[#E5E7EB] bg-white px-2.5 text-[12px] font-medium text-[#1F2937] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-500" />
          <span>Filter</span>
        </button>
      </div>

      {/* Transaction Table */}
      <div className="flex w-full flex-col">
        {/* Table Head */}
        <div className="grid h-[30px] grid-cols-[1.6fr_1.05fr_0.95fr_0.85fr_32px] items-center rounded-[8px] border border-[#ECEDF0] bg-[#F8F9FB] px-3 text-[11.5px] text-[#6B7280]">
          <span>Order Details</span>
          <span>Time</span>
          <span>Amount</span>
          <span>Status</span>
          <div className="flex justify-end">
            <span className="flex h-5 w-6 items-center justify-center rounded-[5px] border border-[#ECEDF0] bg-white text-zinc-400">
              <MoreHorizontal className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* Rows */}
        {transactions.map((tx, idx) => (
          <div
            key={tx.id}
            className={`grid h-[46px] grid-cols-[1.6fr_1.05fr_0.95fr_0.85fr_32px] items-center px-3 transition-colors hover:bg-zinc-50/60 ${
              idx === 0 ? "border-b border-[#F3F4F6]" : ""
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
              <button
                type="button"
                title="Aksi / Actions"
                className="flex h-5 w-6 items-center justify-center rounded-[5px] border border-[#ECEDF0] bg-white text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
              >
                <MoreHorizontal className="h-3 w-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
