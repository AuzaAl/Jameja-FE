"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { channels, events, getEcho } from "@/lib/echo";
import { queryKeys } from "@/lib/query-keys";
import { useUiStore } from "@/stores/ui-store";
import { playSoftAlertChime, type OperationalAlertDto } from "./use-operational-alerts";

interface OperationalAlertPayload {
  alert?: OperationalAlertDto;
}

interface MessagePayload {
  message?: string;
}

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
      void queryClient.invalidateQueries({ queryKey: queryKeys.alerts.all });
    };

    const invalidateOrders = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tables.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.alerts.all });
    };

    const invalidateCashier = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.payments.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tables.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.customerRequests.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.alerts.all });
    };

    const notifyAlert = (payload: unknown, soundEnabled: boolean) => {
      invalidateTables();
      const alert = (payload as OperationalAlertPayload | null)?.alert;
      if (!alert) return;
      if (soundEnabled) {
        playSoftAlertChime();
      }
      if (alert.severity === "critical" || alert.severity === "warning") {
        toast.warning(alert.title, { description: alert.message });
      } else {
        toast.info(alert.title, { description: alert.message });
      }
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
        .listen(events.cashierPaymentReceived, (payload: unknown) => {
          invalidateCashier();
          const msg = (payload as MessagePayload | null)?.message;
          if (useUiStore.getState().cashierSoundEnabled) {
            playSoftAlertChime();
          }
          toast.success(msg || "Pembayaran QRIS berhasil diterima.");
        })
        .listen(events.paymentStatusChanged, invalidateCashier)
        .listen(events.serviceRequested, (payload: unknown) => {
          invalidateCashier();
          const msg = (payload as MessagePayload | null)?.message;
          if (useUiStore.getState().cashierSoundEnabled) {
            playSoftAlertChime();
          }
          toast.info(msg || "Ada permintaan bill baru dari meja.");
        })
        .listen(events.serviceRequestUpdated, invalidateCashier)
        .listen(events.operationalAlert, (payload: unknown) => {
          notifyAlert(payload, useUiStore.getState().cashierSoundEnabled);
        });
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
          const msg = (payload as MessagePayload | null)?.message;
          if (useUiStore.getState().waiterSoundEnabled) {
            playSoftAlertChime();
          }
          toast.info(msg || "Pesanan siap diantar ke meja.");
        })
        .listen(events.serviceRequested, (payload: unknown) => {
          invalidateTables();
          const msg = (payload as MessagePayload | null)?.message;
          if (useUiStore.getState().waiterSoundEnabled) {
            playSoftAlertChime();
          }
          toast.info(msg || "Ada panggilan baru dari meja tamu.");
        })
        .listen(events.serviceRequestUpdated, invalidateTables)
        .listen(events.operationalAlert, (payload: unknown) => {
          notifyAlert(payload, useUiStore.getState().waiterSoundEnabled);
        });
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
