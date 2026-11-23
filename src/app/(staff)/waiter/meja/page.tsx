"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";
import { toast } from "sonner";
import {
  WaiterMobileShell,
  WAITER_CARD_BORDER,
  WAITER_BLUE_BORDER,
  WAITER_PRIMARY_BTN_STYLE,
} from "@/features/waiter/components/waiter-mobile-shell";
import {
  WaiterOpenTableSheet,
  WaiterBillQrisSheet,
} from "@/features/waiter/components/waiter-sheets";
import { INITIAL_WAITER_TABLES } from "@/features/waiter/mock-data";
import type { WaiterFloorFilter, WaiterTableCardData, WaiterTableStatus } from "@/features/waiter/types";
import { cn } from "@/lib/utils";

const FLOOR_FILTERS: Array<{ id: WaiterFloorFilter; label: string }> = [
  { id: "Semua", label: "Semua (14)" },
  { id: "Lantai 1", label: "Lantai 1" },
  { id: "Lantai 2", label: "Lantai 2" },
  { id: "Terrace", label: "Terrace" },
];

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

function WaiterMejaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSheet = searchParams.get("sheet");

  const [tables, setTables] = useState<WaiterTableCardData[]>(INITIAL_WAITER_TABLES);
  const [activeFilter, setActiveFilter] = useState<WaiterFloorFilter>("Semua");
  const [openTableCode, setOpenTableCode] = useState<string | null>(
    initialSheet === "open-table" ? "T-02" : null,
  );
  const [billTableCode, setBillTableCode] = useState<string | null>(
    initialSheet === "bill" ? "T-08" : null,
  );

  const visibleTables =
    activeFilter === "Semua" ? tables : tables.filter((t) => t.floor === activeFilter);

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
        setTables((prev) =>
          prev.map((item) =>
            item.id === tbl.id
              ? {
                  ...item,
                  status: "available",
                  statusLabel: "Kosong · Available",
                  actionLabel: "Open Table",
                  actionVariant: "secondary",
                }
              : item,
          ),
        );
        toast.success(`Meja ${tbl.code} ditandai bersih & siap digunakan.`);
        break;
      case "billed":
        setBillTableCode(tbl.code);
        break;
    }
  }

  return (
    <WaiterMobileShell
      headerTitle="Denah Meja"
      headerMeta="14 Meja · 6 Aktif"
      activeTab="meja"
      readyCount={3}
      callCount={2}
    >
      <div className="flex flex-col gap-3 p-4">
        {/* Floor Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {FLOOR_FILTERS.map((f) => {
            const isActive = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFilter(f.id)}
                style={isActive ? WAITER_BLUE_BORDER : WAITER_CARD_BORDER}
                className={cn(
                  "flex h-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full px-3 text-[12px] transition",
                  isActive ? "font-semibold text-[#2563EB]" : "font-medium text-[#64748B]",
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* 2-Column Table Grid */}
        <div className="grid grid-cols-2 gap-3">
          {visibleTables.map((tbl) => {
            const vis = getStatusVisuals(tbl.status);
            return (
              <div
                key={tbl.id}
                style={WAITER_CARD_BORDER}
                className="flex flex-col gap-2.5 rounded-[16px] p-[14px]"
              >
                {/* Head: Code + Status Dot */}
                <div className="flex items-center justify-between">
                  <span className="text-[16px] leading-none font-semibold text-[#09090B]">
                    {tbl.code}
                  </span>
                  <span
                    style={{ backgroundColor: vis.dot }}
                    className="size-[10px] rounded-full"
                  />
                </div>

                {/* Status Pill */}
                <div
                  style={{ backgroundColor: vis.pillBg, color: vis.pillText }}
                  className="flex h-[23px] items-center rounded-[8px] px-2 text-[12px] font-medium"
                >
                  <span className="truncate">{tbl.statusLabel}</span>
                </div>

                {/* Action Button (44px) */}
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

      {/* Sheet · Buka Meja (Open Table) */}
      <WaiterOpenTableSheet
        isOpen={Boolean(openTableCode)}
        tableCode={openTableCode ?? "T-02"}
        onClose={() => setOpenTableCode(null)}
        onConfirmOpen={({ tableCode, pax }) => {
          setTables((prev) =>
            prev.map((item) =>
              item.code === tableCode
                ? {
                    ...item,
                    status: "occupied",
                    statusLabel: "1 mnt · Occupied",
                    actionLabel: "+ Order",
                    actionVariant: "secondary",
                    guestCount: pax,
                  }
                : item,
            ),
          );
          setOpenTableCode(null);
          toast.success(`Meja ${tableCode} dibuka (${pax} tamu).`);
          router.push(`/waiter/order?meja=${tableCode}` as Route);
        }}
      />

      {/* Sheet · Lihat Bill Meja (QRIS) */}
      <WaiterBillQrisSheet
        isOpen={Boolean(billTableCode)}
        tableCode={billTableCode ?? "T-08"}
        onClose={() => setBillTableCode(null)}
        onSendToCashier={(code) => {
          setBillTableCode(null);
          toast.success(`Tagihan Meja ${code} diteruskan ke kasir.`);
        }}
      />
    </WaiterMobileShell>
  );
}

export default function WaiterMejaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#F8F8FA] text-xs text-[#71717A]">
          Memuat denah meja...
        </div>
      }
    >
      <WaiterMejaContent />
    </Suspense>
  );
}
