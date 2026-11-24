"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";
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
} from "@/features/pos/transaksi-data";

export function PosTransaksiView() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<OperationalTab>("history");
  const [activeFilter, setActiveFilter] = useState<HistoryFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>("JM-8492");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setIsSidebarOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const sourceList = activeTab === "history" ? HISTORY_ORDERS : OPEN_BILL_ORDERS;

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
    const first = tab === "history" ? HISTORY_ORDERS[0] : OPEN_BILL_ORDERS[0];
    if (first) setSelectedId(first.id);
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white font-sans antialiased select-none">
      <PosSidebarNavigation
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeItem="orders"
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white">
        {/* Window Title Bar */}
        <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-[#E4E4E7]/80 bg-white px-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              title="Toggle Sidebar Navigasi (⌘B)"
              className="flex h-[26.4px] w-[28px] cursor-pointer items-center justify-center rounded-[8px] bg-[#18181B] transition hover:opacity-90 active:scale-95"
            >
              <Image
                src="/images/auth/JamejaLogo.png"
                alt="JaMeja"
                width={20}
                height={20}
                className="size-5 object-contain"
              />
            </button>
            <span className="h-[14px] w-[1px] bg-[#E4E4E7]" />
            <span className="text-[13px] font-normal text-[#71717A]">POS / Riwayat Transaksi</span>
          </div>

          <div className="border-specular-neutral flex size-[26px] items-center justify-center overflow-hidden rounded-full bg-[#18181B] text-[10px] font-semibold text-white">
            <Image
              src="/images/server-avatar.png"
              alt="Kasir"
              width={26}
              height={26}
              className="size-full object-cover"
            />
          </div>
        </header>

        {/* Main Content Split Area */}
        <main className="flex min-h-0 flex-1 flex-col gap-6 overflow-hidden bg-[#F8F8FA] p-6 lg:flex-row">
          {/* LEFT COLUMN: Orders & History Feed */}
          <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => router.push("/pos")}
                  aria-label="Kembali ke POS"
                  className="border-specular-neutral flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-white text-[#09090B] transition hover:bg-zinc-50 active:scale-95"
                >
                  <ChevronLeft className="size-4.5 text-[#09090B]" />
                </button>

                <h1 className="text-[20px] font-semibold tracking-tight text-[#09090B]">
                  Daftar Order &amp; Riwayat
                </h1>

                <div className="flex h-[37px] items-center gap-1 rounded-[10px] bg-[#F4F4F5] p-1">
                  <button
                    type="button"
                    onClick={() => handleSwitchTab("open-bills")}
                    className={`flex h-[29px] cursor-pointer items-center rounded-[8px] px-3 text-[12px] transition ${
                      activeTab === "open-bills"
                        ? "border-specular-status bg-[#EFF6FF] font-semibold text-[#2563EB] [--specular-color:#2563EB]"
                        : "font-medium text-[#64748B] hover:text-[#09090B]"
                    }`}
                  >
                    Open Bills (5)
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSwitchTab("history")}
                    className={`flex h-[29px] cursor-pointer items-center rounded-[8px] px-3 text-[12px] transition ${
                      activeTab === "history"
                        ? "border-specular-status bg-[#EFF6FF] font-semibold text-[#2563EB] [--specular-color:#2563EB]"
                        : "font-medium text-[#64748B] hover:text-[#09090B]"
                    }`}
                  >
                    Riwayat Selesai (42)
                  </button>
                </div>
              </div>

              <div className="w-full sm:w-[280px]">
                <SearchInput
                  value={searchQuery}
                  onValueChange={setSearchQuery}
                  placeholder="Cari #Order atau meja..."
                  variant="toolbar"
                />
              </div>
            </div>

            {/* Filter Bar */}
            <div className="border-specular-neutral flex min-h-[49px] shrink-0 flex-wrap items-center justify-between gap-2 rounded-[12px] bg-white px-4 py-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    {
                      id: "all",
                      label: activeTab === "history" ? "Semua · 42" : "Semua · 5",
                    },
                    { id: "my-tables", label: "Meja Saya (Waiter)" },
                    ...(activeTab === "history"
                      ? [
                          { id: "lunas" as const, label: "Lunas · 40" },
                          { id: "void" as const, label: "Void · 2" },
                        ]
                      : []),
                  ] as Array<{ id: HistoryFilter; label: string }>
                ).map((pill) => {
                  const isActive = activeFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setActiveFilter(pill.id)}
                      className={`inline-flex h-[27px] cursor-pointer items-center rounded-full px-3 text-[12px] transition ${
                        isActive
                          ? "border-specular-status bg-[#EFF6FF] font-semibold text-[#2563EB] [--specular-color:#2563EB]"
                          : "bg-[#F4F4F5] font-medium text-[#71717A] hover:bg-zinc-200/70 hover:text-[#18181B]"
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              <span className="shrink-0 text-[13px] font-medium text-[#18181B] tabular-nums">
                Total Shift: Rp 14.820.000
              </span>
            </div>

            {/* Transaction Feed Card */}
            <div className="border-specular-neutral flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto rounded-[16px] bg-white p-3">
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
                      onClick={() => setSelectedId(tx.id)}
                      className={`flex h-[68px] w-full shrink-0 cursor-pointer items-center justify-between gap-3 rounded-[12px] px-4 py-3 text-left transition ${
                        isSelected
                          ? "border-specular-status bg-[#EFF6FF] [--specular-color:#2563EB]"
                          : "bg-white hover:bg-[#F8F8FA]"
                      }`}
                    >
                      <div className="flex min-w-0 flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[14px] font-semibold tabular-nums ${
                              isSelected ? "text-[#2563EB]" : "text-[#09090B]"
                            }`}
                          >
                            {tx.orderCode}
                          </span>
                          <span className="truncate text-[13px] font-medium text-[#18181B]">
                            {tx.tableChannel}
                          </span>
                        </div>
                        <span className="truncate text-[12px] font-normal text-[#71717A]">
                          {tx.timeWib} · {tx.paymentLabel} · {tx.staffName}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <span className="text-[14px] font-semibold text-[#09090B] tabular-nums">
                          {formatRp(tx.totalRp)}
                        </span>

                        {tx.status === "lunas" ? (
                          <span className="inline-flex h-[23px] min-w-[55px] items-center justify-center rounded-full bg-[#ECFDF5] px-2.5 text-[12px] font-semibold text-[#065F46]">
                            Lunas
                          </span>
                        ) : tx.status === "void" ? (
                          <span className="inline-flex h-[23px] min-w-[46px] items-center justify-center rounded-full bg-[#FFE4E6] px-2.5 text-[12px] font-semibold text-[#9F1239]">
                            Void
                          </span>
                        ) : (
                          <span className="inline-flex h-[23px] items-center justify-center rounded-full bg-[#EFF6FF] px-2.5 text-[12px] font-semibold text-[#2563EB]">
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
              onRequestVoid={() => {
                toast.warning(
                  `Pengajuan Void untuk ${selectedOrder.orderCode} memerlukan otorisasi PIN Manager.`,
                );
              }}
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
            router.push("/pos/order/baru");
          }}
          onPayNow={() => {
            setIsDrawerOpen(false);
            setIsPaymentModalOpen(true);
          }}
          onPrintBill={() =>
            toast.success(`Bill ${selectedOrder.orderCode} dikirim ke printer kasir.`)
          }
          onVoidOrder={() =>
            toast.warning(`Otorisasi PIN Manager diperlukan untuk Void ${selectedOrder.orderCode}.`)
          }
        />
      )}

      {/* Modal · Pembayaran */}
      {selectedOrder && isPaymentModalOpen && (
        <PosPaymentModal
          isOpen
          onClose={() => setIsPaymentModalOpen(false)}
          orderCode={selectedOrder.orderCode}
          tableLabel={selectedOrder.tableChannel}
          guestInfo={`${selectedOrder.guestName} · 4 Tamu`}
          itemCount={selectedOrder.itemCount}
          subtotalRp={selectedOrder.subtotalRp}
          discountPercent={selectedOrder.discountPercent}
          onConfirmPaid={({ method, totalPaidRp }) => {
            toast.success(
              `Pembayaran ${selectedOrder.orderCode} (${method.toUpperCase()}) ${formatRp(totalPaidRp)} lunas!`,
            );
          }}
        />
      )}
    </div>
  );
}
