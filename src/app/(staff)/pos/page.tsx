"use client";

import { useState, useMemo, useEffect } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PosHeader } from "@/features/pos/components/pos-header";
import { PosMetrics } from "@/features/pos/components/pos-metrics";
import { TableCard } from "@/features/pos/components/table-card";
import { TableDetailDialog } from "@/features/pos/components/table-detail-dialog";
import { OpenTableDialog } from "@/features/pos/components/open-table-dialog";
import { INITIAL_TABLES } from "@/features/pos/mock-data";
import type { FloorTable, ZoneFilter } from "@/features/pos/types";
import { getSessionRole, setSessionMarker } from "@/lib/auth-cookie";
import type { Role } from "@/lib/constants";

export default function PosFloorPage() {
  const [role, setRole] = useState<Role>("kasir");
  const [tables, setTables] = useState<FloorTable[]>(INITIAL_TABLES);
  const [selectedZone, setSelectedZone] = useState<ZoneFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Dialog states
  const [selectedTable, setSelectedTable] = useState<FloorTable | null>(null);
  const [openTableTarget, setOpenTableTarget] = useState<FloorTable | null>(null);

  // Sync role with session cookie on mount
  useEffect(() => {
    const sessionRole = getSessionRole();
    if (sessionRole === "waiter" || sessionRole === "kasir") {
      setRole(sessionRole);
    }
  }, []);

  function handleRoleSwitch(newRole: Role) {
    setRole(newRole);
    setSessionMarker(newRole);
  }

  // Filtered tables by zone & search
  const filteredTables = useMemo(() => {
    return tables.filter((t) => {
      const matchZone = selectedZone === "all" || t.zone === selectedZone;
      const matchSearch =
        searchQuery === "" ||
        t.number.includes(searchQuery) ||
        t.zone.toLowerCase().includes(searchQuery.toLowerCase());
      return matchZone && matchSearch;
    });
  }, [tables, selectedZone, searchQuery]);

  // Operational notification counts
  const activeCallsCount = tables.filter((t) => t.hasCall).length;
  const billRequestsCount = tables.filter((t) => t.hasBillRequest).length;
  const readyOrdersCount = tables.filter((t) =>
    t.orders.some((o) => o.status === "READY"),
  ).length;

  // Actions
  function handleOpenTableConfirm(tableId: string, guestCount: number) {
    setTables((prev) =>
      prev.map((t) => {
        if (t.id === tableId) {
          return {
            ...t,
            status: "OCCUPIED",
            guestCount,
            openedAt: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
            durationMinutes: 1,
            subtotal: 0,
            orders: [],
          };
        }
        return t;
      }),
    );
    setOpenTableTarget(null);
  }

  function handlePayTable(tableId: string) {
    setTables((prev) =>
      prev.map((t) => {
        if (t.id === tableId) {
          return {
            ...t,
            status: "AVAILABLE",
            guestCount: undefined,
            openedAt: undefined,
            durationMinutes: undefined,
            subtotal: 0,
            orders: [],
            hasBillRequest: false,
            hasCall: false,
          };
        }
        return t;
      }),
    );
    setSelectedTable(null);
  }

  function handleMarkServed(tableId: string) {
    setTables((prev) =>
      prev.map((t) => {
        if (t.id === tableId) {
          return {
            ...t,
            status: "OCCUPIED",
            orders: t.orders.map((o) => ({ ...o, status: "SERVED" })),
          };
        }
        return t;
      }),
    );
    setSelectedTable((prev) =>
      prev && prev.id === tableId
        ? {
            ...prev,
            status: "OCCUPIED",
            orders: prev.orders.map((o) => ({ ...o, status: "SERVED" })),
          }
        : null,
    );
  }

  function handleDismissCall(tableId: string) {
    setTables((prev) =>
      prev.map((t) => (t.id === tableId ? { ...t, hasCall: false } : t)),
    );
    setSelectedTable((prev) => (prev && prev.id === tableId ? { ...prev, hasCall: false } : null));
  }

  function handleAddItem(tableId: string) {
    const demoItem = {
      id: `new-${Date.now()}`,
      name: "Kopi Susu JaMeja (Tambahan)",
      qty: 1,
      price: 22000,
      status: "PREPARING" as const,
    };

    setTables((prev) =>
      prev.map((t) => {
        if (t.id === tableId) {
          return {
            ...t,
            status: "PREPARING",
            subtotal: t.subtotal + demoItem.price,
            orders: [...t.orders, demoItem],
          };
        }
        return t;
      }),
    );

    setSelectedTable((prev) =>
      prev && prev.id === tableId
        ? {
            ...prev,
            status: "PREPARING",
            subtotal: prev.subtotal + demoItem.price,
            orders: [...prev.orders, demoItem],
          }
        : null,
    );
  }

  function handleResetData() {
    setTables(INITIAL_TABLES);
  }

  const isKasir = role === "kasir";

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {/* 1. Header */}
      <PosHeader
        currentRole={role}
        onRoleSwitch={handleRoleSwitch}
        activeCallsCount={activeCallsCount}
        billRequestsCount={billRequestsCount}
        readyOrdersCount={readyOrdersCount}
        onResetData={handleResetData}
      />

      {/* Main Content Area */}
      <main className="flex-1 space-y-5 p-4 sm:p-6">
        {/* 2. Top Metrics */}
        <PosMetrics tables={tables} />

        {/* 3. Controls: Zone Tabs & Search Bar */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          {/* Zone Selector Pills */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border/80 bg-muted/40 p-1">
            <button
              type="button"
              onClick={() => setSelectedZone("all")}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                selectedZone === "all"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Semua Meja ({tables.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedZone("indoor")}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                selectedZone === "indoor"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Indoor ({tables.filter((t) => t.zone === "indoor").length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedZone("outdoor")}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                selectedZone === "outdoor"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Outdoor ({tables.filter((t) => t.zone === "outdoor").length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedZone("vip")}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                selectedZone === "vip"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              VIP Lounge ({tables.filter((t) => t.zone === "vip").length})
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Cari nomor meja..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 pl-9 text-xs"
            />
          </div>
        </div>

        {/* 4. Table Grid */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filteredTables.map((table) => (
            <TableCard
              key={table.id}
              table={table}
              isKasir={isKasir}
              onSelect={(t) => setSelectedTable(t)}
              onOpenTable={(t) => setOpenTableTarget(t)}
            />
          ))}
        </div>
      </main>

      {/* 5. Modals */}
      <TableDetailDialog
        table={selectedTable}
        isOpen={Boolean(selectedTable)}
        isKasir={isKasir}
        onClose={() => setSelectedTable(null)}
        onPay={handlePayTable}
        onMarkServed={handleMarkServed}
        onDismissCall={handleDismissCall}
        onAddItem={handleAddItem}
      />

      <OpenTableDialog
        table={openTableTarget}
        isOpen={Boolean(openTableTarget)}
        onClose={() => setOpenTableTarget(null)}
        onConfirm={handleOpenTableConfirm}
      />
    </div>
  );
}
