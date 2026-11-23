"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  WaiterMobileShell,
  WAITER_CARD_BORDER,
  WAITER_PRIMARY_BTN_STYLE,
} from "@/features/waiter/components/waiter-mobile-shell";
import { WaiterEmptyState } from "@/features/waiter/components/waiter-empty-state";
import { INITIAL_WAITER_READY_TICKETS } from "@/features/waiter/mock-data";
import type { WaiterReadyTicket } from "@/features/waiter/types";

export default function WaiterSiapAntarPage() {
  const [tickets, setTickets] = useState<WaiterReadyTicket[]>(INITIAL_WAITER_READY_TICKETS);

  function handleMarkServed(ticket: WaiterReadyTicket) {
    setTickets((prev) => prev.filter((item) => item.id !== ticket.id));
    toast.success(`Pesanan ${ticket.tableCode} (${ticket.station}) ditandai sudah disajikan.`);
  }

  return (
    <WaiterMobileShell
      headerTitle="Siap Antar (Ready)"
      headerMeta={tickets.length > 0 ? "Urutan FIFO Terlama" : "0 Antrean"}
      activeTab="siap"
      readyCount={tickets.length}
      callCount={2}
    >
      {tickets.length === 0 ? (
        <WaiterEmptyState
          title="Semua Hidangan Sudah Diantar"
          description="Antrean Kitchen & Bar saat ini kosong. Kerja bagus!"
        />
      ) : (
        <div className="flex flex-col gap-3 p-4">
          {tickets.map((ticket) => (
            <article
              key={ticket.id}
              style={WAITER_CARD_BORDER}
              className="flex flex-col gap-2.5 rounded-[16px] p-4"
            >
              {/* Head Row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-[25px] items-center rounded-[8px] bg-[#ECFDF5] px-2.5 text-[14px] font-semibold text-[#065F46]">
                    {ticket.tableCode}
                  </span>
                  <span className="text-[12px] font-medium text-[#64748B]">{ticket.station}</span>
                </div>

                <span className="text-[14px] font-semibold text-[#2563EB] tabular-nums">
                  {ticket.elapsed}
                </span>
              </div>

              {/* Items Summary */}
              <p className="text-[14px] leading-snug font-normal text-[#18181B]">
                {ticket.itemsSummary}
              </p>

              {/* Served CTA (44px) */}
              <button
                type="button"
                onClick={() => handleMarkServed(ticket)}
                style={WAITER_PRIMARY_BTN_STYLE}
                className="flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-white transition hover:opacity-95 active:scale-[0.98]"
              >
                Tandai Disajikan (Served)
              </button>
            </article>
          ))}
        </div>
      )}
    </WaiterMobileShell>
  );
}
