"use client";

import { useMemo } from "react";
import type { BdsOrder } from "../types";
import { useBds } from "../bds-context";

interface BdsTicketCardProps {
  order: BdsOrder;
}

function formatTimer(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function BdsTicketCard({ order }: BdsTicketCardProps) {
  const { startPreparing, markReady, markServed } = useBds();

  const timerText = useMemo(() => formatTimer(order.elapsedSeconds), [order.elapsedSeconds]);

  const handleAction = () => {
    if (order.status === "new") {
      startPreparing(order.id);
    } else if (order.status === "preparing") {
      markReady(order.id);
    } else if (order.status === "ready") {
      markServed(order.id);
    }
  };

  const actionLabel =
    order.status === "new"
      ? "Mulai Racik"
      : order.status === "preparing"
        ? "Tandai Siap"
        : "Serahkan";

  // Exact Figcraft header styles
  const headerGradient =
    order.status === "new"
      ? "linear-gradient(90deg, #DBEAFD 0%, #A8CDFF 48.84%, #DBEAFD 100%)"
      : order.status === "preparing"
        ? "linear-gradient(90deg, #FDF3C7 0%, #FFE683 49.6%, #FDF3C7 100%)"
        : "linear-gradient(90deg, #EBFCF5 0%, #D0F9E4 50%, #EBFCF5 100%)";

  const textColor =
    order.status === "new"
      ? "text-[#1E398A]"
      : order.status === "preparing"
        ? "text-[#78350F]"
        : "text-[#065F46]";

  return (
    <div
      className="flex h-full w-full max-w-[320.5px] flex-col justify-between rounded-[16px] border border-[#E4E4E6] p-[10px] shadow-2xs select-none dark:border-zinc-800"
      style={{
        background: "linear-gradient(180deg, #FFFFFF 0%, #EAEAEE 100%)",
      }}
    >
      {/* 1. Ticket Header (Figcraft: rounded-[12px], p=[12px, 14px]) */}
      <div
        className="flex items-center justify-between rounded-[12px] px-[14px] py-[12px]"
        style={{ background: headerGradient }}
      >
        <div className="flex flex-col">
          <span className={`text-[18px] leading-tight font-semibold tracking-[-0.4px] ${textColor}`}>
            {order.orderNumber}
          </span>
          <span className={`mt-0.5 text-[12px] leading-tight font-medium ${textColor}`}>
            {order.source}
          </span>
        </div>

        {/* Timer Chip */}
        {order.status === "preparing" && order.isLate ? (
          <div className="flex items-center rounded-full bg-[#DC2626] px-[10px] py-[4px] shadow-2xs">
            <span className="text-[12px] font-semibold text-white">
              {timerText} LATE
            </span>
          </div>
        ) : (
          <div className="flex items-center rounded-full bg-white px-[10px] py-[4px] shadow-2xs dark:bg-zinc-900">
            <span className={`text-[14px] font-semibold ${textColor}`}>
              {timerText}
            </span>
          </div>
        )}
      </div>

      {/* 2. Ticket Body (Figcraft: rounded-[12px], bg=#ffffff, p=[14px], gap=[10px]) */}
      <div className="my-[10px] flex flex-1 flex-col gap-[10px] rounded-[12px] bg-white p-[14px] dark:bg-zinc-900">
        {order.items.map((item, idx) => (
          <div key={idx} className="flex flex-col">
            <span className="text-[14px] leading-snug font-medium text-[#18181B] dark:text-zinc-100">
              {item.qty}×  {item.name}
            </span>
            {item.modifier && (
              <span className="mt-0.5 text-[12px] leading-snug font-normal text-[#52525B] dark:text-zinc-400">
                · {item.modifier}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* 3. KDS BUTTON (Figcraft: rounded-[12px], h=62px, gradient=#525252 to #0A0A0A) */}
      <button
        type="button"
        onClick={handleAction}
        className="flex h-[62px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-white/20 text-[16px] font-semibold text-white transition hover:opacity-95 active:scale-[0.99]"
        style={{
          background: "linear-gradient(135deg, #525252 0.96%, #0A0A0A 58.17%)",
        }}
      >
        <span>{actionLabel}</span>
        {/* White arrow chevron icon */}
        <svg
          className="size-3 text-white"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2 2l4 4-4 4" />
          <path d="M6 2l4 4-4 4" />
        </svg>
      </button>
    </div>
  );
}
