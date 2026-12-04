"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { toastAction } from "@/lib/toast-action";
import {
  createTable,
  fetchAreas,
  fetchTables,
  mapDiningTableDtoToAdminItem,
  saveTableLayout,
  updateTable,
} from "../api";
import { MejaTabSwitcher } from "./meja-tab-switcher";
import { MejaFilterToolbar } from "./meja-filter-toolbar";
import { MejaTableList } from "./meja-table-list";
import { MejaFloorPlanView } from "./meja-floor-plan-view";
import { QrDetailModal } from "./qr-detail-modal";
import { AddTableModal, type AddTableSubmitMeta } from "./add-table-modal";
import type { AdminTableItem, TableArea } from "../types";

interface AdminMejaViewProps {
  initialTab?: "daftar" | "denah";
}

export function AdminMejaView({ initialTab = "daftar" }: AdminMejaViewProps = {}) {
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<"daftar" | "denah">(initialTab);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedArea, setSelectedArea] = useState<TableArea>("Semua");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedTableIdForQr, setSelectedTableIdForQr] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [positionOverrides, setPositionOverrides] = useState<
    Record<string, { x: number; y: number }>
  >({});

  const tablesQuery = useQuery({
    queryKey: queryKeys.tables.list(),
    queryFn: fetchTables,
  });

  const areasQuery = useQuery({
    queryKey: queryKeys.tables.areas(),
    queryFn: fetchAreas,
  });

  const tables: AdminTableItem[] = useMemo(() => {
    return (tablesQuery.data ?? []).map((dto, index) => {
      const mapped = mapDiningTableDtoToAdminItem(dto, index);
      const override = positionOverrides[mapped.id];
      return override ? { ...mapped, x: override.x, y: override.y } : mapped;
    });
  }, [tablesQuery.data, positionOverrides]);

  const selectedTableForQr = useMemo(
    () => tables.find((t) => t.id === selectedTableIdForQr) ?? null,
    [tables, selectedTableIdForQr],
  );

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
    return tables.filter((t) => {
      const matchesArea = selectedArea === "Semua" || t.areaGroup === selectedArea;
      const matchesSearch =
        !searchQuery.trim() ||
        t.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.area.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesArea && matchesSearch;
    });
  }, [tables, selectedArea, searchQuery]);

  const itemsPerPage = 10;
  const totalPages = Math.max(1, Math.ceil(filteredTables.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedTables = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return filteredTables.slice(start, start + itemsPerPage);
  }, [filteredTables, safePage]);

  const invalidateTables = async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.tables.all });
  };

  const toggleStatusMutation = useMutation({
    mutationFn: async (table: AdminTableItem) => {
      const nextActive = table.status !== "QR Aktif";
      return updateTable(table.id, { is_active: nextActive });
    },
    onSuccess: async (updated) => {
      await invalidateTables();
      toastAction(
        "edit",
        `QR ${updated.name || updated.code} ${updated.is_active ? "diaktifkan" : "dinonaktifkan"}`,
      );
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const updateCapacityMutation = useMutation({
    mutationFn: async ({ tableId, capacity }: { tableId: string; capacity: number }) =>
      updateTable(tableId, { capacity }),
    onSuccess: async (updated) => {
      await invalidateTables();
      toastAction(
        "edit",
        `Kapasitas ${updated.name || updated.code} diubah menjadi ${updated.capacity} kursi`,
      );
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const addTableMutation = useMutation({
    mutationFn: async ({
      table,
      meta,
    }: {
      table: Omit<AdminTableItem, "id" | "todayScans" | "floorStatus" | "x" | "y">;
      meta?: AddTableSubmitMeta;
    }) => {
      const fallbackAreaId = areasQuery.data?.[0]?.id ?? null;
      return createTable({
        code: table.code,
        name: table.name,
        area_id: meta?.areaId ?? fallbackAreaId,
        capacity: table.capacity,
        is_active: table.status === "QR Aktif",
      });
    },
    onSuccess: async (created) => {
      await invalidateTables();
      toastAction("save", `Meja ${created.code} berhasil ditambahkan`);
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const saveLayoutMutation = useMutation({
    mutationFn: async () => {
      const positions = tables
        .map((t) => ({
          id: Number(t.id),
          pos_x: Math.round(t.x),
          pos_y: Math.round(t.y),
        }))
        .filter((item) => Number.isFinite(item.id) && item.id > 0);
      if (positions.length === 0) return [];
      return saveTableLayout(positions);
    },
    onSuccess: async () => {
      await invalidateTables();
      setPositionOverrides({});
      toastAction("save", "Tata letak denah meja berhasil disimpan secara permanen");
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const handleToggleTableStatus = (tableId: string) => {
    const target = tables.find((t) => t.id === tableId);
    if (!target) return;
    toggleStatusMutation.mutate(target);
  };

  const handleUpdateTablePosition = (tableId: string, x: number, y: number) => {
    setPositionOverrides((prev) => ({ ...prev, [tableId]: { x, y } }));
  };

  const handleUpdateTableCapacity = (tableId: string, capacity: number) => {
    updateCapacityMutation.mutate({ tableId, capacity });
  };

  const handleAddTable = async (
    newTableData: Omit<AdminTableItem, "id" | "todayScans" | "floorStatus" | "x" | "y">,
    meta?: AddTableSubmitMeta,
  ) => {
    await addTableMutation.mutateAsync({ table: newTableData, meta });
  };

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden pr-3.5 pb-3.5">
        <AdminTopbar greeting="Manajemen Meja, Denah & QR" />

        <main className="border-specular-neutral relative flex min-h-0 flex-1 flex-col gap-4 overflow-hidden rounded-[16px] bg-[#F8F8FA] p-4 lg:p-5">
          <MejaTabSwitcher
            activeTab={activeTab}
            totalTables={tables.length}
            onTabChange={(tab) => {
              setActiveTab(tab);
              setCurrentPage(1);
            }}
            onPrintAllQr={() => {
              toastAction("print", `Menyiapkan print preview QR untuk ${tables.length} meja`);
              window.print();
            }}
            onAddTable={() => setIsAddModalOpen(true)}
            onSaveLayout={() => {
              saveLayoutMutation.mutate();
            }}
            isSavingLayout={saveLayoutMutation.isPending}
            hasUnsavedLayout={Object.keys(positionOverrides).length > 0}
          />

          {activeTab === "daftar" ? (
            <div className="border-specular-neutral flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs">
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

              {tablesQuery.isError ? (
                <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                  <p className="text-[14px] font-semibold text-zinc-900">Gagal memuat data meja</p>
                  <p className="mt-1 text-[12.5px] text-zinc-500">
                    {toApiError(tablesQuery.error).message}
                  </p>
                </div>
              ) : (
                <MejaTableList
                  tables={paginatedTables}
                  currentPage={safePage}
                  totalPages={totalPages}
                  totalItems={filteredTables.length}
                  onPageChange={setCurrentPage}
                  onSelectTableQr={(t) => setSelectedTableIdForQr(t.id)}
                />
              )}
            </div>
          ) : (
            <MejaFloorPlanView
              tables={tables}
              onSelectTableQr={(t) => setSelectedTableIdForQr(t.id)}
              onUpdateTablePosition={handleUpdateTablePosition}
              onUpdateTableCapacity={handleUpdateTableCapacity}
              onToggleStatus={handleToggleTableStatus}
            />
          )}
        </main>
      </div>

      <QrDetailModal
        table={selectedTableForQr}
        isOpen={Boolean(selectedTableForQr)}
        onClose={() => setSelectedTableIdForQr(null)}
        onToggleStatus={handleToggleTableStatus}
      />

      {isAddModalOpen && (
        <AddTableModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAddTable={handleAddTable}
          nextTableNumber={tables.length + 1}
          areas={areasQuery.data}
          isSubmitting={addTableMutation.isPending}
        />
      )}
    </div>
  );
}
