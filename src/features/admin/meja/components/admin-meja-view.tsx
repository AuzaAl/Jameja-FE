"use client";

import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { AdminSidebar } from "@/features/admin/components/admin-sidebar";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { MejaTabSwitcher } from "./meja-tab-switcher";
import { MejaFilterToolbar } from "./meja-filter-toolbar";
import { MejaTableList } from "./meja-table-list";
import { MejaFloorPlanView } from "./meja-floor-plan-view";
import { QrDetailModal } from "./qr-detail-modal";
import { AddTableModal } from "./add-table-modal";
import { ADMIN_TABLES_DATA } from "../data";
import type { AdminTableItem, TableArea, TableStatus } from "../types";

export function AdminMejaView() {
  const searchParams = useSearchParams();
  const tabQuery = searchParams.get("tab");

  // Default to "denah" as requested by user, but allow switching to "daftar"
  const [activeTab, setActiveTab] = useState<"daftar" | "denah">(
    tabQuery === "daftar" ? "daftar" : "denah",
  );
  const [tables, setTables] = useState<AdminTableItem[]>(ADMIN_TABLES_DATA);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedArea, setSelectedArea] = useState<TableArea>("Semua");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTableForQr, setSelectedTableForQr] = useState<AdminTableItem | null>(null);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setNotificationMsg(msg);
    setTimeout(() => setNotificationMsg(null), 3000);
  };

  // Dynamic counts based on registered tables
  const counts = useMemo(() => {
    return {
      all: tables.length,
      lantai1: tables.filter((t) => t.areaGroup === "Lantai 1").length,
      lantai2: tables.filter((t) => t.areaGroup === "Lantai 2").length,
      terrace: tables.filter((t) => t.areaGroup === "Terrace").length,
    };
  }, [tables]);

  // Filtered tables for Tab 1
  const filteredTables = useMemo(() => {
    return tables.filter((table) => {
      // Area match
      if (selectedArea !== "Semua" && table.areaGroup !== selectedArea) {
        return false;
      }
      // Search query match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchCode = table.code.toLowerCase().includes(q);
        const matchName = table.name.toLowerCase().includes(q);
        const matchArea = table.area.toLowerCase().includes(q);
        return matchCode || matchName || matchArea;
      }
      return true;
    });
  }, [tables, selectedArea, searchQuery]);

  // Pagination (10 per page as in Figcraft: 10 visible on Page 1)
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filteredTables.length / pageSize));
  const paginatedTables = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTables.slice(start, start + pageSize);
  }, [filteredTables, currentPage]);

  // Handlers
  const handleSelectTableQr = (table: AdminTableItem) => {
    setSelectedTableForQr(table);
    setIsQrModalOpen(true);
  };

  const handleToggleStatus = (tableId: string) => {
    setTables((prev) =>
      prev.map((t) => {
        if (t.id === tableId) {
          const nextStatus: TableStatus = t.status === "QR Aktif" ? "Nonaktif" : "QR Aktif";
          const updated: AdminTableItem = { ...t, status: nextStatus };
          if (selectedTableForQr?.id === tableId) {
            setSelectedTableForQr(updated);
          }
          return updated;
        }
        return t;
      }),
    );
  };

  const handleAddTable = (newTableData: Omit<AdminTableItem, "id" | "todayScans">) => {
    const newId = `table-${newTableData.code.toLowerCase().replace(/[^a-z0-9]/g, "")}`;
    const newTable: AdminTableItem = {
      ...newTableData,
      id: newId,
      todayScans: 0,
    };
    setTables((prev) => [...prev, newTable]);
    showToast(`Meja ${newTableData.code} berhasil ditambahkan!`);
  };

  const handlePrintAllQr = () => {
    window.print();
  };

  const handleAddArea = () => {
    const name = window.prompt("Masukkan nama area baru:", "Lantai 3 · Rooftop");
    if (name) {
      showToast(`Area "${name}" berhasil ditambahkan!`);
    }
  };

  const handleSaveLayout = () => {
    showToast("✓ Tata letak denah meja berhasil disimpan ke sistem!");
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      {/* Sidebar: Denah Meja is active */}
      <AdminSidebar activePath="/admin/meja" variant="navigasi" />

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden pr-3.5 pb-3.5">
        {/* Topbar: Manajemen Meja & QR Self-Order */}
        <AdminTopbar
          greeting="Manajemen Meja & QR Self-Order"
          userName="Ana R."
          userRole="Shift · Kasir"
        />

        {/* Dashboard Well (Figcraft: size 1026x1324, bg #F8F8FA, rounded 16px, pad 16px 20px) */}
        <main className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-hidden rounded-[16px] border border-zinc-200/40 bg-[#F8F8FA] p-4 lg:p-5">
          {/* Toast Notification */}
          {notificationMsg && (
            <div className="absolute top-4 right-6 z-50 animate-in rounded-[10px] border border-zinc-700 bg-[#18181B] px-4 py-2 text-[12.5px] font-medium text-white shadow-lg fade-in slide-in-from-top-2">
              {notificationMsg}
            </div>
          )}

          {/* Top Tab & Action Row (Tab Switcher + Header Actions) */}
          <MejaTabSwitcher
            activeTab={activeTab}
            onTabChange={(tab) => {
              setActiveTab(tab);
              setCurrentPage(1);
            }}
            onPrintAllQr={handlePrintAllQr}
            onAddTable={() => setIsAddModalOpen(true)}
            onAddArea={handleAddArea}
            onSaveLayout={handleSaveLayout}
          />

          {/* Content Area */}
          {activeTab === "daftar" ? (
            /* Tab 1: Meja & QR Table Card (Figcraft: size 986x744, bg #FFFFFF, rounded 16px) */
            <div
              className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs"
              style={{
                border: "1px solid transparent",
                backgroundImage:
                  "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                backgroundOrigin: "border-box",
                backgroundClip: "padding-box, border-box",
              }}
            >
              {/* Filter Toolbar (Search input + 4 area pills) */}
              <MejaFilterToolbar
                searchQuery={searchQuery}
                onSearchChange={(q) => {
                  setSearchQuery(q);
                  setCurrentPage(1);
                }}
                selectedArea={selectedArea}
                onAreaChange={(area) => {
                  setSelectedArea(area);
                  setCurrentPage(1);
                }}
                counts={counts}
              />

              {/* Table List with Rows & Footer Pager */}
              <MejaTableList
                tables={paginatedTables}
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredTables.length}
                onPageChange={setCurrentPage}
                onSelectTableQr={handleSelectTableQr}
              />
            </div>
          ) : (
            /* Tab 2: Denah & Tata Letak Interactive Floor Plan View */
            <MejaFloorPlanView tables={tables} onSelectTableQr={handleSelectTableQr} />
          )}
        </main>
      </div>

      {/* QR Code & Detail Modal */}
      <QrDetailModal
        table={selectedTableForQr}
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        onToggleStatus={handleToggleStatus}
      />

      {/* Tambah Meja Modal */}
      <AddTableModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddTable={handleAddTable}
        nextTableNumber={tables.length + 1}
      />
    </div>
  );
}
