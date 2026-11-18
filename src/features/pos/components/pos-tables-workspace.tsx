"use client";

import { useState, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { FloorWindowHeader } from "./floor-window-header";
import { PosSidebarNavigation } from "./pos-sidebar-navigation";
import { FloorToolbar } from "./floor-toolbar";
import { FloorLegend } from "./floor-legend";
import { FloorPlanCanvas } from "./floor-plan-canvas";
import { TableDetailPanel } from "./table-detail-panel";
import { InboxSidePanel } from "./inbox-side-panel";
import { TableActivityModal } from "./table-activity-modal";
import { AddTableDialog } from "./add-table-dialog";
import { PosHoldOrderModal } from "./modals/pos-hold-order-modal";
import { PosSplitBillModal } from "./modals/pos-split-bill-modal";
import { PosDiscountPinModal } from "./modals/pos-discount-pin-modal";
import { PosPaymentModal } from "./modals/pos-payment-modal";
import { PosTransferMergeModal } from "./modals/pos-transfer-merge-modal";
import { PosOpenTableModal } from "./modals/pos-open-table-modal";
import { PosTableStudioModal } from "./modals/pos-table-studio-modal";
import { INITIAL_TABLES, INITIAL_NOTIFICATIONS } from "../mock-data";
import type { FloorTable, FloorZone, InboxNotification } from "../types";

export type PosTableOverlay = "pindah" | "gabung" | "open-table" | "studio" | null;
type ActiveTableModal = "hold" | "split" | "discount" | "payment" | PosTableOverlay;

interface PosTablesWorkspaceProps {
  initialOverlay?: PosTableOverlay;
  returnToPosOnClose?: boolean;
}

function PosTablesWorkspaceInner({
  initialOverlay = null,
  returnToPosOnClose = false,
}: PosTablesWorkspaceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const queryOverlay = ((): ActiveTableModal => {
    const m = searchParams.get("modal");
    if (m === "pindah" || m === "gabung" || m === "open-table" || m === "studio") {
      return m;
    }
    return initialOverlay;
  })();

  // Data State
  const [tables, setTables] = useState<FloorTable[]>(INITIAL_TABLES);
  const [notifications, setNotifications] = useState<InboxNotification[]>(INITIAL_NOTIFICATIONS);

  // Active Floor Tab: '1st Floor' | '2nd Floor' | 'Rooftop'
  const [activeFloor, setActiveFloor] = useState<FloorZone>("1st Floor");

  // When an overlay modal is open on initial load, mirror the Figcraft backdrop (collapsed sidebar + Table T-4 detail panel visible behind blur)
  const hasInitialOverlay = Boolean(queryOverlay);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(!hasInitialOverlay);
  const [isInboxOpen, setIsInboxOpen] = useState<boolean>(false);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(
    hasInitialOverlay ? "t-04" : null,
  );
  const [openTableTarget, setOpenTableTarget] = useState<{ code: string; capacity: number }>({
    code: "T-10",
    capacity: 4,
  });
  const [activityModalTable, setActivityModalTable] = useState<FloorTable | null>(null);
  const [isAddTableOpen, setIsAddTableOpen] = useState<boolean>(false);
  const [activeTableModal, setActiveTableModal] = useState<ActiveTableModal>(queryOverlay);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const selectedTable = useMemo(() => {
    return tables.find((t) => t.id === selectedTableId) || null;
  }, [tables, selectedTableId]);

  const floorTables = useMemo(() => {
    return tables.filter((t) => t.zone === activeFloor);
  }, [tables, activeFloor]);

  // Occupied tables = OCCUPIED (In use) + BILLED + CALLING -> 5 of 14 on 1st Floor
  const occupiedCount = useMemo(() => {
    return floorTables.filter(
      (t) => t.status === "OCCUPIED" || t.status === "BILLED" || t.status === "CALLING",
    ).length;
  }, [floorTables]);

  const filteredTables = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return tables.filter(
      (t) =>
        t.number.toLowerCase().includes(q) ||
        t.section.toLowerCase().includes(q) ||
        t.zone.toLowerCase().includes(q),
    );
  }, [searchQuery, tables]);

  function handleCloseOverlay() {
    setActiveTableModal(null);
    if (returnToPosOnClose) {
      router.push("/pos");
    }
  }

  function handleSelectTable(table: FloorTable) {
    setSelectedTableId((prev) => (prev === table.id ? null : table.id));
    setIsInboxOpen(false);

    if (table.zone !== activeFloor) {
      setActiveFloor(table.zone);
    }
  }

  function handleToggleInbox() {
    setIsInboxOpen((prev) => {
      const next = !prev;
      if (next) setSelectedTableId(null);
      return next;
    });
  }

  function handleDismissNotification(id: string) {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    toast.success("Notifikasi berhasil ditangani.");
  }

  function handleSelectTableFromInbox(tableNumber: string) {
    const normalized = tableNumber.replace(/^T-0(\d)$/i, "T-$1").toUpperCase();
    const target = tables.find(
      (t) =>
        t.number.toUpperCase() === tableNumber.toUpperCase() ||
        t.number.toUpperCase() === normalized,
    );
    if (target) {
      setActiveFloor(target.zone);
      setSelectedTableId(target.id);
      setIsInboxOpen(false);
      toast.info(`Membuka panel meja ${target.number}.`);
    }
  }

  function handleUpdateQty(tableId: string, orderItemId: string, delta: number) {
    setTables((prev) =>
      prev.map((tbl) => {
        if (tbl.id !== tableId) return tbl;
        const updatedOrders = tbl.orders
          .map((item) => {
            if (item.id !== orderItemId) return item;
            const newQty = item.qty + delta;
            return newQty > 0 ? { ...item, qty: newQty } : null;
          })
          .filter(Boolean) as typeof tbl.orders;

        const newSubtotal = updatedOrders.reduce((acc, o) => acc + o.price * o.qty, 0);
        return {
          ...tbl,
          orders: updatedOrders,
          subtotal: newSubtotal,
        };
      }),
    );
  }

  function handleRemoveItem(tableId: string, orderItemId: string) {
    setTables((prev) =>
      prev.map((tbl) => {
        if (tbl.id !== tableId) return tbl;
        const updatedOrders = tbl.orders.filter((item) => item.id !== orderItemId);
        const newSubtotal = updatedOrders.reduce((acc, o) => acc + o.price * o.qty, 0);
        return {
          ...tbl,
          orders: updatedOrders,
          subtotal: newSubtotal,
        };
      }),
    );
    toast.success("Item pesanan dihapus dari meja.");
  }

  function handleAddTable(tableNumber: string, capacity: number, zone: FloorZone = activeFloor) {
    const newId = `t-${Date.now().toString().slice(-4)}`;
    const newTable: FloorTable = {
      id: newId,
      number: tableNumber,
      zone,
      section: "Main dining",
      capacity,
      status: "AVAILABLE",
      x: 10,
      y: 10,
      subtotal: 0,
      orders: [],
    };
    setTables((prev) => [...prev, newTable]);
    toast.success(`Meja ${tableNumber} berhasil ditambahkan ke ${zone}.`);
  }

  function handlePrintBill(tableId: string) {
    toast.info(`Perintah cetak bill untuk meja (${tableId}) dikirim ke printer kasir...`);
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white font-sans antialiased select-none dark:bg-zinc-950">
      {/* Left Column: Updated 5-Item POS Sidebar Navigation (240px) */}
      <PosSidebarNavigation
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeItem="tables"
        subtitle="Denah Meja"
      />

      {/* Right Column: Content Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white dark:bg-zinc-950">
        {/* Header Title Bar (52px) */}
        <FloorWindowHeader
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          activeFloor={activeFloor}
          occupiedCount={occupiedCount}
          totalCount={floorTables.length}
          selectedTableNumber={selectedTable?.number}
        />

        {/* Floor Toolbar */}
        <FloorToolbar
          activeFloor={activeFloor}
          onFloorChange={setActiveFloor}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (q.trim()) {
              const exact = tables.find((t) => t.number.toLowerCase() === q.trim().toLowerCase());
              if (exact) {
                setSelectedTableId(exact.id);
                if (exact.zone !== activeFloor) setActiveFloor(exact.zone);
              }
            }
          }}
          filteredTables={filteredTables}
          onSelectSearchedTable={(tbl) => {
            setSelectedTableId(tbl.id);
            if (tbl.zone !== activeFloor) setActiveFloor(tbl.zone);
            setSearchQuery(tbl.number);
          }}
          onOpenAddTableModal={() => setActiveTableModal("studio")}
          onOpenInbox={handleToggleInbox}
          unreadInboxCount={notifications.length}
        />

        {/* Status Legend Row */}
        <FloorLegend selectedTableNumber={selectedTable?.number} />

        {/* Floor Canvas & Right Drawer Container */}
        <div className="relative flex flex-1 overflow-hidden">
          <FloorPlanCanvas
            activeFloor={activeFloor}
            tables={tables}
            selectedTableId={selectedTableId}
            onSelectTable={handleSelectTable}
            searchQuery={searchQuery}
          />

          {/* Right Drawer 1: Table Order Detail Panel */}
          {selectedTable && !isInboxOpen && (
            <TableDetailPanel
              table={selectedTable}
              onClose={() => setSelectedTableId(null)}
              onOpenAddItem={(tblId) => router.push(`/pos/order/baru?meja=${tblId}`)}
              onOpenActivityModal={(tbl) => setActivityModalTable(tbl)}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveItem}
              onPrintBill={handlePrintBill}
              onOpenHoldModal={() => setActiveTableModal("hold")}
              onOpenSplitModal={() => setActiveTableModal("split")}
              onOpenDiscountModal={() => setActiveTableModal("discount")}
              onOpenPaymentModal={() => setActiveTableModal("payment")}
              onOpenTransferModal={() => setActiveTableModal("pindah")}
              onOpenMergeModal={() => setActiveTableModal("gabung")}
              onOpenStartSessionModal={() => {
                setOpenTableTarget({
                  code: selectedTable.number,
                  capacity: selectedTable.capacity,
                });
                setActiveTableModal("open-table");
              }}
            />
          )}

          {/* Right Drawer 2: Inbox Panel */}
          <InboxSidePanel
            notifications={notifications}
            isOpen={isInboxOpen}
            onClose={() => setIsInboxOpen(false)}
            onDismiss={handleDismissNotification}
            onSelectTableFromInbox={handleSelectTableFromInbox}
          />
        </div>
      </div>

      {/* Table Activity Timeline Modal Dialog */}
      <TableActivityModal
        table={activityModalTable}
        isOpen={Boolean(activityModalTable)}
        onClose={() => setActivityModalTable(null)}
      />

      {/* Quick Add Table Dialog */}
      <AddTableDialog
        isOpen={isAddTableOpen}
        onClose={() => setIsAddTableOpen(false)}
        activeFloor={activeFloor}
        onAdd={(num, cap, zone) => handleAddTable(num, cap, zone)}
      />

      {/* 1 & 3. Pindah & Gabung Meja Modal */}
      <PosTransferMergeModal
        key={activeTableModal === "gabung" ? "gabung" : "pindah"}
        isOpen={activeTableModal === "pindah" || activeTableModal === "gabung"}
        initialMode={activeTableModal === "gabung" ? "gabung" : "pindah"}
        sourceTableCode={selectedTable?.number ?? "T-04"}
        onClose={handleCloseOverlay}
        onConfirmTransfer={({ fromCode, toCode }) => {
          toast.success(`Sesi & tagihan ${fromCode} berhasil dipindahkan ke ${toCode}.`);
          handleCloseOverlay();
        }}
        onConfirmMerge={({ masterCode, partnerCode, combinedTotalRp }) => {
          toast.success(
            `Meja ${partnerCode} digabung ke Master ${masterCode} (Total Rp ${combinedTotalRp.toLocaleString("id-ID")}).`,
          );
          handleCloseOverlay();
        }}
      />

      {/* 2. Buka Sesi Meja Baru Modal */}
      <PosOpenTableModal
        isOpen={activeTableModal === "open-table"}
        tableCode={openTableTarget.code}
        tableCapacity={openTableTarget.capacity}
        onClose={handleCloseOverlay}
        onOpenTableOnly={({ tableCode, guestCount, customerName }) => {
          setTables((prev) =>
            prev.map((t) =>
              t.number.toUpperCase() === tableCode.toUpperCase()
                ? {
                    ...t,
                    status: "OCCUPIED",
                    statusTag: "In use",
                    guestCount,
                    openedAt: "Baru saja",
                    durationMinutes: 1,
                  }
                : t,
            ),
          );
          toast.success(
            `Sesi meja ${tableCode} dibuka untuk ${customerName} (${guestCount} tamu).`,
          );
          handleCloseOverlay();
        }}
        onOpenAndOrder={({ tableCode, guestCount }) => {
          toast.success(`Meja ${tableCode} dibuka (${guestCount} tamu). Membuka Order Builder...`);
          setActiveTableModal(null);
          router.push(`/pos/order/baru?meja=${tableCode.toLowerCase()}`);
        }}
      />

      {/* 4. Interactive Canvas Studio Modal */}
      <PosTableStudioModal
        isOpen={activeTableModal === "studio"}
        tables={tables}
        onClose={handleCloseOverlay}
        onAddTable={(num, cap) => handleAddTable(num, cap, activeFloor)}
        onOpenSplitBill={() => setActiveTableModal("split")}
        onSaveStudioChanges={({ selectedIds }) => {
          toast.success(
            `Perubahan denah (${selectedIds.length} meja dipilih) berhasil diterapkan ke terminal kasir.`,
          );
          handleCloseOverlay();
        }}
      />

      {/* Order Action Modals triggered from TableDetailPanel */}
      <PosHoldOrderModal
        isOpen={activeTableModal === "hold"}
        onClose={() => setActiveTableModal(null)}
        orderCode="#A-118"
        tableName={selectedTable ? `Table ${selectedTable.number}` : "Table T-04"}
        guestCount={selectedTable?.guestCount ?? 2}
        onConfirmHold={({ label, mode }) => {
          setActiveTableModal(null);
          toast.success(
            mode === "send-kds"
              ? `Order "${label}" dikirim ke KDS & disimpan sebagai Open Bill.`
              : `Order "${label}" disimpan sebagai Draft Kasir.`,
          );
        }}
      />

      <PosSplitBillModal
        isOpen={activeTableModal === "split"}
        onClose={() => setActiveTableModal(null)}
        orderCode="#A-118"
        tableName={selectedTable ? `Table ${selectedTable.number}` : "Table T-04"}
        guestCount={selectedTable?.guestCount ?? 2}
        onConfirmSplit={({ payCode, holdCode, payAmountRp }) => {
          setActiveTableModal(null);
          toast.success(
            `Tagihan ${payCode} (Rp ${payAmountRp.toLocaleString("id-ID")}) dibayar; ${holdCode} disimpan.`,
          );
        }}
      />

      <PosDiscountPinModal
        isOpen={activeTableModal === "discount"}
        onClose={() => setActiveTableModal(null)}
        orderCode="#A-118"
        onApplyDiscount={({ discountPercentEquivalent, reason }) => {
          setActiveTableModal(null);
          toast.success(
            `Diskon ${discountPercentEquivalent}% (${reason || "Promo"}) berhasil diterapkan.`,
          );
        }}
      />

      <PosPaymentModal
        isOpen={activeTableModal === "payment"}
        onClose={() => setActiveTableModal(null)}
        orderCode="#JM-8492"
        tableLabel={
          selectedTable ? `Meja ${selectedTable.number} · Dine In` : "Meja T-04 · Dine In"
        }
        guestInfo={`Budi Santoso · ${selectedTable?.guestCount ?? 4} Tamu`}
        itemCount={selectedTable?.orders.length || 7}
        onOpenSplitBill={() => setActiveTableModal("split")}
        onConfirmPaid={({ method, totalPaidRp }) => {
          setActiveTableModal(null);
          if (selectedTable) {
            setTables((prev) =>
              prev.map((t) =>
                t.id === selectedTable.id
                  ? { ...t, status: "DIRTY", statusTag: "Dirty", orders: [], subtotal: 0 }
                  : t,
              ),
            );
            setSelectedTableId(null);
          }
          toast.success(
            `Pembayaran Rp ${totalPaidRp.toLocaleString("id-ID")} (${method.toUpperCase()}) lunas!`,
          );
        }}
      />
    </div>
  );
}

export function PosTablesWorkspace(props: PosTablesWorkspaceProps) {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-white text-xs text-[#71717A]">
          Memuat denah meja...
        </div>
      }
    >
      <PosTablesWorkspaceInner {...props} />
    </Suspense>
  );
}
