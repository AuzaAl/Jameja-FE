"use client";

import type { CSSProperties } from "react";
import type { KdsOrder } from "../types";

interface KdsTicketCardProps {
  order: KdsOrder;
  onAction: () => void;
  actionText: string;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function KdsTicketCard({ order, onAction, actionText }: KdsTicketCardProps) {
  const timerStr = formatTimer(order.elapsedSeconds);

  // Exact 1:1 gradients & styles extracted directly from Figcraft design nodes
  let headerGradientStyle: CSSProperties = {
    background: "linear-gradient(135deg, #DBEAFE 0%, #A8CDFF 49%, #DBEAFE 100%)",
  };
  let headerTextColor = "text-[#1E3A8A]";
  let timerChipClass = "bg-white text-[#1E3A8A]";

  if (order.status === "preparing") {
    headerGradientStyle = {
      background: "linear-gradient(135deg, #FEF3C7 0%, #FDE68A 50%, #FEF3C7 100%)",
    };
    headerTextColor = "text-[#78350F]";
    timerChipClass = order.isLate ? "bg-[#DC2626] text-white" : "bg-white text-[#78350F]";
  } else if (order.status === "ready") {
    headerGradientStyle = {
      background: "linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 50%, #ECFDF5 100%)",
    };
    headerTextColor = "text-[#065F46]";
    timerChipClass = "bg-white text-[#065F46]";
  }

  return (
    <div
      className={`flex h-[606px] w-[320px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl p-2.5 transition duration-150 select-none ${
        order.isLate ? "border-urgent-solid" : "border-specular-neutral"
      }`}
      style={{
        background: "linear-gradient(180deg, #FFFFFF 0%, #EAEAEF 100%)",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.03), inset 0 0 50px rgba(255, 255, 255, 0.7)",
      }}
    >
      {/* 1. Ticket Header (h=63px, rounded-xl, 135deg gradient, px-3.5 py-3) */}
      <div
        className="flex h-[63px] shrink-0 items-center justify-between rounded-xl px-3.5 py-3"
        style={headerGradientStyle}
      >
        <div className="flex flex-col leading-tight">
          <span className={`text-[18px] font-semibold tracking-[-0.4px] ${headerTextColor}`}>
            {order.orderNumber}
          </span>
          <span className={`text-[12px] font-medium opacity-90 ${headerTextColor}`}>
            {order.source}
          </span>
        </div>

        {/* Timer Chip */}
        <div
          className={`flex h-[25px] items-center rounded-full px-2.5 text-[14px] font-semibold tracking-wide shadow-2xs ${timerChipClass}`}
        >
          {order.isLate ? `${timerStr} LATE` : timerStr}
        </div>
      </div>

      {/* 2. Ticket Body (Pure white inner card, rounded-xl, padding 14px, overflow-y-auto) */}
      <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto rounded-xl bg-white p-3.5 dark:bg-zinc-900">
        {order.items.map((item, idx) => (
          <div key={idx} className="flex flex-col leading-snug">
            <span className="text-[13px] font-semibold text-[#18181B] dark:text-zinc-100">
              {item.qty}×&nbsp; {item.name}
            </span>
            {item.modifier && (
              <span className="mt-0.5 pl-3 text-[11.5px] font-normal text-[#71717A] dark:text-zinc-400">
                · {item.modifier}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* 3. KDS Action Button (h=62px, rounded-xl, 135deg metallic gradient with 1px stroke & inner highlight) */}
      <div className="pt-2.5">
        <button
          type="button"
          onClick={onAction}
          className="border-specular-primary flex h-[62px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl text-[14px] font-semibold text-white transition hover:opacity-95 active:scale-[0.99]"
          style={{
            background: "linear-gradient(135deg, #525252 1%, #0A0A0A 58%, #0A0A0A 100%)",
            boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.18)",
          }}
        >
          <span>{actionText}</span>
        </button>
      </div>
    </div>
  );
}
