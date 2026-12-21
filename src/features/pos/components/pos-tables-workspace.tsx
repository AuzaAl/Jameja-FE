"use client";

import { useState, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createTable } from "@/features/admin/meja/api";
import { authService } from "@/features/auth/api";
import { useSession } from "@/features/auth/hooks";
import { useSessionProfile } from "@/features/admin/components/use-session-profile";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { useUiStore } from "@/stores/ui-store";
import {
  addTableToGroup,
  applyOrderDiscount,
  closeTableSession,
  createBillSplits,
  createQrisPayment,
  createTableGroup,
  fetchOrders,
  fetchPosTables,
  fetchServiceRequests,
  fetchTableGroups,
  mapBeFloorZone,
  mapDiningTableToFloorTable,
  mapOperationalAlertsToInbox,
  mapServiceRequestsToInbox,
  mapUiPaymentMethodToBe,
  moveTableSession,
  openTableSession,
  recordManualPayment,
  updateServiceRequestStatus,
  updateTableSessionStatus,
  type OrderDto,
} from "../api";
import { useOutletRealtime } from "../hooks/use-outlet-realtime";
import { useNowTicker, useOperationalAlerts } from "../hooks/use-operational-alerts";
import { FloorWindowHeader } from "./floor-window-header";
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
import { printOrderReceipt } from "@/lib/thermal-print";
import { PosPaymentModal } from "./modals/pos-payment-modal";
import { PosTransferMergeModal } from "./modals/pos-transfer-merge-modal";
import { PosOpenTableModal } from "./modals/pos-open-table-modal";
import { PosTableStudioModal } from "./modals/pos-table-studio-modal";
import type { FloorTable, FloorZone } from "../types";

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
  const queryClient = useQueryClient();
  const { currentOutlet, role } = useSession();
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

  const [activeFloor, setActiveFloor] = useState<FloorZone>("1st Floor");
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const [isInboxOpen, setIsInboxOpen] = useState<boolean>(false);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [openTableTarget, setOpenTableTarget] = useState<{ code: string; capacity: number }>({
    code: "T-01",
    capacity: 4,
  });
  const [activityModalTable, setActivityModalTable] = useState<FloorTable | null>(null);
  const [isAddTableOpen, setIsAddTableOpen] = useState<boolean>(false);
  const [activeTableModal, setActiveTableModal] = useState<ActiveTableModal>(queryOverlay);
  const [searchQuery, setSearchQuery] = useState<string>("");

  useOutletRealtime({
    outletId: currentOutlet?.id,
    listenTables: true,
    listenOrders: true,
    listenCashier: true,
  });

  const tablesQuery = useQuery({
    queryKey: queryKeys.tables.list(),
    queryFn: fetchPosTables,
  });

  const ordersQuery = useQuery({
    queryKey: queryKeys.orders.list({ active: true }),
    queryFn: () => fetchOrders({ active: true, per_page: 100 }),
  });

  const requestsQuery = useQuery({
    queryKey: queryKeys.customerRequests.list({ status: "pending" }),
    queryFn: () => fetchServiceRequests({ status: "pending" }),
  });

  const groupsQuery = useQuery({
    queryKey: queryKeys.tables.groups(),
    queryFn: fetchTableGroups,
  });

  const tables: FloorTable[] = useMemo(() => {
    const rawTables = tablesQuery.data ?? [];
    const activeOrders = ordersQuery.data ?? [];
    const pendingRequests = requestsQuery.data ?? [];
    const activeGroups = groupsQuery.data ?? [];

    const orderByTableId = new Map<number, OrderDto>();
    const orderByGroupId = new Map<number, OrderDto>();
    for (const order of activeOrders) {
      if (order.dining_table_id) orderByTableId.set(order.dining_table_id, order);
      if (order.table_group_id) orderByGroupId.set(order.table_group_id, order);
    }

    const groupByTableId = new Map<number, number>();
    for (const group of activeGroups) {
      for (const tbl of group.tables ?? []) {
        groupByTableId.set(tbl.id, group.id);
      }
    }

    return rawTables.map((dto, index) => {
      const groupId = groupByTableId.get(dto.id) ?? null;
      const activeOrder =
        orderByTableId.get(dto.id) ?? (groupId ? orderByGroupId.get(groupId) : null) ?? null;

      return mapDiningTableToFloorTable(dto, {
        index,
        activeOrder,
        pendingRequests,
        tableGroupId: groupId,
      });
    });
  }, [tablesQuery.data, ordersQuery.data, requestsQuery.data, groupsQuery.data]);

  const alertsQuery = useOperationalAlerts({
    audience: "cashier",
    enabled: Boolean(currentOutlet?.id),
  });
  const nowMs = useNowTicker(30_000);

  const notifications = useMemo(() => {
    const zoneByTableId = new Map<number, FloorZone>();
    for (const tbl of tablesQuery.data ?? []) {
      zoneByTableId.set(tbl.id, mapBeFloorZone(tbl.area?.name));
    }
    const alertItems = mapOperationalAlertsToInbox(alertsQuery.data ?? [], zoneByTableId, nowMs);
    const requestItems = mapServiceRequestsToInbox(requestsQuery.data ?? [], zoneByTableId, nowMs);
    return [...alertItems, ...requestItems];
  }, [alertsQuery.data, requestsQuery.data, tablesQuery.data, nowMs]);

  const selectedTable = useMemo(() => {
    return tables.find((t) => t.id === selectedTableId) || null;
  }, [tables, selectedTableId]);

  const floorTables = useMemo(
    () => tables.filter((t) => t.zone === activeFloor),
    [tables, activeFloor],
  );

  const occupiedCount = useMemo(
    () =>
      floorTables.filter(
        (t) => t.status === "OCCUPIED" || t.status === "BILLED" || t.status === "CALLING",
      ).length,
    [floorTables],
  );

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
    return selectedTable.subtotal > 0
      ? selectedTable.subtotal
      : selectedTable.orders.reduce((sum, o) => sum + o.price * o.qty, 0);
  }, [selectedTable]);

  const selectedTableDiscountPct = useMemo(() => {
    if (!selectedTable) return 0;
    if (typeof selectedTable.discountPercent === "number") return selectedTable.discountPercent;
    return selectedTable.isMember ? 10 : 0;
  }, [selectedTable]);

  const selectedTableTotalDueRp = useMemo(() => {
    if (!selectedTable) return 0;
    if (typeof selectedTable.totalAmount === "number") return selectedTable.totalAmount;
    const discountAmount = Math.round((selectedTableSubtotalRp * selectedTableDiscountPct) / 100);
    return Math.max(0, selectedTableSubtotalRp - discountAmount);
  }, [selectedTable, selectedTableSubtotalRp, selectedTableDiscountPct]);

  const isRightPanelOpen = isInboxOpen || Boolean(selectedTable);
  const rightPanelContentKey = isInboxOpen
    ? "inbox"
    : selectedTable
      ? `table-${selectedTable.id}`
      : "closed";

  const invalidateAllPos = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.customerRequests.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.alerts.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.payments.all }),
    ]);
  };

  const openSessionMutation = useMutation({
    mutationFn: async ({
      tableId,
      notes,
    }: {
      tableId: string;
      notes?: string;
      goToOrder?: boolean;
    }) => openTableSession(tableId, notes),
    onSuccess: async (res, vars) => {
      await invalidateAllPos();
      toast.success(`Sesi meja ${res.table.code} dibuka.`);
      if (vars.goToOrder) {
        setActiveTableModal(null);
        router.push(`/pos/order/baru?meja=${res.table.id}`);
      } else {
        handleCloseOverlay();
      }
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const moveTableMutation = useMutation({
    mutationFn: async ({ fromId, toId }: { fromId: string; toId: string }) =>
      moveTableSession(fromId, toId),
    onSuccess: async (res) => {
      await invalidateAllPos();
      toast.success(`Sesi ${res.table.code} berhasil dipindahkan ke ${res.target_table.code}.`);
      handleCloseOverlay();
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const mergeTableMutation = useMutation({
    mutationFn: async ({
      masterTable,
      partnerTable,
    }: {
      masterTable: FloorTable;
      partnerTable: FloorTable;
    }) => {
      if (masterTable.tableGroupId) {
        return addTableToGroup(masterTable.tableGroupId, partnerTable.id);
      }
      return createTableGroup([masterTable.id, partnerTable.id]);
    },
    onSuccess: async (group) => {
      await invalidateAllPos();
      toast.success(`Meja berhasil digabungkan ke ${group.display_name}.`);
      handleCloseOverlay();
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const closeTableMutation = useMutation({
    mutationFn: async (tableId: string) =>
      closeTableSession(tableId, "Tandai bersih dari denah POS"),
    onSuccess: async () => {
      await invalidateAllPos();
      toast.success("Meja ditandai bersih & siap menerima tamu baru.");
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const resolveRequestMutation = useMutation({
    mutationFn: async (requestId: number) => updateServiceRequestStatus(requestId, "completed"),
    onSuccess: async () => {
      await invalidateAllPos();
      toast.success("Permintaan meja telah diselesaikan.");
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const isSupervisorOrAdmin = role === "supervisor" || role === "admin";

  const applyDiscountMutation = useMutation({
    mutationFn: async ({
      orderId,
      discountAmountRp,
      discountPercentEquivalent,
      reason,
      pin,
    }: {
      orderId: number;
      discountAmountRp: number;
      discountPercentEquivalent: number;
      reason: string;
      pin?: string;
    }) => {
      let stepUpToken: string | undefined;
      if (discountPercentEquivalent > 15 && !isSupervisorOrAdmin) {
        if (!pin || !/^\d{4,8}$/.test(pin)) {
          throw new Error("Masukkan 4–8 digit PIN Supervisor/Admin.");
        }
        const verified = await authService.verifyPin({ pin, permission: "orders.discount" });
        stepUpToken = verified.step_up_token;
      }
      return applyOrderDiscount({
        order_id: orderId,
        discount_amount: discountAmountRp,
        reason: reason || "Diskon POS",
        step_up_token: stepUpToken,
      });
    },
    onSuccess: async () => {
      await invalidateAllPos();
      setActiveTableModal(null);
      toast.success("Diskon berhasil diterapkan pada pesanan.");
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const addTableMutation = useMutation({
    mutationFn: async ({ code, capacity }: { code: string; capacity: number }) =>
      createTable({ code, name: `Meja ${code}`, capacity, is_active: true }),
    onSuccess: async (created) => {
      await invalidateAllPos();
      toast.success(`Meja ${created.code} berhasil ditambahkan.`);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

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
    const target = notifications.find((n) => n.id === id);
    if (target?.alertRule === "table.paid_overdue" && target.tableId) {
      closeTableMutation.mutate(String(target.tableId));
      return;
    }
    if (target?.serviceRequestId) {
      resolveRequestMutation.mutate(target.serviceRequestId);
    }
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

  function handleResolveCall(tableId: string) {
    const req = (requestsQuery.data ?? []).find(
      (r) => r.status === "pending" && String(r.table?.id) === tableId && r.type === "call_waiter",
    );
    if (req) {
      resolveRequestMutation.mutate(req.id);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-full w-full overflow-hidden bg-white font-sans antialiased select-none dark:bg-zinc-950">
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white dark:bg-zinc-950">
          <FloorWindowHeader
            isSidebarOpen={sidebarOpen}
            onToggleSidebar={toggleSidebar}
            activeFloor={activeFloor}
            occupiedCount={occupiedCount}
            totalCount={floorTables.length}
            selectedTableNumber={selectedTable?.number}
          />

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

          <FloorLegend selectedTableNumber={selectedTable?.number} />

          <div className="relative flex min-h-0 flex-1 overflow-hidden">
            {tablesQuery.isError ? (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                <p className="text-sm font-semibold text-zinc-900">Gagal memuat denah meja POS</p>
                <p className="mt-1 text-xs text-zinc-500">
                  {toApiError(tablesQuery.error).message}
                </p>
              </div>
            ) : (
              <FloorPlanCanvas
                activeFloor={activeFloor}
                tables={tables}
                selectedTableId={selectedTableId}
                onSelectTable={handleSelectTable}
                onClearSelection={() => setSelectedTableId(null)}
                searchQuery={searchQuery}
                isWaiterMode={true}
              />
            )}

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
                            onOpenAddItem={(tblId) => {
                              const tbl = tables.find((t) => t.id === tblId);
                              if (tbl?.activeOrderId) {
                                router.push(
                                  `/pos/order/${tbl.activeOrderId}/tambah-item` as `/pos/order/baru`,
                                );
                              } else {
                                router.push(`/pos/order/baru?meja=${tblId}`);
                              }
                            }}
                            onOpenActivityModal={(tbl) => setActivityModalTable(tbl)}
                            onUpdateQty={() => {
                              toast.info("Gunakan Detail Order untuk perubahan atau void item.");
                            }}
                            onRemoveItem={() => {
                              if (selectedTable.activeOrderId) {
                                router.push(
                                  `/pos/order/${selectedTable.activeOrderId}` as `/pos/order/baru`,
                                );
                              }
                            }}
                            onMarkTableClean={(tblId) => closeTableMutation.mutate(tblId)}
                            onResolveCall={handleResolveCall}
                            onCancelReservation={(tblId) => {
                              void updateTableSessionStatus(tblId, "available").then(() =>
                                invalidateAllPos(),
                              );
                            }}
                            onRequestBillFromWaiter={(tbl) => {
                              void updateTableSessionStatus(tbl.id, "payment").then(() => {
                                void invalidateAllPos();
                                toast.success(`Status meja ${tbl.number} diubah ke Pembayaran.`);
                              });
                            }}
                            onPrintBill={(tblId) => {
                              const tbl = tables.find((t) => t.id === tblId);
                              toast.info(
                                `Ringkasan bill ${tbl?.number ?? tblId} siap dicetak dari kasir.`,
                              );
                            }}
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

        <TableActivityModal
          table={activityModalTable}
          isOpen={Boolean(activityModalTable)}
          onClose={() => setActivityModalTable(null)}
        />

        <AddTableDialog
          isOpen={isAddTableOpen}
          onClose={() => setIsAddTableOpen(false)}
          activeFloor={activeFloor}
          onAdd={(num, cap) => addTableMutation.mutate({ code: num, capacity: cap })}
        />

        <PosTransferMergeModal
          key={activeTableModal === "gabung" ? "gabung" : "pindah"}
          isOpen={activeTableModal === "pindah" || activeTableModal === "gabung"}
          initialMode={activeTableModal === "gabung" ? "gabung" : "pindah"}
          sourceTableCode={
            selectedTable?.number ??
            tables.find((t) => t.status === "OCCUPIED")?.number ??
            tables[0]?.number ??
            "T-01"
          }
          floorTables={tables}
          onClose={handleCloseOverlay}
          onConfirmTransfer={({ fromCode, toCode }) => {
            const from = tables.find((t) => t.number === fromCode);
            const to = tables.find((t) => t.number === toCode);
            if (!from || !to) return;
            moveTableMutation.mutate({ fromId: from.id, toId: to.id });
          }}
          onConfirmMerge={({ masterCode, partnerCode }) => {
            const master = tables.find((t) => t.number === masterCode);
            const partner = tables.find((t) => t.number === partnerCode);
            if (!master || !partner) return;
            mergeTableMutation.mutate({ masterTable: master, partnerTable: partner });
          }}
        />

        <PosOpenTableModal
          key={`open-table-${openTableTarget.code}`}
          isOpen={activeTableModal === "open-table"}
          tableCode={openTableTarget.code}
          tableCapacity={openTableTarget.capacity}
          zoneLabel={`${activeFloor} · ${selectedTable?.section ?? "Main dining"}`}
          onClose={handleCloseOverlay}
          onOpenTableOnly={({ tableCode, guestCount, customerName }) => {
            const target = tables.find((t) => t.number.toUpperCase() === tableCode.toUpperCase());
            if (!target) return;
            openSessionMutation.mutate({
              tableId: target.id,
              notes: `${customerName} (${guestCount} tamu)`,
              goToOrder: false,
            });
          }}
          onOpenAndOrder={({ tableCode, guestCount, customerName }) => {
            const target = tables.find((t) => t.number.toUpperCase() === tableCode.toUpperCase());
            if (!target) return;
            openSessionMutation.mutate({
              tableId: target.id,
              notes: `${customerName} (${guestCount} tamu)`,
              goToOrder: true,
            });
          }}
        />

        <PosTableStudioModal
          isOpen={activeTableModal === "studio"}
          tables={tables}
          onClose={handleCloseOverlay}
          onAddTable={(num, cap) => addTableMutation.mutate({ code: num, capacity: cap })}
          onOpenSplitBill={() => setActiveTableModal("split")}
          onSaveStudioChanges={({ selectedIds }) => {
            toast.success(
              `Perubahan denah (${selectedIds.length} meja dipilih) diterapkan ke sesi kasir.`,
            );
            handleCloseOverlay();
          }}
        />

        <PosHoldOrderModal
          key={`hold-${selectedTable?.id ?? "none"}`}
          isOpen={activeTableModal === "hold"}
          onClose={() => setActiveTableModal(null)}
          orderCode={selectedTable?.orderCode ?? "#JM-ACTIVE"}
          tableName={selectedTable ? `Table ${selectedTable.number}` : "Table"}
          guestCount={selectedTable?.guestCount ?? 2}
          onConfirmHold={({ label }) => {
            setActiveTableModal(null);
            toast.info(`Pesanan "${label}" disimpan sebagai referensi sesi meja.`);
          }}
        />

        <PosSplitBillModal
          key={`split-${selectedTable?.id ?? "none"}-${selectedTableTotalDueRp}`}
          isOpen={activeTableModal === "split"}
          onClose={() => setActiveTableModal(null)}
          orderCode={selectedTable?.orderCode ?? "#JM-ACTIVE"}
          tableName={selectedTable ? `Table ${selectedTable.number}` : "Table"}
          guestCount={Math.max(2, selectedTable?.guestCount ?? 2)}
          totalBillRp={selectedTableTotalDueRp}
          items={selectedTable?.orders}
          onConfirmSplit={async ({ paySeatNumber }) => {
            setActiveTableModal(null);
            if (!selectedTable?.activeOrderId) return;
            try {
              const splitRes = await createBillSplits(selectedTable.activeOrderId, {
                type: "person",
                person_count: Math.max(2, selectedTable.guestCount ?? 2),
              });
              const chosenSplit = splitRes.splits[paySeatNumber - 1] ?? splitRes.splits[0];
              await invalidateAllPos();
              router.push(
                `/pos/bayar?orderId=${selectedTable.activeOrderId}${
                  chosenSplit ? `&billSplitId=${chosenSplit.id}` : ""
                }` as `/pos/bayar`,
              );
            } catch (err) {
              toast.error(toApiError(err).message);
            }
          }}
        />

        <PosDiscountPinModal
          key={`discount-${selectedTable?.id ?? "none"}-${selectedTableSubtotalRp}`}
          isOpen={activeTableModal === "discount"}
          onClose={() => setActiveTableModal(null)}
          orderCode={selectedTable?.orderCode ?? "#JM-ACTIVE"}
          subtotalRp={selectedTableSubtotalRp}
          onApplyDiscount={async ({ discountAmountRp, discountPercentEquivalent, reason, pin }) => {
            if (!selectedTable?.activeOrderId) {
              toast.error("Tidak ada order aktif pada meja ini.");
              return;
            }
            await applyDiscountMutation.mutateAsync({
              orderId: selectedTable.activeOrderId,
              discountAmountRp,
              discountPercentEquivalent,
              reason,
              pin,
            });
          }}
        />

        {activeTableModal === "payment" && selectedTable && (
          <PosPaymentModal
            key={`payment-${selectedTable.id}-${selectedTable.activeOrderId ?? "none"}`}
            isOpen
            onClose={() => setActiveTableModal(null)}
            orderCode={selectedTable.orderCode ?? "#JM-ACTIVE"}
            tableLabel={`Meja ${selectedTable.number} · Dine In`}
            guestInfo={`${selectedTable.guestName ?? "Walk-in Guest"} · ${selectedTable.guestCount ?? 2} Tamu`}
            itemCount={selectedTable.orders.length || 0}
            subtotalRp={selectedTableSubtotalRp}
            discountPercent={selectedTableDiscountPct}
            discountAmountRp={selectedTable.discountAmount}
            serviceChargePercent={selectedTable.serviceChargePercent ?? 0}
            serviceChargeAmountRp={selectedTable.serviceChargeAmount}
            taxPercent={selectedTable.taxPercent ?? 0}
            taxAmountRp={selectedTable.taxAmount}
            roundingIncrement={selectedTable.roundingIncrement ?? 0}
            roundingAmountRp={selectedTable.roundingAmount}
            totalDueRp={selectedTable.remainingAmount ?? selectedTable.totalAmount}
            onOpenSplitBill={() => setActiveTableModal("split")}
            onPrintReceipt={
              selectedTable.activeOrderId
                ? () => printOrderReceipt(String(selectedTable.activeOrderId))
                : undefined
            }
            onCloseTable={async () => {
              await closeTableMutation.mutateAsync(selectedTable.id);
            }}
            onConfirmPaid={async ({ method, totalPaidRp, reference, notes }) => {
              if (!selectedTable.activeOrderId) return false;
              try {
                const mapped = mapUiPaymentMethodToBe(method);
                if (mapped.kind === "qris") {
                  await createQrisPayment(selectedTable.activeOrderId);
                  await invalidateAllPos();
                  router.push(`/pos/bayar?orderId=${selectedTable.activeOrderId}` as `/pos/bayar`);
                  return false;
                }
                await recordManualPayment(selectedTable.activeOrderId, {
                  amount: totalPaidRp,
                  method: mapped.manualMethod,
                  reference: reference ?? null,
                  notes: notes ?? null,
                });
                void invalidateAllPos();
                return true;
              } catch (err) {
                toast.error(toApiError(err).message);
                throw err;
              }
            }}
          />
        )}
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
