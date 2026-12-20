"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useHasPermission, useSession } from "@/features/auth/hooks";
import {
  fetchOrders,
  updateOrderStatus,
  type OrderDto,
  type OrderItemDto,
} from "@/features/pos/api";
import { useOutletRealtime } from "@/features/pos/hooks/use-outlet-realtime";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { toastAction } from "@/lib/toast-action";

export type DisplayTicketStatus = "new" | "preparing" | "ready" | "served";

export interface DisplayTicketItem {
  name: string;
  qty: number;
  modifier?: string;
}

export interface DisplayTicketOrder<TStation extends string = string> {
  id: string;
  orderNumber: string;
  type: "Dine-in" | "Takeaway" | "Online";
  source: string;
  station: TStation;
  status: DisplayTicketStatus;
  items: DisplayTicketItem[];
  elapsedSeconds: number;
  isLate?: boolean;
  createdAt: number;
  completedAt?: number;
}

function playTicketChime() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {
    // Browser autoplay policies can block audio until first interaction.
  }
}

function resolveStationTicketStatus(
  orderStatus: string,
  stationItems: OrderItemDto[],
): DisplayTicketStatus {
  const rawOrderStatus = orderStatus.toLowerCase();
  if (rawOrderStatus === "served" || rawOrderStatus === "paid") {
    return "served";
  }

  const itemStatuses = stationItems.map((item) => item.status?.toLowerCase() ?? "");
  if (itemStatuses.some((s) => s === "new")) return "new";
  if (itemStatuses.some((s) => s === "preparing")) return "preparing";
  if (itemStatuses.some((s) => s === "ready")) return "ready";
  if (itemStatuses.length > 0 && itemStatuses.every((s) => s === "served")) return "served";

  if (rawOrderStatus === "preparing") return "preparing";
  if (rawOrderStatus === "ready") return "ready";
  return "new";
}

export function mapOrderDtoToDisplayTicket<TStation extends string>(
  dto: OrderDto,
  station: "kitchen" | "bar",
  stationLabel: TStation,
  nowMs: number,
  lateThresholdSeconds: number,
): DisplayTicketOrder<TStation> | null {
  const stationItems = (dto.items ?? []).filter(
    (item) => item.station === station && !item.voided_at,
  );
  if (stationItems.length === 0) return null;

  const status = resolveStationTicketStatus(dto.status, stationItems);

  const createdMs = new Date(dto.created_at).getTime() || nowMs;
  const updatedMs = new Date(dto.updated_at).getTime() || createdMs;
  const elapsedSeconds =
    status === "served" ? 0 : Math.max(0, Math.floor((nowMs - createdMs) / 1000));
  const tableCode = dto.dining_table?.code ?? "-";

  return {
    id: String(dto.id),
    orderNumber: dto.code,
    type: "Dine-in",
    source: `Meja ${tableCode} · Dine-in`,
    station: stationLabel,
    status,
    items: stationItems.map((item) => ({
      name: item.menu_name,
      qty: item.quantity,
      modifier: item.notes ?? undefined,
    })),
    elapsedSeconds,
    isLate: status === "preparing" && elapsedSeconds >= lateThresholdSeconds,
    createdAt: createdMs,
    completedAt: status === "served" ? updatedMs : undefined,
  };
}

export function useStationBoard<TStation extends string>({
  station,
  defaultStationLabel,
  lateThresholdSeconds,
  preparingMessage,
  readyMessage,
  servedMessage,
}: {
  station: "kitchen" | "bar";
  defaultStationLabel: TStation;
  lateThresholdSeconds: number;
  preparingMessage: string;
  readyMessage: string;
  servedMessage: string;
}) {
  const queryClient = useQueryClient();
  const { currentOutlet } = useSession();
  const canMarkServed = useHasPermission("orders.edit");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const handleNewTicket = useCallback(() => {
    playTicketChime();
    toastAction("info", `Tiket baru masuk ke ${station === "bar" ? "Bar" : "Dapur"}`);
  }, [station]);

  useOutletRealtime({
    outletId: currentOutlet?.id,
    listenKdsStation: station,
    onNewTicket: handleNewTicket,
  });

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setIsSidebarOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeQuery = useQuery({
    queryKey: queryKeys.orders.byStation(station, "active"),
    queryFn: () => fetchOrders({ active: true, station, per_page: 50 }),
    refetchInterval: 30000,
  });

  const servedQuery = useQuery({
    queryKey: queryKeys.orders.byStation(station, "served"),
    queryFn: () => fetchOrders({ status: "served", station, per_page: 50 }),
  });

  const orders = useMemo(() => {
    const merged = new Map<number, OrderDto>();
    for (const dto of activeQuery.data ?? []) merged.set(dto.id, dto);
    for (const dto of servedQuery.data ?? []) merged.set(dto.id, dto);

    return Array.from(merged.values())
      .map((dto) =>
        mapOrderDtoToDisplayTicket(dto, station, defaultStationLabel, nowMs, lateThresholdSeconds),
      )
      .filter((item): item is DisplayTicketOrder<TStation> => item !== null)
      .sort((a, b) => a.createdAt - b.createdAt);
  }, [
    activeQuery.data,
    servedQuery.data,
    station,
    defaultStationLabel,
    nowMs,
    lateThresholdSeconds,
  ]);

  const statusMutation = useMutation({
    mutationFn: async ({
      orderId,
      target,
    }: {
      orderId: string;
      target: "preparing" | "ready" | "served";
    }) => updateOrderStatus(orderId, target),
    onSuccess: async (updated, vars) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
      ]);
      const msg =
        vars.target === "preparing"
          ? preparingMessage
          : vars.target === "ready"
            ? readyMessage
            : servedMessage;
      toastAction("save", `${msg} (${updated.code})`);
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const startPreparing = useCallback(
    (orderId: string) => statusMutation.mutate({ orderId, target: "preparing" }),
    [statusMutation],
  );
  const markReady = useCallback(
    (orderId: string) => statusMutation.mutate({ orderId, target: "ready" }),
    [statusMutation],
  );
  const markServed = useCallback(
    (orderId: string) => statusMutation.mutate({ orderId, target: "served" }),
    [statusMutation],
  );
  const reopenReady = useCallback(
    (orderId: string) => statusMutation.mutate({ orderId, target: "ready" }),
    [statusMutation],
  );

  const refreshBoard = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
  }, [queryClient]);

  const toggleSidebar = useCallback(() => setIsSidebarOpen((prev) => !prev), []);

  const activeCount = useCallback(
    (status: DisplayTicketStatus) => orders.filter((o) => o.status === status).length,
    [orders],
  );

  const overdueCount = useCallback(
    () => orders.filter((o) => o.status === "preparing" && o.isLate).length,
    [orders],
  );

  return {
    orders,
    isSidebarOpen,
    setIsSidebarOpen,
    toggleSidebar,
    startPreparing,
    markReady,
    markServed,
    reopenReady,
    addNewOrder: refreshBoard,
    resetDemoOrders: refreshBoard,
    activeCount,
    overdueCount,
    canMarkServed,
  };
}
