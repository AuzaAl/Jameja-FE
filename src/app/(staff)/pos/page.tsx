"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { FloorWindowHeader } from "@/features/pos/components/floor-window-header";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";
import { FloorToolbar } from "@/features/pos/components/floor-toolbar";
import { FloorLegend } from "@/features/pos/components/floor-legend";
import { FloorPlanCanvas } from "@/features/pos/components/floor-plan-canvas";
import { TableDetailPanel } from "@/features/pos/components/table-detail-panel";
import { InboxSidePanel } from "@/features/pos/components/inbox-side-panel";
import { TableActivityModal } from "@/features/pos/components/table-activity-modal";
import { AddTableDialog } from "@/features/pos/components/add-table-dialog";
import { INITIAL_TABLES, INITIAL_NOTIFICATIONS } from "@/features/pos/mock-data";
import type { FloorTable, FloorZone, InboxNotification } from "@/features/pos/types";

export default function PosTablePage() {
  // Data State
  const [tables, setTables] = useState<FloorTable[]>(INITIAL_TABLES);
  const [notifications, setNotifications] = useState<InboxNotification[]>(INITIAL_NOTIFICATIONS);

  // Active Floor Tab: '1st Floor' | '2nd Floor' | 'Rooftop'
  const [activeFloor, setActiveFloor] = useState<FloorZone>("1st Floor");

  // Interaction States (Matching the FigCraft Artboard States)
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true); // Left Sidebar active by default
  const [isInboxOpen, setIsInboxOpen] = useState<boolean>(false); // Right Inbox Panel
  const [selectedTableId, setSelectedTableId] = useState<string | null>("t-02"); // Table T-2 opened by default
  const [activityModalTable, setActivityModalTable] = useState<FloorTable | null>(null); // Table Activity Dialog
  const [isAddTableOpen, setIsAddTableOpen] = useState<boolean>(false); // Add Table Modal
  const [searchQuery, setSearchQuery] = useState<string>("T-2"); // Searching for T-2 by default matching design

  // Get currently selected table object
  const selectedTable = useMemo(() => {
    return tables.find((t) => t.id === selectedTableId) || null;
  }, [tables, selectedTableId]);

  // Occupancy metrics for active floor
  const floorTables = useMemo(() => {
    return tables.filter((t) => t.zone === activeFloor);
  }, [tables, activeFloor]);

  const occupiedCount = useMemo(() => {
    return floorTables.filter(
      (t) =>
        t.status === "OCCUPIED" ||
        t.status === "RESERVED" ||
        t.status === "BILLED" ||
        t.status === "CALLING" ||
        t.statusTag === "In use" ||
        t.statusTag === "Hold" ||
        t.statusTag === "Billed" ||
        t.statusTag === "Calling",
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

  // Handlers
  function handleSelectTable(table: FloorTable) {
    setSelectedTableId((prev) => (prev === table.id ? null : table.id));
    setIsInboxOpen(false); // Close inbox when selecting a table

    if (table.zone !== activeFloor) {
      setActiveFloor(table.zone);
    }
  }

  function handleToggleInbox() {
    setIsInboxOpen((prev) => {
      const next = !prev;
      if (next) setSelectedTableId(null); // Close table panel when opening inbox
      return next;
    });
  }

  function handleDismissNotification(id: string) {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    toast.success("Notifikasi berhasil ditangani.");
  }

  function handleSelectTableFromInbox(tableNumber: string) {
    const target = tables.find((t) => t.number.toUpperCase() === tableNumber.toUpperCase());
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

  function handleAddTable(tableNumber: string, capacity: number, zone: FloorZone) {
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
    <div className="flex h-dvh w-full overflow-hidden bg-white font-sans antialiased select-none">
      {/* Left Column: Fixed Navigation Sidebar (240px) */}
      <PosSidebarNavigation isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Right Column: Content Column */}
      <div className="flex flex-1 flex-col overflow-hidden bg-white">
        {/* Header Title Bar */}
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
          onOpenAddTableModal={() => setIsAddTableOpen(true)}
          onOpenInbox={handleToggleInbox}
          unreadInboxCount={notifications.length}
        />

        {/* Status Legend Row */}
        <FloorLegend selectedTableNumber={selectedTable?.number} />

        {/* Floor Canvas & Right Drawer Container */}
        <div className="relative flex flex-1 overflow-hidden">
          {/* 2D Floor Plan Canvas */}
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
              onOpenAddItem={(_tblId) =>
                toast.info(
                  `Membuka katalog menu untuk menambah pesanan Meja ${selectedTable.number}.`,
                )
              }
              onOpenActivityModal={(tbl) => setActivityModalTable(tbl)}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveItem}
              onPrintBill={handlePrintBill}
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

      {/* State 5: Table Activity Timeline Modal Dialog */}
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
        onAdd={handleAddTable}
      />
    </div>
  );
}
