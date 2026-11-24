"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { PosSidebarNavigation } from "./pos-sidebar-navigation";
import type { FulfilmentType } from "./pos-ui-kit";
import { INITIAL_TABLES, CATALOG_DISHES } from "../mock-data";
import type { CatalogDish, FloorTable, OrderItem } from "../types";
import { PosHoldOrderModal } from "./modals/pos-hold-order-modal";
import { PosSplitBillModal } from "./modals/pos-split-bill-modal";
import { PosDiscountPinModal } from "./modals/pos-discount-pin-modal";
import { PosPaymentModal } from "./modals/pos-payment-modal";
import { PosQuickViewOrderDrawer } from "./modals/pos-quick-view-order-drawer";
import { OrderCatalogPanel } from "./order-catalog-panel";
import { OrderCartDock } from "./order-cart-dock";
import {
  computeOrderTotals,
  DEMO_ORDER_ITEMS,
  type PosActiveModal,
} from "../utils/order-calculations";

export type { PosActiveModal };

interface OrderBuilderViewProps {
  initialTableId?: string | null;
  initialMode?: FulfilmentType;
  isAddingToExistingOrder?: boolean;
  initialModal?: PosActiveModal;
}

export function OrderBuilderView({
  initialTableId = null,
  initialMode = "Dine In",
  isAddingToExistingOrder = false,
  initialModal = null,
}: OrderBuilderViewProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [activeModal, setActiveModal] = useState<PosActiveModal>(initialModal);
  const [splitPaymentOverride, setSplitPaymentOverride] = useState<{
    orderCode: string;
    subtotalRp: number;
  } | null>(null);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [fulfilment, setFulfilment] = useState<FulfilmentType>(initialMode);
  const [selectedTableId] = useState<string | null>(initialTableId || "t-04");
  const selectedTable = useMemo<FloorTable | null>(() => {
    if (!selectedTableId) return null;
    return INITIAL_TABLES.find((t) => t.id === selectedTableId) || null;
  }, [selectedTableId]);

  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [guestName, setGuestName] = useState("Walk-in guest");
  const [pickupContact, setPickupContact] = useState("Guest · no name");
  const [deliveryAddress, setDeliveryAddress] = useState("No address yet");
  const [guestCount, setGuestCount] = useState<number>(selectedTable?.guestCount || 2);
  const [discountPercent, setDiscountPercent] = useState(0);

  const [orderItems, setOrderItems] = useState<OrderItem[]>(() => {
    if (isAddingToExistingOrder && selectedTable && selectedTable.orders.length > 0) {
      return [...selectedTable.orders];
    }
    return [];
  });

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setIsSidebarOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredDishes = useMemo(() => {
    return CATALOG_DISHES.filter((dish) => {
      const matchCat =
        activeCategory === "All" ||
        dish.category.toLowerCase() === activeCategory.toLowerCase() ||
        (dish.displayCategory &&
          dish.displayCategory.toLowerCase() === activeCategory.toLowerCase());
      const matchQuery =
        searchQuery.trim().length === 0 ||
        dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dish.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (dish.displayCategory &&
          dish.displayCategory.toLowerCase().includes(searchQuery.toLowerCase())) ||
        dish.defaultModifiers?.some((m) => m.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCat && matchQuery;
    });
  }, [activeCategory, searchQuery]);

  const totals = useMemo(
    () => computeOrderTotals({ items: orderItems, discountPercent, fulfilment }),
    [orderItems, discountPercent, fulfilment],
  );

  function handleAddDish(dish: CatalogDish) {
    setOrderItems((prev) => {
      const existing = prev.find((item) => item.name === dish.name);
      if (existing) {
        return prev.map((item) =>
          item.id === existing.id ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      const newItem: OrderItem = {
        id: `ord-item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: dish.name,
        category: dish.category === "Beverages" ? "drink" : "food",
        price: dish.price,
        qty: 1,
        thumbnail: dish.imageUrl,
        status: "PENDING",
        modifiers: dish.defaultModifiers?.map((m) => ({ name: m })),
      };
      return [...prev, newItem];
    });
    toast.success(`${dish.name} ditambahkan ke pesanan.`);
  }

  function handleUpdateQty(itemId: string, delta: number) {
    setOrderItems(
      (prev) =>
        prev
          .map((item) => {
            if (item.id !== itemId) return item;
            const newQty = item.qty + delta;
            return newQty > 0 ? { ...item, qty: newQty } : null;
          })
          .filter(Boolean) as OrderItem[],
    );
  }

  const currentOrderCode =
    fulfilment === "Pickup" ? "#A-120" : fulfilment === "Delivery" ? "#A-119" : "#A-118";
  const currentTableDisplay = `Table ${selectedTable?.number || "T-04"}`;
  const currentTableShort = `Meja ${selectedTable?.number || "T-04"}`;
  const currentSubtotalRp = totals.subtotal > 0 ? Math.round(totals.subtotal * 10000) : 640000;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white font-sans antialiased select-none dark:bg-zinc-950">
      <PosSidebarNavigation
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeItem="pos"
      />

      <div className="flex flex-1 flex-col overflow-hidden bg-white dark:bg-zinc-950">
        {/* Top Header Bar */}
        <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-[#F1F5F9] px-5 select-none dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              title={isSidebarOpen ? "Tutup Sidebar Navigasi (⌘B)" : "Buka Sidebar Navigasi (⌘B)"}
              className="flex size-7 items-center justify-center rounded-[8px] bg-[#18181B] text-white shadow-xs transition hover:opacity-90 active:scale-95"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 6h16" />
                <path d="M7 6v12" />
                <path d="M17 6v12" />
                <path d="M4 10h16" />
              </svg>
            </button>
            <div className="h-3.5 w-px bg-[#E4E4E7] dark:bg-zinc-800" />
            <span className="text-[13px] font-normal text-[#71717A] dark:text-zinc-400">
              New order · Counter
            </span>
          </div>

          <div className="border-specular-neutral relative size-[26px] shrink-0 overflow-hidden rounded-full shadow-2xs">
            <Image
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
              alt="Staff Avatar"
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          <OrderCatalogPanel
            searchInputRef={searchInputRef}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onReset={() => {
              setSearchQuery("");
              setActiveCategory("All");
              searchInputRef.current?.blur();
              toast.info("Pencarian dan filter katalog di-reset.");
            }}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            filteredDishes={filteredDishes}
            onAddDish={handleAddDish}
          />

          <OrderCartDock
            fulfilment={fulfilment}
            onFulfilmentChange={setFulfilment}
            selectedTable={selectedTable}
            currentOrderCode={currentOrderCode}
            guestCount={guestCount}
            onGuestCountChange={setGuestCount}
            guestName={guestName}
            onSaveGuestName={(name) => {
              setGuestName(name);
              toast.success("Detail tamu diperbarui.");
            }}
            pickupContact={pickupContact}
            onSavePickupContact={(contact) => {
              setPickupContact(contact);
              toast.success("Kontak pickup diperbarui.");
            }}
            deliveryAddress={deliveryAddress}
            onSaveDeliveryAddress={(addr) => {
              setDeliveryAddress(addr);
              toast.success("Alamat pengantaran diperbarui.");
            }}
            orderItems={orderItems}
            onClearItems={() => {
              setOrderItems([]);
              toast.info("Daftar pesanan dikosongkan.");
            }}
            onFocusSearch={() => {
              searchInputRef.current?.focus();
              toast.info("Pilih hidangan dari katalog menu di sebelah kiri.");
            }}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={(id) => {
              setOrderItems((prev) => prev.filter((i) => i.id !== id));
              toast.info("Item dihapus dari pesanan.");
            }}
            onSaveItemNote={(id, note) => {
              setOrderItems((prev) =>
                prev.map((item) => (item.id === id ? { ...item, notes: note } : item)),
              );
              toast.success("Catatan dapur disimpan.");
            }}
            discountPercent={discountPercent}
            totals={totals}
            activeModal={activeModal}
            onOpenModal={setActiveModal}
            onCharge={() => {
              if (totals.totalDue === 0) return;
              setSplitPaymentOverride(null);
              setActiveModal("bayar");
            }}
          />
        </div>
      </div>

      {/* Modals & Drawers */}
      {activeModal === "hold" && (
        <PosHoldOrderModal
          isOpen
          onClose={() => setActiveModal(null)}
          orderCode={currentOrderCode}
          tableName={currentTableDisplay}
          guestCount={guestCount}
          onConfirmHold={({ label, mode }) => {
            setOrderItems([]);
            setDiscountPercent(0);
            toast.success(
              mode === "send-kds"
                ? `Pesanan ditahan & dikirim ke KDS Dapur (${label})`
                : `Draft kasir disimpan (${label})`,
            );
          }}
        />
      )}

      {activeModal === "split" && (
        <PosSplitBillModal
          isOpen
          onClose={() => setActiveModal(null)}
          orderCode={currentOrderCode}
          tableName={currentTableDisplay}
          guestCount={Math.max(2, guestCount)}
          totalBillRp={554400}
          onConfirmSplit={({ payCode, holdCode, payAmountRp }) => {
            toast.success(
              `Tagihan dipecah! Membuka pembayaran ${payCode} (${`Rp ${payAmountRp.toLocaleString("id-ID")}`}), ${holdCode} disimpan sebagai Open Bill.`,
            );
            setSplitPaymentOverride({ orderCode: payCode, subtotalRp: payAmountRp });
            setActiveModal("bayar");
          }}
        />
      )}

      {activeModal === "discount" && (
        <PosDiscountPinModal
          isOpen
          onClose={() => setActiveModal(null)}
          orderCode={currentOrderCode}
          subtotalRp={orderItems.length > 0 ? currentSubtotalRp : 480000}
          onApplyDiscount={({ discountPercentEquivalent, reason }) => {
            setDiscountPercent(discountPercentEquivalent);
            toast.success(
              `Diskon ${discountPercentEquivalent}% berhasil diterapkan (${reason.replace(/^Alasan:\s*/i, "")}).`,
            );
          }}
        />
      )}

      {activeModal === "bayar" && (
        <PosPaymentModal
          isOpen
          onClose={() => {
            setActiveModal(null);
            setSplitPaymentOverride(null);
          }}
          orderCode={splitPaymentOverride?.orderCode || "#JM-8492"}
          tableLabel={`${currentTableShort} · ${fulfilment}`}
          guestInfo={
            guestName === "Walk-in guest"
              ? `Bpk. Hendra · ${guestCount} Tamu`
              : `${guestName} · ${guestCount} Tamu`
          }
          itemCount={orderItems.length > 0 ? orderItems.reduce((s, i) => s + i.qty, 0) : 7}
          subtotalRp={
            splitPaymentOverride
              ? splitPaymentOverride.subtotalRp
              : orderItems.length > 0
                ? currentSubtotalRp
                : 640000
          }
          discountPercent={splitPaymentOverride ? 0 : discountPercent > 0 ? discountPercent : 10}
          onOpenSplitBill={() => setActiveModal("split")}
          onConfirmPaid={({ method, totalPaidRp, changeRp }) => {
            setOrderItems([]);
            setDiscountPercent(0);
            setSplitPaymentOverride(null);
            toast.success(
              `Pembayaran ${method.toUpperCase()} Rp ${totalPaidRp.toLocaleString("id-ID")} Lunas!${
                changeRp > 0 ? ` Kembalian: Rp ${changeRp.toLocaleString("id-ID")}` : ""
              }`,
            );
          }}
        />
      )}

      {activeModal === "quick-view" && (
        <PosQuickViewOrderDrawer
          isOpen
          onClose={() => setActiveModal(null)}
          orderCode="#JM-8492"
          tableLabel={`${currentTableShort} · ${fulfilment}`}
          tableShort={currentTableShort}
          onEditInOrderBuilder={() => {
            if (orderItems.length === 0) {
              setOrderItems([...DEMO_ORDER_ITEMS]);
            }
            toast.info("Order dimuat ke Order Builder untuk diedit.");
          }}
          onPayNow={() => setActiveModal("bayar")}
          onPrintBill={() => toast.success("Perintah cetak Guest Check dikirim ke Printer Kasir.")}
          onVoidOrder={() =>
            toast.warning("Otorisasi PIN Manager diperlukan untuk Void transaksi #JM-8492.")
          }
        />
      )}
    </div>
  );
}
