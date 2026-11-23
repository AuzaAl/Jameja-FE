"use client";

import { useState, type CSSProperties } from "react";
import { toast } from "sonner";
import {
  WaiterMobileShell,
  WAITER_CARD_BORDER,
  WAITER_PRIMARY_BTN_STYLE,
} from "@/features/waiter/components/waiter-mobile-shell";
import { WaiterEmptyState } from "@/features/waiter/components/waiter-empty-state";
import { INITIAL_WAITER_GUEST_CALLS } from "@/features/waiter/mock-data";
import type { WaiterGuestCall } from "@/features/waiter/types";

const CALL_WAITING_BORDER: CSSProperties = {
  background:
    "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #F43F5E 0%, rgba(244,63,94,0.10) 100%) border-box",
  border: "1px solid transparent",
};

export default function WaiterPanggilanPage() {
  const [calls, setCalls] = useState<WaiterGuestCall[]>(INITIAL_WAITER_GUEST_CALLS);

  function handleClaimCall(call: WaiterGuestCall) {
    setCalls((prev) =>
      prev.map((item) => (item.id === call.id ? { ...item, status: "handling" } : item)),
    );
    toast.info(`Anda sedang menangani panggilan ${call.tableCode}.`);
  }

  function handleCompleteCall(call: WaiterGuestCall) {
    setCalls((prev) => prev.filter((item) => item.id !== call.id));
    toast.success(`Panggilan ${call.tableCode} (${call.title}) selesai ditangani.`);
  }

  return (
    <WaiterMobileShell
      headerTitle="Panggilan Tamu"
      headerMeta={calls.length > 0 ? `${calls.length} Aktif · Statis (No Pulse)` : "0 Aktif"}
      activeTab="panggil"
      readyCount={3}
      callCount={calls.length}
    >
      {calls.length === 0 ? (
        <WaiterEmptyState
          title="Tidak Ada Panggilan Tamu"
          description="Semua permintaan meja sudah ditangani."
        />
      ) : (
        <div className="flex flex-col gap-3 p-4">
          {calls.map((call) => {
            const isWaiting = call.status === "waiting";
            return (
              <article
                key={call.id}
                style={isWaiting ? CALL_WAITING_BORDER : WAITER_CARD_BORDER}
                className="flex flex-col gap-2.5 rounded-[16px] p-4"
              >
                {/* Head Row */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[16px] font-semibold text-[#09090B]">
                    {call.tableCode}
                  </span>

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

                {/* Request Title & Timestamp */}
                <p className="text-[14px] leading-snug font-semibold text-[#09090B]">
                  {call.title}
                </p>
                <p className="text-[12px] font-normal text-[#71717A]">{call.receivedLabel}</p>

                {/* Action Button (44px) */}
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
                    onClick={() => handleCompleteCall(call)}
                    style={WAITER_CARD_BORDER}
                    className="flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[12px] text-[14px] font-semibold text-[#18181B] transition hover:bg-[#FAFAFA] active:scale-[0.98]"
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
