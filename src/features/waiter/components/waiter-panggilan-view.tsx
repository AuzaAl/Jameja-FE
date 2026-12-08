"use client";

import { useState, type CSSProperties } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/features/auth/hooks";
import { updateServiceRequestStatus } from "@/features/pos/api";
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
  const queryClient = useQueryClient();
  const { currentOutlet } = useSession();

  useOutletRealtime({
    outletId: currentOutlet?.id,
    listenWaiter: true,
    listenTables: true,
  });

  const { calls: liveCalls, readyCount } = useWaiterData();
  const [handlingIds, setHandlingIds] = useState<Record<string, boolean>>({});

  const calls: WaiterGuestCall[] = empty
    ? []
    : liveCalls.map((call) => (handlingIds[call.id] ? { ...call, status: "handling" } : call));

  const completeCallMutation = useMutation({
    mutationFn: async (call: WaiterGuestCall) => {
      await updateServiceRequestStatus(call.id, "completed", "Ditangani waiter");
      return call;
    },
    onSuccess: async (call) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.customerRequests.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
      ]);
      toastAction("save", `Panggilan ${call.tableCode} selesai ditangani`);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  function handleClaimCall(call: WaiterGuestCall) {
    setHandlingIds((prev) => ({ ...prev, [call.id]: true }));
    toastAction("info", `Anda sedang menangani panggilan ${call.tableCode}`);
  }

  return (
    <WaiterMobileShell
      headerTitle="Panggilan Tamu"
      headerMeta={calls.length > 0 ? `${calls.length} Aktif` : "0 Aktif"}
      activeTab="panggil"
      readyCount={readyCount}
      callCount={calls.length}
    >
      {calls.length === 0 ? (
        <WaiterEmptyState
          title="Tidak Ada Panggilan Tamu"
          description="Semua permintaan meja sudah ditangani."
        />
      ) : (
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-3.5 p-4 md:grid-cols-2 md:p-6 xl:grid-cols-3">
          {calls.map((call) => {
            const isWaiting = call.status === "waiting";
            return (
              <article
                key={call.id}
                style={isWaiting ? CALL_WAITING_BORDER : WAITER_CARD_BORDER}
                className="flex flex-col gap-2.5 rounded-[16px] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[16px] font-semibold text-[#09090B]">{call.tableCode}</span>

                  {isWaiting ? (
                    <span className="inline-flex h-[23px] items-center rounded-full bg-[#FFE4E6] px-2.5 text-[12px] font-semibold text-[#9F1239]">
                      Menunggu
                    </span>
                  ) : (
                    <span className="inline-flex h-[23px] items-center rounded-full bg-[#EFF6FF] px-2.5 text-[12px] font-semibold text-[#2563EB]">
                      Sedang Ditangani
                    </span>
                  )}
                </div>

                <p className="text-[14px] leading-snug font-semibold text-[#09090B]">
                  {call.title}
                </p>
                <p className="text-[12px] font-normal text-[#71717A]">{call.receivedLabel}</p>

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
      )}
    </WaiterMobileShell>
  );
}
