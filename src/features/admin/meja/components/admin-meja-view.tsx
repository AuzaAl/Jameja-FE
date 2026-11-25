"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { MejaTabSwitcher } from "./meja-tab-switcher";
import { MejaFilterToolbar } from "./meja-filter-toolbar";
import { MejaFloorPlanView } from "./meja-floor-plan-view";
import { ADMIN_TABLES_DATA } from "../data";
import type { AdminTableItem, TableArea, TableStatus } from "../types";

const MejaTableList = dynamic(() => import("./meja-table-list").then((m) => m.MejaTableList), {
  loading: () => <Skeleton className="h-[420px] w-full rounded-[16px] bg-white/80" />,
});

const QrDetailModal = dynamic(() => import("./qr-detail-modal").then((m) => m.QrDetailModal), {
  ssr: false,
});

const AddTableModal = dynamic(() => import("./add-table-modal").then((m) => m.AddTableModal), {
  ssr: false,
});

export function AdminMejaView() {
  const searchParams = useSearchParams();
  const tabQuery = searchParams.get("tab");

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

  const counts = useMemo(
    () => ({
      all: tables.length,
      lantai1: tables.filter((t) => t.areaGroup === "Lantai 1").length,
      lantai2: tables.filter((t) => t.areaGroup === "Lantai 2").length,
      terrace: tables.filter((t) => t.areaGroup === "Terrace").length,
    }),
    [tables],
  );

  const filteredTables = useMemo(() => {
    return tables.filter((table) => {
      if (selectedArea !== "Semua" && table.areaGroup !== selectedArea) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return (
          table.code.toLowerCase().includes(q) ||
          table.name.toLowerCase().includes(q) ||
          table.area.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tables, selectedArea, searchQuery]);

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filteredTables.length / pageSize));
  const paginatedTables = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTables.slice(start, start + pageSize);
  }, [filteredTables, currentPage]);

  const handleSelectTableQr = (table: AdminTableItem) => {
    setSelectedTableForQr(table);
    setIsQrModalOpen(true);
  };

  const handleToggleStatus = (tableId: string) => {
    setTables((prev) =>
      prev.map((t) => {
        if (t.id !== tableId) return t;
        const nextStatus: TableStatus = t.status === "QR Aktif" ? "Nonaktif" : "QR Aktif";
        const updated: AdminTableItem = { ...t, status: nextStatus };
        if (selectedTableForQr?.id === tableId) {
          setSelectedTableForQr(updated);
        }
        toast.success(
          nextStatus === "QR Aktif"
            ? `${t.name} diaktifkan kembali`
            : `${t.name} diblokir (QR nonaktif)`,
        );
        return updated;
      }),
    );
  };

  const handleUpdateTablePosition = (tableId: string, x: number, y: number) => {
    setTables((prev) => prev.map((t) => (t.id === tableId ? { ...t, x, y } : t)));
  };

  const handleUpdateTableCapacity = (tableId: string, capacity: number) => {
    setTables((prev) => prev.map((t) => (t.id === tableId ? { ...t, capacity } : t)));
    toast.success(`Kapasitas meja diperbarui menjadi ${capacity} kursi`);
  };

  const handleAddTable = (
    newTableData: Omit<AdminTableItem, "id" | "todayScans" | "floorStatus" | "x" | "y">,
  ) => {
    const newId = `table-${newTableData.code.toLowerCase().replace(/[^a-z0-9]/g, "")}-${Date.now()}`;
    const col = tables.length % 6;
    const row = Math.floor(tables.length / 6) % 3;
    const newTable: AdminTableItem = {
      ...newTableData,
      id: newId,
      todayScans: 0,
      floorStatus: "Tersedia",
      x: 48 + col * 176,
      y: 96 + row * 160,
    };
    setTables((prev) => [...prev, newTable]);
    toast.success(`Meja ${newTableData.code} berhasil ditambahkan!`);
  };

  const handlePrintAllQr = () => {
    window.print();
  };

  const handleSaveLayout = () => {
    toast.success("Tata letak denah meja berhasil disimpan ke sistem!");
  };

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
        <AdminTopbar greeting="Manajemen Meja & QR Self-Order" />

        <main className="border-specular-neutral relative flex min-h-0 flex-1 flex-col gap-4 overflow-hidden rounded-[16px] bg-[#F8F8FA] p-4 lg:p-5">
          <MejaTabSwitcher
            activeTab={activeTab}
            totalTables={tables.length}
            onTabChange={(tab) => {
              setActiveTab(tab);
              setCurrentPage(1);
            }}
            onPrintAllQr={handlePrintAllQr}
            onAddTable={() => setIsAddModalOpen(true)}
            onSaveLayout={handleSaveLayout}
          />

          <AnimatePresence mode="wait" initial={false}>
            {activeTab === "daftar" ? (
              <motion.div
                key="daftar"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="border-specular-neutral flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs"
              >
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

                <MejaTableList
                  tables={paginatedTables}
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={filteredTables.length}
                  onPageChange={setCurrentPage}
                  onSelectTableQr={handleSelectTableQr}
                />
              </motion.div>
            ) : (
              <motion.div
                key="denah"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="flex min-h-0 flex-1 flex-col"
              >
                <MejaFloorPlanView
                  tables={tables}
                  onSelectTableQr={handleSelectTableQr}
                  onUpdateTablePosition={handleUpdateTablePosition}
                  onUpdateTableCapacity={handleUpdateTableCapacity}
                  onToggleStatus={handleToggleStatus}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {isQrModalOpen && (
        <QrDetailModal
          table={selectedTableForQr}
          isOpen={isQrModalOpen}
          onClose={() => setIsQrModalOpen(false)}
          onToggleStatus={handleToggleStatus}
        />
      )}

      {isAddModalOpen && (
        <AddTableModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAddTable={handleAddTable}
          nextTableNumber={tables.length + 1}
        />
      )}
    </div>
  );
}
