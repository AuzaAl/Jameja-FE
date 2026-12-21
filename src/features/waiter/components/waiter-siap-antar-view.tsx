"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/features/auth/hooks";
import { updateOrderStatus } from "@/features/pos/api";
import { useOutletRealtime } from "@/features/pos/hooks/use-outlet-realtime";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { toastAction } from "@/lib/toast-action";
import { useWaiterData } from "../api";
import {
  WaiterMobileShell,
  WAITER_CARD_BORDER,
  WAITER_PRIMARY_BTN_STYLE,
} from "./waiter-mobile-shell";
import { WaiterEmptyState } from "./waiter-empty-state";
import type { WaiterReadyTicket } from "../types";

export interface WaiterSiapAntarViewProps {
  empty?: boolean;
}

export function WaiterSiapAntarView({ empty = false }: WaiterSiapAntarViewProps) {
  const queryClient = useQueryClient();
  const { currentOutlet } = useSession();

  useOutletRealtime({
    outletId: currentOutlet?.id,
    listenWaiter: true,
    listenOrders: true,
  });

  const { readyTickets, callCount } = useWaiterData();
  const tickets: WaiterReadyTicket[] = empty ? [] : readyTickets;

  const markServedMutation = useMutation({
    mutationFn: async (ticket: WaiterReadyTicket) => {
      await updateOrderStatus(ticket.id, "served");
      return ticket;
    },
    onSuccess: async (ticket) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.alerts.all }),
      ]);
      toastAction("save", `Pesanan ${ticket.tableCode} ditandai sudah disajikan`);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  return (
    <WaiterMobileShell
      headerTitle="Siap Antar (Ready)"
      headerMeta={tickets.length > 0 ? "Urutan FIFO Terlama" : "0 Antrean"}
      activeTab="siap"
      readyCount={tickets.length}
      callCount={callCount}
    >
      {tickets.length === 0 ? (
        <WaiterEmptyState
          title="Semua Hidangan Sudah Diantar"
          description="Antrean Kitchen & Bar saat ini kosong. Kerja bagus!"
        />
      ) : (
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-3.5 p-4 md:grid-cols-2 md:p-6 xl:grid-cols-3">
          {tickets.map((ticket) => (
            <article
              key={ticket.id}
              style={WAITER_CARD_BORDER}
              className="flex flex-col gap-2.5 rounded-[16px] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-[25px] items-center rounded-[8px] bg-[#ECFDF5] px-2.5 text-[14px] font-semibold text-[#065F46]">
                    {ticket.tableCode}
                  </span>
                  <span className="text-[12px] font-medium text-[#64748B]">{ticket.station}</span>
                </div>

                <span
                  className={
                    ticket.elapsedMinutes >= 3
                      ? "text-[14px] font-semibold text-[#B91C1C] tabular-nums"
                      : "text-[14px] font-semibold text-[#2563EB] tabular-nums"
                  }
                >
                  {ticket.elapsed}
                </span>
              </div>

              <p className="text-[14px] leading-snug font-normal text-[#18181B]">
                {ticket.itemsSummary}
              </p>

              <button
                type="button"
                disabled={markServedMutation.isPending}
                onClick={() => markServedMutation.mutate(ticket)}
                style={WAITER_PRIMARY_BTN_STYLE}
                className="flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-white transition hover:opacity-95 active:scale-[0.98] disabled:opacity-50"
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
