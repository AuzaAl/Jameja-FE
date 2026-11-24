"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import { useUiStore } from "@/stores/ui-store";
import { PosWindowTitleBar } from "@/features/pos/components/pos-window-title-bar";
import { PosQuickViewOrderDrawer } from "@/features/pos/components/modals/pos-quick-view-order-drawer";
import { PosPaymentModal } from "@/features/pos/components/modals/pos-payment-modal";
import { SearchInput } from "@/components/shared/search-input";
import { EmptyState } from "@/components/shared/empty-state";
import { TransaksiReceiptPanel } from "@/features/pos/components/transaksi-receipt-panel";
import {
  HISTORY_ORDERS,
  OPEN_BILL_ORDERS,
  formatRp,
  type OperationalTab,
  type HistoryFilter,
  type PosOrderRecord,
} from "@/features/pos/transaksi-data";

export function PosTransaksiView() {
  const router = useRouter();
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);
  const [orders, setOrders] = useState<PosOrderRecord[]>(() => [
    ...OPEN_BILL_ORDERS,
    ...HISTORY_ORDERS,
  ]);
  const [activeTab, setActiveTab] = useState<OperationalTab>("history");
  const [activeFilter, setActiveFilter] = useState<HistoryFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>("JM-8492");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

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

  return (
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
            <div className="border-specular-neutral flex min-h-[49px] shrink-0 flex-wrap items-center justify-between gap-2 rounded-[12px] bg-card px-4 py-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    {
                      id: "all",
                      label: `Semua · ${sourceList.length}`,
                    },
                    { id: "my-tables", label: "Meja Saya (Waiter)" },
                    ...(activeTab === "history"
                      ? [
                          { id: "lunas" as const, label: `Lunas · ${lunasCount}` },
                          { id: "void" as const, label: `Void · ${voidCount}` },
                        ]
                      : []),
                  ] as Array<{ id: HistoryFilter; label: string }>
                ).map((pill) => {
                  const isActive = activeFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveFilter(pill.id)}
                      className={`inline-flex min-h-9 cursor-pointer items-center rounded-full px-3 text-xs transition select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:h-[27px] lg:min-h-0 ${
                        isActive
                          ? "border-specular-status bg-blue-50 font-semibold text-blue-600 [--specular-color:#2563EB] dark:bg-blue-950/50 dark:text-blue-400"
                          : "bg-muted font-medium text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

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
              onPrimaryAction={() => {
                if (selectedOrder.status === "open-bill") {
                  setIsPaymentModalOpen(true);
                } else {
                  toast.success(
                    `Struk ${selectedOrder.orderCode} berhasil dikirim ulang ke Printer Kasir 80mm.`,
                  );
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
          onPrintBill={() =>
            toast.success(`Bill ${selectedOrder.orderCode} dikirim ke printer kasir.`)
          }
          onVoidOrder={() => {
            setIsDrawerOpen(false);
            handleRequestVoid(selectedOrder);
          }}
        />
      )}

      {/* Modal · Pembayaran */}
      {selectedOrder && isPaymentModalOpen && (
        <PosPaymentModal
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
          onConfirmPaid={({ method, totalPaidRp }) => {
            const methodLabel = method.toUpperCase();
            setOrders((prev) =>
              prev.map((o) =>
                o.id === selectedOrder.id
                  ? {
                      ...o,
                      status: "lunas",
                      paymentLabel: methodLabel,
                      paymentShort: methodLabel,
                      totalRp: totalPaidRp,
                    }
                  : o,
              ),
            );
            setActiveTab("history");
            setActiveFilter("all");
            setSelectedId(selectedOrder.id);
            setIsPaymentModalOpen(false);
            toast.success(
              `Pembayaran ${selectedOrder.orderCode} (${methodLabel}) ${formatRp(totalPaidRp)} lunas!`,
            );
          }}
        />
      )}
    </div>
  );
}
