"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { channels, events, getEcho } from "@/lib/echo";
import { queryKeys } from "@/lib/query-keys";

export interface UseOutletRealtimeOptions {
  outletId?: number | string | null;
  listenTables?: boolean;
  listenOrders?: boolean;
  listenCashier?: boolean;
  listenKdsStation?: "kitchen" | "bar";
  listenWaiter?: boolean;
  onNewTicket?: (station: "kitchen" | "bar") => void;
  onWaiterOrderReady?: (payload?: unknown) => void;
}

/**
 * Subscribes to Jameja-BE Reverb private channels for live POS / KDS / BDS / Waiter sync.
 */
export function useOutletRealtime({
  outletId,
  listenTables = false,
  listenOrders = false,
  listenCashier = false,
  listenKdsStation,
  listenWaiter = false,
  onNewTicket,
  onWaiterOrderReady,
}: UseOutletRealtimeOptions) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!outletId) return;
    const echo = getEcho();
    if (!echo) return;

    const joinedChannels: string[] = [];

    const invalidateTables = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tables.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.customerRequests.all });
    };

    const invalidateOrders = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tables.all });
    };

    const invalidateCashier = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.payments.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tables.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.customerRequests.all });
    };

    if (listenTables) {
      const ch = channels.tables(outletId);
      joinedChannels.push(ch);
      echo
        .private(ch)
        .listen(events.tableStatusChanged, invalidateTables)
        .listen(events.serviceRequested, invalidateTables)
        .listen(events.serviceRequestUpdated, invalidateTables);
    }

    if (listenOrders) {
      const ch = channels.orders(outletId);
      joinedChannels.push(ch);
      echo
        .private(ch)
        .listen(events.orderSubmitted, invalidateOrders)
        .listen(events.orderStatusChanged, invalidateOrders)
        .listen(events.paymentStatusChanged, invalidateCashier);
    }

    if (listenCashier) {
      const ch = channels.cashier(outletId);
      joinedChannels.push(ch);
      echo
        .private(ch)
        .listen(events.cashierPaymentReceived, invalidateCashier)
        .listen(events.paymentStatusChanged, invalidateCashier)
        .listen(events.serviceRequested, invalidateCashier)
        .listen(events.serviceRequestUpdated, invalidateCashier);
    }

    if (listenKdsStation) {
      const ch = channels.kds(outletId, listenKdsStation);
      joinedChannels.push(ch);
      echo
        .private(ch)
        .listen(events.orderTicketCreated, () => {
          invalidateOrders();
          onNewTicket?.(listenKdsStation);
        })
        .listen(events.orderStatusChanged, invalidateOrders);
    }

    if (listenWaiter) {
      const ch = channels.waiter(outletId);
      joinedChannels.push(ch);
      echo
        .private(ch)
        .listen(events.waiterOrderReady, (payload: unknown) => {
          invalidateOrders();
          onWaiterOrderReady?.(payload);
          toast.info("Pesanan siap diantar ke meja.");
        })
        .listen(events.serviceRequested, () => {
          invalidateTables();
          toast.info("Ada panggilan baru dari meja tamu.");
        })
        .listen(events.serviceRequestUpdated, invalidateTables);
    }

    return () => {
      for (const ch of joinedChannels) {
        echo.leave(ch);
      }
    };
  }, [
    outletId,
    listenTables,
    listenOrders,
    listenCashier,
    listenKdsStation,
    listenWaiter,
    onNewTicket,
    onWaiterOrderReady,
    queryClient,
  ]);
}
