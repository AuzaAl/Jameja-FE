"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/features/auth/hooks";
import {
  closeTableSession,
  openTableSession,
  updateTableSessionStatus,
  type OrderDto,
} from "@/features/pos/api";
import { useOutletRealtime } from "@/features/pos/hooks/use-outlet-realtime";
import { useNowTicker } from "@/features/pos/hooks/use-operational-alerts";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "cn";
import { mapDiningTableToWaiterCard, useWaiterData } from "../api";
import {
  WaiterMobileShell,
  WAITER_CARD_BORDER,
  WAITER_BLUE_BORDER,
  WAITER_PRIMARY_BTN_STYLE,
} from "./waiter-mobile-shell";
import { WaiterOpenTableSheet, WaiterBillQrisSheet } from "./waiter-sheets";
import type { WaiterFloorFilter, WaiterTableCardData, WaiterTableStatus } from "../types";

function getStatusVisuals(status: WaiterTableStatus) {
  switch (status) {
    case "occupied":
      return { dot: "#F59E0B", pillBg: "#FEF3C7", pillText: "#92400E" };
    case "available":
      return { dot: "#94A3B8", pillBg: "#F1F5F9", pillText: "#1E293B" };
    case "calling":
      return { dot: "#F43F5E", pillBg: "#FFE4E6", pillText: "#9F1239" };
    case "ready":
      return { dot: "#10B981", pillBg: "#ECFDF5", pillText: "#065F46" };
    case "dirty":
      return { dot: "#A1887F", pillBg: "#EFEBE9", pillText: "#4E342E" };
    case "billed":
      return { dot: "#F97316", pillBg: "#FFEDD5", pillText: "#9A3412" };
  }
}

