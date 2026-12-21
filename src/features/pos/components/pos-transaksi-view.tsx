"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { ChevronLeft, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import { useUiStore } from "@/stores/ui-store";
import { mapOrdersToPosRecords } from "@/features/admin/reports/api";
import { useSession } from "@/features/auth/hooks";
import {
  createQrisPayment,
  fetchOrders,
  mapUiPaymentMethodToBe,
  recordManualPayment,
} from "@/features/pos/api";
import { useOutletRealtime } from "@/features/pos/hooks/use-outlet-realtime";
import { PosWindowTitleBar } from "@/features/pos/components/pos-window-title-bar";
import { PillTabRail, type PillTabOption } from "@/features/pos/components/pos-ui-kit";
import { PosQuickViewOrderDrawer } from "@/features/pos/components/modals/pos-quick-view-order-drawer";
import { PosPaymentModal } from "@/features/pos/components/modals/pos-payment-modal";
import { SearchInput } from "@/components/shared/search-input";
import { EmptyState } from "@/components/shared/empty-state";
import { TransaksiReceiptPanel } from "@/features/pos/components/transaksi-receipt-panel";
import {
  formatRp,
  type HistoryFilter,
  type OperationalTab,
  type PosOrderRecord,
} from "@/features/pos/transaksi-data";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { printOrderReceipt } from "@/lib/thermal-print";

