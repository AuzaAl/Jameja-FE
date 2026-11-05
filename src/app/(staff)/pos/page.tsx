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

  // Interaction States (Matching the 8 Artboard States from FigCraft)
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false); // State 1: Left Nav Sidebar
  const [isInboxOpen, setIsInboxOpen] = useState<boolean>(false); // State 3: Right Inbox Panel
  const [selectedTableId, setSelectedTableId] = useState<string | null>("t-04"); // State 4 & 8: Right Table Panel (Default opens T-4 as in design)
  const [activityModalTable, setActivityModalTable] = useState<FloorTable | null>(null); // State 5: Table Activity Dialog
  const [isAddTableOpen, setIsAddTableOpen] = useState<boolean>(false); // Add Table Modal
  const [searchQuery, setSearchQuery] = useState<string>(""); // State 7: Search Table

  // Get currently selected table object
  const selectedTable = useMemo(() => {
    return tables.find((t) => t.id === selectedTableId) || null;
  }, [tables, selectedTableId]);

  // Search Logic (State 7): Highlight matching table on canvas
  const highlightedTableId = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.trim().toLowerCase();
    const match = tables.find(
      (t) =>
        t.zone === activeFloor &&
        (t.number.toLowerCase() === q ||
          t.number.toLowerCase().includes(q) ||
          t.section.toLowerCase().includes(q)),
    );
    return match ? match.id : null;
  }, [searchQuery, tables, activeFloor]);

  // Occupancy metrics for active floor
  const floorTables = useMemo(() => {
    return tables.filter((t) => t.zone === activeFloor);
  }, [tables, activeFloor]);

  const occupiedCount = useMemo(() => {
    return floorTables.filter(
      (t) => t.status === "OCCUPIED" || t.status === "BILLED" || t.status === "CALLING",
    ).length;
  }, [floorTables]);

  // Handlers
  function handleSelectTable(table: FloorTable) {
    setSelectedTableId(table.id);
    setIsInboxOpen(false); // Close inbox when opening table panel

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
    <div className="relative flex h-dvh w-full overflow-hidden bg-[#FAFAFA] font-sans dark:bg-background">
      {/* State 1: Collapsible App Sidebar (Navigation Kiri) */}
      <PosSidebarNavigation isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Table View Window Container */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Window Title Bar */}
        <FloorWindowHeader
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          activeFloor={activeFloor}
          occupiedCount={occupiedCount}
          totalCount={floorTables.length}
          unreadInboxCount={notifications.length}
          onOpenInbox={handleToggleInbox}
          isInboxOpen={isInboxOpen}
        />

        {/* Content Body (Split-screen Master & Detail) */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Master: Floor Browser */}
          <div className="flex flex-1 flex-col overflow-y-auto">
            {/* Floor Toolbar */}
            <FloorToolbar
              activeFloor={activeFloor}
              onSelectFloor={setActiveFloor}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onAddTable={() => setIsAddTableOpen(true)}
            />

            {/* Status Legend Bar */}
            <FloorLegend />

            {/* 2D Architectural Floor Plan Canvas */}
            <div className="flex-1 p-4 pt-2 sm:p-6">
              <FloorPlanCanvas
                tables={tables}
                selectedTableId={selectedTableId}
                highlightedTableId={highlightedTableId}
                searchActive={Boolean(searchQuery.trim())}
                activeFloor={activeFloor}
                onSelectTable={handleSelectTable}
              />
            </div>
          </div>

          {/* Right Detail 1: Table Order Panel (State 4 & State 8) */}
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

          {/* Right Detail 2: Inbox Panel (State 3) */}
          <InboxSidePanel
            notifications={notifications}
            isOpen={isInboxOpen}
            onClose={() => setIsInboxOpen(false)}
            onDismiss={handleDismissNotification}
            onSelectTableFromInbox={handleSelectTableFromInbox}
          />
        </div>
      </div>

      {/* State 5: Table Activity Dialog Modal */}
      <TableActivityModal
        table={activityModalTable}
        isOpen={Boolean(activityModalTable)}
        onClose={() => setActivityModalTable(null)}
      />

      {/* Add Table Dialog Modal */}
      <AddTableDialog
        isOpen={isAddTableOpen}
        onClose={() => setIsAddTableOpen(false)}
        activeFloor={activeFloor}
        onAdd={handleAddTable}
      />
    </div>
  );
}
