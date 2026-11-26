"use client";

import { useState, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { toast } from "sonner";
import { FloorWindowHeader } from "./floor-window-header";
import { useUiStore } from "@/stores/ui-store";
import { useSessionProfile } from "@/features/admin/components/use-session-profile";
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
  const profile = useSessionProfile();

  const roleFromQuery = searchParams.get("role");
  const isWaiterRole = profile.role === "waiter" || roleFromQuery === "waiter";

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

  // When an overlay modal is open on initial load, mirror the Figcraft backdrop
  const hasInitialOverlay = Boolean(queryOverlay);
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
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

  const selectedTableSubtotalRp = useMemo(() => {
    if (!selectedTable) return 0;
    return selectedTable.orders.reduce((sum, o) => sum + o.price * o.qty, 0);
  }, [selectedTable]);

  const selectedTableDiscountPct = useMemo(() => {
    if (!selectedTable) return 0;
    if (typeof selectedTable.discountPercent === "number") return selectedTable.discountPercent;
    return selectedTable.isMember ? 10 : 0;
  }, [selectedTable]);

  const isRightPanelOpen = isInboxOpen || Boolean(selectedTable);
  const rightPanelContentKey = isInboxOpen
    ? "inbox"
    : selectedTable
      ? `table-${selectedTable.id}`
      : "closed";

  function handleCloseOverlay() {
    setActiveTableModal(null);
    if (returnToPosOnClose) {
      router.push("/pos");
    }
  }

  function handleSelectTable(table: FloorTable) {
    setSelectedTableId((prev) => (prev === table.id && !isInboxOpen ? null : table.id));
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

  function handleSaveItemNote(tableId: string, orderItemId: string, note: string) {
    setTables((prev) =>
      prev.map((tbl) => {
        if (tbl.id !== tableId) return tbl;
        return {
          ...tbl,
          orders: tbl.orders.map((item) =>
            item.id === orderItemId ? { ...item, notes: note || undefined } : item,
          ),
        };
      }),
    );
    toast.success(note ? "Catatan dapur disimpan." : "Catatan item dihapus.");
  }

  function handleUpdateGuestInfo(
    tableId: string,
    payload: { guestName: string; isMember: boolean },
  ) {
    setTables((prev) =>
      prev.map((tbl) =>
        tbl.id === tableId
          ? {
              ...tbl,
              guestName: payload.guestName,
              isMember: payload.isMember,
              discountPercent: payload.isMember ? 10 : 0,
            }
          : tbl,
      ),
    );
    toast.success(`Data tamu diperbarui: ${payload.guestName}`);
  }

  function handleMarkTableClean(tableId: string) {
    setTables((prev) =>
      prev.map((tbl) =>
        tbl.id === tableId
          ? {
              ...tbl,
              status: "AVAILABLE",
              statusTag: undefined,
              guestName: undefined,
              isMember: false,
              discountPercent: 0,
              orders: [],
              subtotal: 0,
            }
          : tbl,
      ),
    );
    toast.success("Meja ditandai bersih & siap menerima tamu baru.");
  }

  function handleResolveCall(tableId: string) {
    setTables((prev) =>
      prev.map((tbl) => {
        if (tbl.id !== tableId) return tbl;
        const nextStatus = tbl.hasBillRequest
          ? "BILLED"
          : tbl.orders.length > 0
            ? "OCCUPIED"
            : "AVAILABLE";
        return {
          ...tbl,
          hasCall: false,
          status: nextStatus,
          statusTag:
            nextStatus === "BILLED" ? "Billed" : nextStatus === "OCCUPIED" ? "In use" : undefined,
        };
      }),
    );
    toast.success("Panggilan meja telah diselesaikan.");
  }

  function handleCancelReservation(tableId: string) {
    setTables((prev) =>
      prev.map((tbl) =>
        tbl.id === tableId
          ? {
              ...tbl,
              status: "AVAILABLE",
              statusTag: undefined,
              guestName: undefined,
              guestCount: undefined,
            }
          : tbl,
      ),
    );
    toast.info("Reservasi dibatalkan, meja kembali tersedia.");
  }

  function handleRequestBillFromWaiter(table: FloorTable) {
    setTables((prev) =>
      prev.map((t) =>
        t.id === table.id
          ? { ...t, status: "BILLED", statusTag: "Billed", hasBillRequest: true }
          : t,
      ),
    );
    setNotifications((prev) => [
      {
        id: `notif-bill-${Date.now()}`,
        tableNumber: table.number,
        zone: table.zone,
        type: "billing",
        title: "Minta Tagihan (Waiter)",
        description: `Waiter mengajukan permintaan bill untuk meja ${table.number}.`,
        timeAgo: "Baru saja",
        primaryActionLabel: "Proses Kasir ↵",
      },
      ...prev,
    ]);
    toast.success(`Permintaan bill meja ${table.number} dikirim ke Kasir & Inbox.`);
  }

  function handleAddTable(tableNumber: string, capacity: number, zone: FloorZone = activeFloor) {
    const floorList = tables.filter((t) => t.zone === zone);
    const idx = floorList.length;
    const col = idx % 6;
    const row = Math.floor(idx / 6) % 3;
    const newId = `t-${Date.now().toString().slice(-4)}`;
    const newTable: FloorTable = {
      id: newId,
      number: tableNumber,
      zone,
      section:
        zone === "1st Floor" ? "Main dining" : zone === "2nd Floor" ? "VIP Balcony" : "Sunset Deck",
      capacity,
      status: "AVAILABLE",
      x: 48 + col * 176,
      y: 96 + row * 160,
      subtotal: 0,
      orders: [],
    };
    setTables((prev) => [...prev, newTable]);
    toast.success(`Meja ${tableNumber} berhasil ditambahkan ke ${zone}.`);
  }

  function handlePrintBill(tableId: string) {
    const tbl = tables.find((t) => t.id === tableId);
    toast.info(`Perintah cetak bill ${tbl?.number ?? tableId} dikirim ke printer kasir...`);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-full w-full overflow-hidden bg-white font-sans antialiased select-none dark:bg-zinc-950">
        {/* Content Column (Sidebar lives in persistent PosShell) */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white dark:bg-zinc-950">
          {/* Header Title Bar (52px) */}
          <FloorWindowHeader
            isSidebarOpen={sidebarOpen}
            onToggleSidebar={toggleSidebar}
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
                  setIsInboxOpen(false);
                  if (exact.zone !== activeFloor) setActiveFloor(exact.zone);
                }
              }
            }}
            filteredTables={filteredTables}
            onSelectSearchedTable={(tbl) => {
              setSelectedTableId(tbl.id);
              setIsInboxOpen(false);
              if (tbl.zone !== activeFloor) setActiveFloor(tbl.zone);
              setSearchQuery(tbl.number);
            }}
            onOpenAddTableModal={() => setIsAddTableOpen(true)}
            onOpenInbox={handleToggleInbox}
            unreadInboxCount={notifications.length}
            isInboxOpen={isInboxOpen}
            canAddTable={!isWaiterRole}
          />

          {/* Status Legend Row */}
          <FloorLegend selectedTableNumber={selectedTable?.number} />

          {/* Floor Canvas & Smooth Sliding Right Drawer Container */}
          <div className="relative flex min-h-0 flex-1 overflow-hidden">
            <FloorPlanCanvas
              activeFloor={activeFloor}
              tables={tables}
              selectedTableId={selectedTableId}
              onSelectTable={handleSelectTable}
              onClearSelection={() => setSelectedTableId(null)}
              searchQuery={searchQuery}
              isWaiterMode={true}
            />

            {/* Smooth Push/Slide Reveal Sidebar Drawer (Zero quick-flick mount!) */}
            <AnimatePresence initial={false}>
              {isRightPanelOpen && (
                <motion.div
                  key="pos-right-drawer-shell"
                  initial={{ width: 0, opacity: 0.7 }}
                  animate={{ width: "auto", opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full shrink-0 overflow-hidden"
                >
                  <div className="h-full w-[380px] lg:w-[400px]">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={rightPanelContentKey}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full w-full"
                      >
                        {isInboxOpen ? (
                          <InboxSidePanel
                            notifications={notifications}
                            onClose={() => setIsInboxOpen(false)}
                            onDismiss={handleDismissNotification}
                            onSelectTableFromInbox={handleSelectTableFromInbox}
                          />
                        ) : selectedTable ? (
                          <TableDetailPanel
                            table={selectedTable}
                            isWaiterRole={isWaiterRole}
                            onClose={() => setSelectedTableId(null)}
                            onOpenAddItem={(tblId) =>
                              router.push(`/pos/order/${tblId}/tambah-item` as `/pos/order/baru`)
                            }
                            onOpenActivityModal={(tbl) => setActivityModalTable(tbl)}
                            onUpdateQty={handleUpdateQty}
                            onRemoveItem={handleRemoveItem}
                            onSaveItemNote={handleSaveItemNote}
                            onUpdateGuestInfo={handleUpdateGuestInfo}
                            onMarkTableClean={handleMarkTableClean}
                            onResolveCall={handleResolveCall}
                            onCancelReservation={handleCancelReservation}
                            onRequestBillFromWaiter={handleRequestBillFromWaiter}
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
                        ) : null}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Table Activity Timeline Modal Dialog */}
        <TableActivityModal
          table={activityModalTable}
          isOpen={Boolean(activityModalTable)}
          onClose={() => setActivityModalTable(null)}
        />

        {/* Quick Add Table Dialog (for Kasir / Admin) */}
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
          key={`open-table-${openTableTarget.code}`}
          isOpen={activeTableModal === "open-table"}
          tableCode={openTableTarget.code}
          tableCapacity={openTableTarget.capacity}
          zoneLabel={`${activeFloor} · ${selectedTable?.section ?? "Main dining"}`}
          onClose={handleCloseOverlay}
          onOpenTableOnly={({ tableCode, guestCount, customerName, waiterName }) => {
            const nowTime = new Date().toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            });
            setTables((prev) =>
              prev.map((t) =>
                t.number.toUpperCase() === tableCode.toUpperCase()
                  ? {
                      ...t,
                      status: "OCCUPIED",
                      statusTag: "In use",
                      guestName: customerName,
                      guestCount,
                      serverName: waiterName.split(" (")[0],
                      openedAt: nowTime,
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
          onOpenAndOrder={({ tableCode, guestCount, customerName, waiterName }) => {
            toast.success(
              `Meja ${tableCode} dibuka (${guestCount} tamu · ${customerName} · ${waiterName.split(" (")[0]}). Membuka Order Builder...`,
            );
            setActiveTableModal(null);
            router.push(`/pos/order/baru?meja=${tableCode.toLowerCase()}`);
          }}
        />

        {/* 4. Interactive Canvas Studio Modal (accessible via /pos/meja/studio) */}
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

        {/* Order Action Modals synchronized with selectedTable */}
        <PosHoldOrderModal
          key={`hold-${selectedTable?.id ?? "none"}`}
          isOpen={activeTableModal === "hold"}
          onClose={() => setActiveTableModal(null)}
          orderCode={selectedTable?.orderCode ?? "#JM-ACTIVE"}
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
          key={`split-${selectedTable?.id ?? "none"}-${selectedTableSubtotalRp}`}
          isOpen={activeTableModal === "split"}
          onClose={() => setActiveTableModal(null)}
          orderCode={selectedTable?.orderCode ?? "#JM-ACTIVE"}
          tableName={selectedTable ? `Table ${selectedTable.number}` : "Table T-04"}
          guestCount={selectedTable?.guestCount ?? 2}
          totalBillRp={selectedTableSubtotalRp || 554400}
          onConfirmSplit={({ payCode, holdCode, payAmountRp }) => {
            setActiveTableModal(null);
            toast.success(
              `Tagihan ${payCode} (Rp ${payAmountRp.toLocaleString("id-ID")}) dibayar; ${holdCode} disimpan.`,
            );
          }}
        />

        <PosDiscountPinModal
          key={`discount-${selectedTable?.id ?? "none"}-${selectedTableSubtotalRp}`}
          isOpen={activeTableModal === "discount"}
          onClose={() => setActiveTableModal(null)}
          orderCode={selectedTable?.orderCode ?? "#JM-ACTIVE"}
          subtotalRp={selectedTableSubtotalRp || 480000}
          onApplyDiscount={({ discountPercentEquivalent, reason }) => {
            if (selectedTable) {
              setTables((prev) =>
                prev.map((t) =>
                  t.id === selectedTable.id
                    ? { ...t, discountPercent: discountPercentEquivalent }
                    : t,
                ),
              );
            }
            setActiveTableModal(null);
            toast.success(
              `Diskon ${discountPercentEquivalent}% (${reason || "Promo"}) berhasil diterapkan.`,
            );
          }}
        />

        <PosPaymentModal
          key={`payment-${selectedTable?.id ?? "none"}-${selectedTableSubtotalRp}-${selectedTableDiscountPct}`}
          isOpen={activeTableModal === "payment"}
          onClose={() => setActiveTableModal(null)}
          orderCode={selectedTable?.orderCode ?? "#JM-8492"}
          tableLabel={
            selectedTable ? `Meja ${selectedTable.number} · Dine In` : "Meja T-04 · Dine In"
          }
          guestInfo={`${selectedTable?.guestName ?? "Walk-in Guest"} · ${selectedTable?.guestCount ?? 2} Tamu`}
          itemCount={selectedTable?.orders.length || 0}
          subtotalRp={selectedTableSubtotalRp}
          discountPercent={selectedTableDiscountPct}
          onOpenSplitBill={() => setActiveTableModal("split")}
          onConfirmPaid={({ method, totalPaidRp }) => {
            setActiveTableModal(null);
            if (selectedTable) {
              setTables((prev) =>
                prev.map((t) =>
                  t.id === selectedTable.id
                    ? {
                        ...t,
                        status: "DIRTY",
                        statusTag: "Dirty",
                        hasBillRequest: false,
                        hasCall: false,
                        guestName: undefined,
                        isMember: false,
                        discountPercent: 0,
                        orders: [],
                        subtotal: 0,
                      }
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
    </MotionConfig>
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