export function PosTransaksiView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, currentOutlet } = useSession();
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);
  const [activeTab, setActiveTab] = useState<OperationalTab>("history");
  const [activeFilter, setActiveFilter] = useState<HistoryFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  useOutletRealtime({ outletId: currentOutlet?.id, listenOrders: true, listenCashier: true });

  const ordersQuery = useQuery({
    queryKey: queryKeys.orders.list({ scope: "pos-transaksi", outletId: currentOutlet?.id }),
    queryFn: () => fetchOrders({ per_page: 50 }),
    enabled: Boolean(currentOutlet?.id),
  });

  const orders = useMemo(
    () => mapOrdersToPosRecords(ordersQuery.data ?? [], user?.id),
    [ordersQuery.data, user?.id],
  );

  const payMutation = useMutation({
    mutationFn: async (input: {
      orderId: string;
      method: string;
      totalPaidRp: number;
      reference?: string;
      notes?: string;
    }) => {
      const mapped = mapUiPaymentMethodToBe(input.method);
      if (mapped.kind === "qris") {
        return createQrisPayment(input.orderId);
      }
      return recordManualPayment(input.orderId, {
        amount: input.totalPaidRp,
        method: mapped.manualMethod,
        reference: input.reference ?? null,
        notes: input.notes ?? null,
      });
    },
    onSuccess: (_res, vars) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      setActiveTab("history");
      setActiveFilter("all");
      setSelectedId(vars.orderId);
    },
    onError: (error) => toast.error(toApiError(error).message),
  });

  const openBillOrders = useMemo(() => orders.filter((o) => o.status === "open-bill"), [orders]);
  const historyOrders = useMemo(() => orders.filter((o) => o.status !== "open-bill"), [orders]);
  const lunasCount = useMemo(
    () => historyOrders.filter((o) => o.status === "lunas").length,
    [historyOrders],
  );
  const voidCount = useMemo(
    () => historyOrders.filter((o) => o.status === "void").length,
    [historyOrders],
  );
  const shiftTotalRp = useMemo(
    () => historyOrders.filter((o) => o.status === "lunas").reduce((sum, o) => sum + o.totalRp, 0),
    [historyOrders],
  );

  const sourceList = activeTab === "history" ? historyOrders : openBillOrders;

  const filteredList = useMemo(() => {
    let result = sourceList;
    if (activeFilter === "my-tables") {
      result = result.filter((o) => o.isMyTable);
    } else if (activeFilter === "lunas") {
      result = result.filter((o) => o.status === "lunas");
    } else if (activeFilter === "void") {
      result = result.filter((o) => o.status === "void");
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (o) =>
          o.orderCode.toLowerCase().includes(q) ||
          o.tableChannel.toLowerCase().includes(q) ||
          o.guestName.toLowerCase().includes(q) ||
          o.staffName.toLowerCase().includes(q),
      );
    }
    return result;
  }, [sourceList, activeFilter, searchQuery]);

  const selectedOrder =
    filteredList.find((o) => o.id === selectedId) || filteredList[0] || sourceList[0];

  const handleSwitchTab = (tab: OperationalTab) => {
    setActiveTab(tab);
    setActiveFilter("all");
    const first = tab === "history" ? historyOrders[0] : openBillOrders[0];
    if (first) setSelectedId(first.id);
  };

  const handleRequestVoid = (order: PosOrderRecord) => {
    if (order.status === "void") return;
    router.push(`/pos/order/${order.id}/batalkan`);
  };

  const filterOptions: Array<PillTabOption<HistoryFilter>> = [
    { id: "all", label: `Semua · ${sourceList.length}` },
    { id: "my-tables", label: "Meja Saya (Waiter)" },
    ...(activeTab === "history"
      ? [
          { id: "lunas" as const, label: `Lunas · ${lunasCount}` },
          { id: "void" as const, label: `Void · ${voidCount}` },
        ]
      : []),
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-full w-full overflow-hidden bg-background font-sans antialiased">
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background">
          <PosWindowTitleBar
            title="POS / Riwayat Transaksi"
            isSidebarOpen={sidebarOpen}
            onOpenSidebar={() => setSidebarOpen(true)}
            avatarUrl="/images/server-avatar.png"
            avatarAlt="Kasir"
          />

          {/* Main Content Split Area */}
          <main className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto bg-muted/40 p-4 sm:p-6 lg:flex-row lg:overflow-hidden">
            {/* LEFT COLUMN: Orders & History Feed */}
            <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => router.push("/pos")}
                    aria-label="Kembali ke POS"
                    className="border-specular-neutral flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-card text-foreground transition select-none hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-95"
                  >
                    <ChevronLeft className="size-4.5 text-foreground" />
                  </button>

                  <h1 className="text-[22px] font-bold tracking-tight text-foreground">
                    Daftar Order &amp; Riwayat
                  </h1>

                  <div
                    role="tablist"
                    aria-label="Status transaksi"
                    className="flex min-h-10 items-center gap-1 rounded-[10px] bg-muted p-1 lg:h-[37px] lg:min-h-0"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "open-bills"}
                      onClick={() => handleSwitchTab("open-bills")}
                      className={`flex min-h-9 cursor-pointer items-center rounded-[8px] px-3 text-xs transition select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:h-[29px] lg:min-h-0 ${
                        activeTab === "open-bills"
                          ? "border-specular-status bg-blue-50 font-semibold text-blue-600 [--specular-color:#2563EB] dark:bg-blue-950/50 dark:text-blue-400"
                          : "font-medium text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Open Bills ({openBillOrders.length})
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "history"}
                      onClick={() => handleSwitchTab("history")}
                      className={`flex min-h-9 cursor-pointer items-center rounded-[8px] px-3 text-xs transition select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:h-[29px] lg:min-h-0 ${
                        activeTab === "history"
                          ? "border-specular-status bg-blue-50 font-semibold text-blue-600 [--specular-color:#2563EB] dark:bg-blue-950/50 dark:text-blue-400"
                          : "font-medium text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Riwayat Selesai ({historyOrders.length})
                    </button>
                  </div>
                </div>

                <div className="w-full sm:w-[280px]">
                  <SearchInput
                    value={searchQuery}
                    onValueChange={setSearchQuery}
                    placeholder="Cari #Order atau meja..."
                    aria-label="Cari order, meja, tamu, atau kasir"
                    variant="toolbar"
                  />
                </div>
              </div>

              {/* Filter Bar */}
              <div className="border-specular-neutral flex min-h-[49px] shrink-0 flex-wrap items-center justify-between gap-2 rounded-[12px] bg-card px-4 py-2">
                <PillTabRail
                  id="pos-transaksi-filter-tabs"
                  ariaLabel="Filter riwayat transaksi"
                  options={filterOptions}
                  value={activeFilter}
                  onChange={setActiveFilter}
                />

                <span className="shrink-0 text-sm font-medium text-foreground tabular-nums">
                  Total Shift: {formatRp(shiftTotalRp)}
                </span>
              </div>

              {/* Transaction Feed Card */}
              <div className="border-specular-neutral flex min-h-[320px] flex-1 flex-col gap-1.5 overflow-y-auto rounded-[16px] bg-card p-3 lg:min-h-0">
                {filteredList.length === 0 ? (
                  <EmptyState
                    icon={<ReceiptText className="size-6 text-muted-foreground" />}
                    title="Tidak ada order yang cocok"
                    description="Coba ubah kata kunci pencarian atau pilih filter lainnya."
                    className="my-auto border-none"
                  />
                ) : (
                  filteredList.map((tx) => {
                    const isSelected = selectedOrder?.id === tx.id;
                    return (
                      <button
                        key={tx.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedId(tx.id)}
                        className={`flex min-h-[68px] w-full shrink-0 cursor-pointer items-center justify-between gap-3 rounded-[12px] px-4 py-3 text-left transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                          isSelected
                            ? "border-specular-status bg-blue-50 [--specular-color:#2563EB] dark:bg-blue-950/40"
                            : "bg-card hover:bg-muted/50"
                        }`}
                      >
                        <div className="flex min-w-0 flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-sm font-semibold tabular-nums ${
                                isSelected ? "text-blue-600 dark:text-blue-400" : "text-foreground"
                              }`}
                            >
                              {tx.orderCode}
                            </span>
                            <span className="truncate text-sm font-medium text-foreground">
                              {tx.tableChannel}
                            </span>
                          </div>
                          <span className="truncate text-xs font-normal text-muted-foreground">
                            {tx.timeWib} · {tx.paymentLabel} · {tx.staffName}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <span className="text-sm font-semibold text-foreground tabular-nums">
                            {formatRp(tx.totalRp)}
                          </span>

                          {tx.status === "lunas" ? (
                            <span className="inline-flex h-6 min-w-[55px] items-center justify-center rounded-full bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                              Lunas
                            </span>
                          ) : tx.status === "void" ? (
                            <span className="inline-flex h-6 min-w-[46px] items-center justify-center rounded-full bg-rose-100 px-2.5 text-xs font-semibold text-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
                              Void
                            </span>
                          ) : (
                            <span className="inline-flex h-6 items-center justify-center rounded-full bg-blue-50 px-2.5 text-xs font-semibold text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                              Open Bill
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </section>

            {/* RIGHT COLUMN: Live E-Receipt Inspector */}
            {selectedOrder && (
              <TransaksiReceiptPanel
                order={selectedOrder}
                onPrimaryAction={async () => {
                  if (selectedOrder.status === "open-bill") {
                    setIsPaymentModalOpen(true);
                    return;
                  }
                  try {
                    const res = await printOrderReceipt(selectedOrder.id);
                    toast.success(
                      res.dispatched
                        ? `Struk ${selectedOrder.orderCode} dikirim ke Print Agent thermal.`
                        : `Preview cetak struk ${selectedOrder.orderCode} dibuka.`,
                    );
                  } catch (err) {
                    toast.error(toApiError(err).message);
                  }
                }}
                onOpenDrawer={() => setIsDrawerOpen(true)}
                onRequestVoid={() => handleRequestVoid(selectedOrder)}
              />
            )}
          </main>
        </div>

        {/* Drawer · Quick-View Order */}
        {selectedOrder && isDrawerOpen && (
          <PosQuickViewOrderDrawer
            isOpen
            onClose={() => setIsDrawerOpen(false)}
            orderCode={selectedOrder.orderCode}
            tableLabel={selectedOrder.tableChannel}
            tableShort={selectedOrder.tableShort}
            cashierTimeLabel={`${selectedOrder.staffName} · ${selectedOrder.timeWib.replace(" WIB", "")}`}
            servedItems={selectedOrder.items.map((it) => ({
              label: it.label,
              priceRp: it.amountRp,
            }))}
            totalRp={selectedOrder.totalRp}
            onEditInOrderBuilder={() => {
              router.push(
                selectedOrder.status === "open-bill"
                  ? `/pos/order/${selectedOrder.id}/tambah-item`
                  : "/pos/order/baru",
              );
            }}
            onPayNow={() => {
              setIsDrawerOpen(false);
              setIsPaymentModalOpen(true);
            }}
            onPrintBill={async () => {
              try {
                const res = await printOrderReceipt(selectedOrder.id);
                toast.success(
                  res.dispatched
                    ? `Bill ${selectedOrder.orderCode} dikirim ke Print Agent.`
                    : `Preview cetak bill ${selectedOrder.orderCode} dibuka.`,
                );
              } catch (err) {
                toast.error(toApiError(err).message);
              }
            }}
            onVoidOrder={() => {
              setIsDrawerOpen(false);
              handleRequestVoid(selectedOrder);
            }}
          />
        )}

        {/* Modal · Pembayaran */}
        {selectedOrder && isPaymentModalOpen && (
          <PosPaymentModal
            key={`tx-payment-${selectedOrder.id}`}
            isOpen
            onClose={() => setIsPaymentModalOpen(false)}
            orderCode={selectedOrder.orderCode}
            tableLabel={selectedOrder.tableChannel}
            guestInfo={
              selectedOrder.guestCount
                ? `${selectedOrder.guestName} · ${selectedOrder.guestCount} Tamu`
                : selectedOrder.guestName
            }
            itemCount={selectedOrder.itemCount}
            subtotalRp={selectedOrder.subtotalRp}
            discountPercent={selectedOrder.discountPercent}
            discountAmountRp={selectedOrder.discountRp}
            serviceChargePercent={selectedOrder.serviceChargePercent ?? 0}
            serviceChargeAmountRp={selectedOrder.serviceChargeAmountRp}
            taxPercent={selectedOrder.taxPercent ?? 0}
            taxAmountRp={selectedOrder.taxAmountRp}
            roundingIncrement={selectedOrder.roundingIncrement ?? 0}
            roundingAmountRp={selectedOrder.roundingAmountRp}
            totalDueRp={selectedOrder.remainingRp ?? selectedOrder.totalRp}
            onPrintReceipt={() => printOrderReceipt(selectedOrder.id)}
            onConfirmPaid={async ({ method, totalPaidRp, reference, notes }) => {
              const mapped = mapUiPaymentMethodToBe(method);
              await payMutation.mutateAsync({
                orderId: selectedOrder.id,
                method,
                totalPaidRp,
                reference,
                notes,
              });
              return mapped.kind !== "qris";
            }}
          />
        )}
      </div>
    </MotionConfig>
  );
}
