"use client";

import { useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/features/auth/hooks";
import { closeTableSession, updateServiceRequestStatus } from "@/features/pos/api";
import { useOutletRealtime } from "@/features/pos/hooks/use-outlet-realtime";
import {
  formatElapsedLabel,
  useNowTicker,
  type OperationalAlertDto,
} from "@/features/pos/hooks/use-operational-alerts";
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
import type { WaiterGuestCall } from "../types";

const CALL_WAITING_BORDER: CSSProperties = {
  background:
    "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #F43F5E 0%, rgba(244,63,94,0.10) 100%) border-box",
  border: "1px solid transparent",
};

export interface WaiterPanggilanViewProps {
  empty?: boolean;
}

export function WaiterPanggilanView({ empty = false }: WaiterPanggilanViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { currentOutlet } = useSession();

  useOutletRealtime({
    outletId: currentOutlet?.id,
    listenWaiter: true,
    listenTables: true,
  });

  const { calls: liveCalls, alerts: liveAlerts, readyCount } = useWaiterData();
  const nowMs = useNowTicker(30_000);
  const [handlingIds, setHandlingIds] = useState<Record<string, boolean>>({});

  const calls: WaiterGuestCall[] = empty
    ? []
    : liveCalls.map((call) => ({
        ...call,
        status: handlingIds[call.id] ? "handling" : call.status,
        receivedLabel: call.requestedAt
          ? `Menunggu ${formatElapsedLabel(call.requestedAt, nowMs)}`
          : call.receivedLabel,
      }));
  const alerts: OperationalAlertDto[] = empty ? [] : liveAlerts;
  const totalItems = calls.length + alerts.length;

  const completeCallMutation = useMutation({
    mutationFn: async (call: WaiterGuestCall) => {
      await updateServiceRequestStatus(call.id, "completed", "Ditangani waiter");
      return call;
    },
    onSuccess: async (call) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.customerRequests.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.alerts.all }),
      ]);
      toastAction("save", `Panggilan ${call.tableCode} selesai ditangani`);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const cleanTableMutation = useMutation({
    mutationFn: async (alert: OperationalAlertDto) => {
      if (!alert.table_id) throw new Error("ID meja tidak tersedia.");
      await closeTableSession(alert.table_id, "Waiter tandai meja bersih dari peringatan");
      return alert;
    },
    onSuccess: async (alert) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.alerts.all }),
      ]);
      toast.success(`Meja ${alert.table_code ?? ""} ditandai bersih dan siap digunakan.`);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  function handleClaimCall(call: WaiterGuestCall) {
    setHandlingIds((prev) => ({ ...prev, [call.id]: true }));
    toastAction("info", `Anda sedang menangani panggilan ${call.tableCode}`);
  }

  function handleAlertAction(alert: OperationalAlertDto) {
    if (alert.rule === "table.paid_overdue" && alert.table_id) {
      cleanTableMutation.mutate(alert);
      return;
    }
    if (alert.rule === "order.ready_overdue") {
      router.push("/waiter/siap-antar" as Route);
      return;
    }
    if (alert.rule === "table.idle_no_order" && alert.table_code) {
      router.push(`/waiter/order?meja=${alert.table_code}` as Route);
      return;
    }
    router.push("/waiter/meja" as Route);
  }

  function getAlertActionLabel(alert: OperationalAlertDto): string {
    if (alert.rule === "table.paid_overdue") return "Tandai Bersih";
    if (alert.rule === "order.ready_overdue") return "Buka Siap Antar";
    if (alert.rule === "table.idle_no_order") return "Bantu Order";
    return "Lihat Meja";
  }

  return (
    <WaiterMobileShell
      headerTitle="Panggilan & Peringatan"
      headerMeta={totalItems > 0 ? `${totalItems} Aktif` : "0 Aktif"}
      activeTab="panggil"
      readyCount={readyCount}
      callCount={totalItems}
    >
      {totalItems === 0 ? (
        <WaiterEmptyState
          title="Tidak Ada Panggilan Tamu"
          description="Semua permintaan meja dan peringatan operasional sudah ditangani."
        />
      ) : (
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 p-4 md:p-6">
          {calls.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-[13px] font-semibold text-[#52525B]">
                Panggilan Tamu ({calls.length})
              </h2>
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
                {calls.map((call) => {
                  const isWaiting = call.status === "waiting";
                  return (
                    <article
                      key={call.id}
                      style={isWaiting ? CALL_WAITING_BORDER : WAITER_CARD_BORDER}
                      className="flex flex-col gap-2.5 rounded-[16px] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[16px] font-semibold text-[#09090B]">
                          {call.tableCode}
                        </span>
                        <span className="text-[12px] font-medium whitespace-nowrap text-[#71717A] tabular-nums">
                          {isWaiting ? "Menunggu" : "Sedang Ditangani"}
                        </span>
                      </div>

                      <p className="text-[14px] leading-snug font-semibold text-[#09090B]">
                        {call.title}
                      </p>
                      <p className="text-[12px] font-normal text-[#71717A] tabular-nums">
                        {call.receivedLabel}
                      </p>

                      {isWaiting ? (
                        <button
                          type="button"
                          onClick={() => handleClaimCall(call)}
                          style={WAITER_PRIMARY_BTN_STYLE}
                          className="flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-white transition hover:opacity-95 active:scale-[0.98]"
                        >
                          Saya Tangani
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={completeCallMutation.isPending}
                          onClick={() => completeCallMutation.mutate(call)}
                          style={WAITER_CARD_BORDER}
                          className="flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[12px] text-[14px] font-semibold text-[#18181B] transition hover:bg-[#FAFAFA] active:scale-[0.98] disabled:opacity-50"
                        >
                          Tandai Selesai
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {alerts.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-[13px] font-semibold text-[#52525B]">
                Peringatan Operasional ({alerts.length})
              </h2>
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
                {alerts.map((alert) => (
                  <article
                    key={alert.id}
                    style={WAITER_CARD_BORDER}
                    className="flex flex-col gap-2.5 rounded-[16px] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[16px] font-semibold text-[#09090B]">
                        {alert.table_code ?? "-"}
                      </span>
                      <span className="text-[12px] font-medium whitespace-nowrap text-[#71717A] tabular-nums">
                        {formatElapsedLabel(alert.occurred_at, nowMs)}
                      </span>
                    </div>

                    <p className="text-[14px] leading-snug font-semibold text-[#09090B]">
                      {alert.title}
                    </p>
                    <p className="text-[12px] font-normal text-[#71717A]">{alert.message}</p>

                    <button
                      type="button"
                      disabled={cleanTableMutation.isPending}
                      onClick={() => handleAlertAction(alert)}
                      style={
                        alert.severity === "critical" || alert.rule === "table.paid_overdue"
                          ? WAITER_PRIMARY_BTN_STYLE
                          : WAITER_CARD_BORDER
                      }
                      className={
                        alert.severity === "critical" || alert.rule === "table.paid_overdue"
                          ? "flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-white transition hover:opacity-95 active:scale-[0.98] disabled:opacity-50"
                          : "flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[12px] text-[14px] font-semibold text-[#18181B] transition hover:bg-[#FAFAFA] active:scale-[0.98] disabled:opacity-50"
                      }
                    >
                      {getAlertActionLabel(alert)}
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </WaiterMobileShell>
  );
}