export function WaiterMejaView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { currentOutlet } = useSession();
  const initialSheet = searchParams.get("sheet");

  useOutletRealtime({
    outletId: currentOutlet?.id,
    listenTables: true,
    listenWaiter: true,
  });

  const { tablesQuery, ordersQuery, requestsQuery, readyCount, callCount } = useWaiterData();
  const nowMs = useNowTicker(30_000);

  const tables: WaiterTableCardData[] = useMemo(() => {
    const rawTables = tablesQuery.data ?? [];
    const activeOrders = ordersQuery.data ?? [];
    const pendingRequests = requestsQuery.data ?? [];

    const orderByTableId = new Map<number, OrderDto>();
    for (const order of activeOrders) {
      if (order.dining_table_id) orderByTableId.set(order.dining_table_id, order);
    }

    return rawTables.map((dto) =>
      mapDiningTableToWaiterCard(dto, {
        activeOrder: orderByTableId.get(dto.id) ?? null,
        pendingRequests,
        nowMs,
      }),
    );
  }, [tablesQuery.data, ordersQuery.data, requestsQuery.data, nowMs]);

  const [activeFilter, setActiveFilter] = useState<WaiterFloorFilter>("Semua");
  const [openTableCode, setOpenTableCode] = useState<string | null>(null);
  const [billTableCode, setBillTableCode] = useState<string | null>(
    initialSheet === "bill" ? (tables[0]?.code ?? null) : null,
  );

  const visibleTables =
    activeFilter === "Semua" ? tables : tables.filter((t) => t.floor === activeFilter);
  const activeCount = tables.filter((t) => t.status !== "available").length;

  const floorFilters: Array<{ id: WaiterFloorFilter; label: string }> = [
    { id: "Semua", label: `Semua (${tables.length})` },
    { id: "Lantai 1", label: "Indoor / Lt. 1" },
    { id: "Lantai 2", label: "VIP / Lt. 2" },
    { id: "Terrace", label: "Outdoor / Terrace" },
  ];

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.customerRequests.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.alerts.all }),
    ]);
  };

  const openTableMutation = useMutation({
    mutationFn: async ({ tableId, pax }: { tableId: string; pax: number }) =>
      openTableSession(tableId, `Waiter open table (${pax} tamu)`),
    onSuccess: async (res, vars) => {
      await invalidateAll();
      setOpenTableCode(null);
      toast.success(`Meja ${res.table.code} dibuka (${vars.pax} tamu).`);
      router.push(`/waiter/order?meja=${res.table.code}` as Route);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const cleanTableMutation = useMutation({
    mutationFn: async (tableId: string) => closeTableSession(tableId, "Waiter tandai meja bersih"),
    onSuccess: async () => {
      await invalidateAll();
      toast.success("Meja ditandai bersih & siap digunakan.");
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const billTableMutation = useMutation({
    mutationFn: async (tableId: string) => updateTableSessionStatus(tableId, "payment"),
    onSuccess: async (res) => {
      await invalidateAll();
      setBillTableCode(null);
      toast.success(`Tagihan Meja ${res.table.code} diteruskan ke kasir.`);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  function handleTableAction(tbl: WaiterTableCardData) {
    switch (tbl.status) {
      case "occupied":
        router.push(`/waiter/order?meja=${tbl.code}` as Route);
        break;
      case "available":
        setOpenTableCode(tbl.code);
        break;
      case "calling":
        router.push("/waiter/panggilan" as Route);
        break;
      case "ready":
        router.push("/waiter/siap-antar" as Route);
        break;
      case "dirty":
        cleanTableMutation.mutate(tbl.id);
        break;
      case "billed":
        setBillTableCode(tbl.code);
        break;
    }
  }

  return (
    <WaiterMobileShell
      headerTitle="Denah Meja"
      headerMeta={`${tables.length} Meja · ${activeCount} Aktif`}
      activeTab="meja"
      readyCount={readyCount}
      callCount={callCount}
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 p-4 md:p-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {floorFilters.map((f) => {
            const isActive = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFilter(f.id)}
                style={isActive ? WAITER_BLUE_BORDER : WAITER_CARD_BORDER}
                className={cn(
                  "flex h-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full px-3.5 text-[12px] transition",
                  isActive ? "font-semibold text-[#2563EB]" : "font-medium text-[#64748B]",
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {visibleTables.map((tbl) => {
            const vis = getStatusVisuals(tbl.status);
            return (
              <div
                key={tbl.id}
                style={WAITER_CARD_BORDER}
                className="flex flex-col gap-2.5 rounded-[16px] p-[14px]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[16px] leading-none font-semibold text-[#09090B]">
                    {tbl.code}
                  </span>
                  <span style={{ backgroundColor: vis.dot }} className="size-[10px] rounded-full" />
                </div>

                <div
                  style={{ backgroundColor: vis.pillBg, color: vis.pillText }}
                  className="flex h-[23px] items-center rounded-[8px] px-2 text-[12px] font-medium"
                >
                  <span className="truncate">{tbl.statusLabel}</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleTableAction(tbl)}
                  style={
                    tbl.actionVariant === "primary" ? WAITER_PRIMARY_BTN_STYLE : WAITER_CARD_BORDER
                  }
                  className={cn(
                    "flex h-[44px] w-full cursor-pointer items-center justify-center transition active:scale-[0.98]",
                    tbl.actionVariant === "primary"
                      ? "rounded-[10px] text-[13px] font-semibold text-white"
                      : "rounded-[12px] text-[14px] font-semibold text-[#18181B] hover:bg-[#FAFAFA]",
                  )}
                >
                  {tbl.actionLabel}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <WaiterOpenTableSheet
        isOpen={Boolean(openTableCode)}
        tableCode={openTableCode ?? tables[0]?.code ?? "T-01"}
        onClose={() => setOpenTableCode(null)}
        onConfirmOpen={({ tableCode, pax }) => {
          const target = tables.find((t) => t.code === tableCode);
          if (!target) return;
          openTableMutation.mutate({ tableId: target.id, pax });
        }}
      />

      <WaiterBillQrisSheet
        isOpen={Boolean(billTableCode)}
        tableCode={billTableCode ?? tables[0]?.code ?? "-"}
        order={
          (ordersQuery.data ?? []).find(
            (o) =>
              o.dining_table?.code === billTableCode ||
              String(o.dining_table_id) === tables.find((t) => t.code === billTableCode)?.id,
          ) ?? null
        }
        onClose={() => setBillTableCode(null)}
        onSendToCashier={(code) => {
          const target = tables.find((t) => t.code === code);
          if (!target) return;
          billTableMutation.mutate(target.id);
        }}
      />
    </WaiterMobileShell>
  );
}
