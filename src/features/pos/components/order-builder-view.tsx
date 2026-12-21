"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { MotionConfig } from "motion/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { fetchMenus } from "@/features/admin/menu/api";
import { fetchOperationalSettings } from "@/features/admin/settings/api";
import { authService } from "@/features/auth/api";
import { useSession } from "@/features/auth/hooks";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { useUiStore } from "@/stores/ui-store";
import {
  addOrderItems,
  applyOrderDiscount,
  createOrder,
  fetchOrderDetail,
  fetchPosTables,
  fetchTableSummary,
  mapDiningTableToFloorTable,
  mapMenuDtosToCatalogDishes,
} from "../api";
import { PosWindowTitleBar } from "./pos-window-title-bar";
import type { FulfilmentType } from "./pos-ui-kit";
import type { CatalogDish, FloorTable, OrderItem } from "../types";
import { PosHoldOrderModal } from "./modals/pos-hold-order-modal";
import { PosSplitBillModal } from "./modals/pos-split-bill-modal";
import { PosDiscountPinModal } from "./modals/pos-discount-pin-modal";
import { PosPaymentModal } from "./modals/pos-payment-modal";
import { PosQuickViewOrderDrawer } from "./modals/pos-quick-view-order-drawer";
import { OrderCatalogPanel } from "./order-catalog-panel";
import { OrderCartDock } from "./order-cart-dock";
import { computeOrderTotals, type PosActiveModal } from "../utils/order-calculations";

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
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [activeModal, setActiveModal] = useState<PosActiveModal>(initialModal);
  const [splitPaymentOverride, setSplitPaymentOverride] = useState<{
    orderCode: string;
    subtotalRp: number;
  } | null>(null);

  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [fulfilment, setFulfilment] = useState<FulfilmentType>(
    initialMode === "Dine In" ? "Dine In" : "Dine In",
  );
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [guestName, setGuestName] = useState("Walk-in guest");
  const [pickupContact, setPickupContact] = useState("Guest · no name");
  const [deliveryAddress, setDeliveryAddress] = useState("No address yet");
  const [guestCount, setGuestCount] = useState<number>(2);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [discountReason, setDiscountReason] = useState("");
  const [discountStepUpToken, setDiscountStepUpToken] = useState<string | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const { role } = useSession();
  const isSupervisorOrAdmin = role === "supervisor" || role === "admin";

  const numericParamId =
    initialTableId && /^\d+$/.test(initialTableId) ? Number(initialTableId) : null;

  const existingOrderQuery = useQuery({
    queryKey: queryKeys.orders.detail(numericParamId ?? "none"),
    queryFn: () => fetchOrderDetail(numericParamId!),
    enabled: isAddingToExistingOrder && numericParamId !== null,
  });

  const menusQuery = useQuery({
    queryKey: queryKeys.menu.list(),
    queryFn: fetchMenus,
  });

  const tablesQuery = useQuery({
    queryKey: queryKeys.tables.list(),
    queryFn: fetchPosTables,
  });

  const operationalQuery = useQuery({
    queryKey: queryKeys.settings.operational(),
    queryFn: fetchOperationalSettings,
    enabled: role === "admin",
  });

  const selectedTableDto = useMemo(() => {
    const rawTables = tablesQuery.data ?? [];
    if (existingOrderQuery.data?.dining_table_id) {
      return (
        rawTables.find((t) => t.id === existingOrderQuery.data?.dining_table_id) ?? rawTables[0]
      );
    }
    if (initialTableId) {
      const normalized = initialTableId.toLowerCase();
      const matched = rawTables.find(
        (t) =>
          String(t.id) === initialTableId ||
          t.code.toLowerCase() === normalized ||
          `t-${t.code.toLowerCase()}` === normalized,
      );
      if (matched) return matched;
    }
    return rawTables[0] ?? null;
  }, [tablesQuery.data, existingOrderQuery.data, initialTableId]);

  const tableSummaryQuery = useQuery({
    queryKey: queryKeys.tables.summary(selectedTableDto?.id ?? "none"),
    queryFn: () => fetchTableSummary(selectedTableDto!.id),
    enabled: Boolean(selectedTableDto?.id),
  });

  const activeSessionOrder =
    existingOrderQuery.data ?? tableSummaryQuery.data?.active_session ?? null;

  const selectedTable = useMemo<FloorTable | null>(() => {
    if (!selectedTableDto) return null;
    return mapDiningTableToFloorTable(selectedTableDto, {
      index: 0,
      activeOrder: activeSessionOrder,
    });
  }, [selectedTableDto, activeSessionOrder]);

  const catalogDishes = useMemo(
    () => mapMenuDtosToCatalogDishes(menusQuery.data ?? []),
    [menusQuery.data],
  );

  const dynamicCategories = useMemo(() => {
    const cats = new Set<string>(["All"]);
    for (const dish of catalogDishes) {
      if (dish.displayCategory) cats.add(dish.displayCategory);
    }
    return Array.from(cats);
  }, [catalogDishes]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredDishes = useMemo(() => {
    return catalogDishes.filter((dish) => {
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
          dish.displayCategory.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCat && matchQuery;
    });
  }, [catalogDishes, activeCategory, searchQuery]);

  const totals = useMemo(
    () =>
      computeOrderTotals({
        items: orderItems,
        discountPercent,
        fulfilment,
        serviceChargePercent: operationalQuery.data?.service_charge_percent ?? 0,
        taxPercent: operationalQuery.data?.tax_percent ?? 0,
      }),
    [orderItems, discountPercent, fulfilment, operationalQuery.data],
  );

  const submitOrderMutation = useMutation({
    mutationFn: async () => {
      if (!selectedTableDto) {
        throw new Error("Pilih meja terlebih dahulu sebelum mengirim pesanan.");
      }

      const itemsPayload = orderItems.map((item) => ({
        menu_id: item.menuId ?? Number(item.id),
        quantity: item.qty,
        notes: item.notes ?? null,
      }));

      const savedOrder = activeSessionOrder?.id
        ? await addOrderItems(activeSessionOrder.id, itemsPayload)
        : await createOrder({
            dining_table_id: selectedTableDto.id,
            notes: guestName !== "Walk-in guest" ? guestName : null,
            items: itemsPayload,
          });

      if (discountPercent > 0 && totals.discountAmount > 0) {
        await applyOrderDiscount({
          order_id: savedOrder.id,
          discount_amount: totals.discountAmount,
          reason: discountReason || `Diskon ${discountPercent}% dari Order Builder`,
          step_up_token: discountStepUpToken ?? undefined,
        });
      }

      return savedOrder;
    },
    onSuccess: async (savedOrder) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
      ]);
      setOrderItems([]);
      setDiscountPercent(0);
      setDiscountReason("");
      setDiscountStepUpToken(null);
      toast.success(`Pesanan ${savedOrder.code} dikirim ke Dapur & Bar.`);
      router.push(`/pos/order/${savedOrder.id}` as Route);
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  function handleAddDish(dish: CatalogDish) {
    setOrderItems((prev) => {
      const existing = prev.find((item) => String(item.menuId) === dish.id);
      if (existing) {
        return prev.map((item) =>
          item.id === existing.id ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      const newItem: OrderItem = {
        id: `draft-${dish.id}-${Date.now()}`,
        menuId: Number(dish.id),
        name: dish.name,
        category: dish.category === "Beverages" ? "drink" : "food",
        price: dish.price,
        qty: 1,
        thumbnail: dish.imageUrl,
        status: "PENDING",
      };
      return [...prev, newItem];
    });
    toast.success(`${dish.name} ditambahkan ke keranjang.`);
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

  const currentOrderCode = activeSessionOrder?.code ?? "DRAFT-NEW";
  const currentTableDisplay = `Table ${selectedTable?.number ?? "-"}`;
  const currentTableShort = `Meja ${selectedTable?.number ?? "-"}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-full w-full overflow-hidden bg-white font-sans antialiased select-none dark:bg-zinc-950">
        <div className="flex flex-1 flex-col overflow-hidden bg-white dark:bg-zinc-950">
          <PosWindowTitleBar
            title={
              isAddingToExistingOrder
                ? `Tambah item · ${currentTableShort}`
                : `New order · ${currentTableShort}`
            }
            isSidebarOpen={sidebarOpen}
            onOpenSidebar={() => setSidebarOpen(true)}
          />

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
            <OrderCatalogPanel
              searchInputRef={searchInputRef}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onReset={() => {
                setSearchQuery("");
                setActiveCategory("All");
                searchInputRef.current?.blur();
              }}
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              categories={dynamicCategories}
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
              onSavePickupContact={setPickupContact}
              deliveryAddress={deliveryAddress}
              onSaveDeliveryAddress={setDeliveryAddress}
              orderItems={orderItems}
              onClearItems={() => setOrderItems([])}
              onFocusSearch={() => searchInputRef.current?.focus()}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={(id) => setOrderItems((prev) => prev.filter((item) => item.id !== id))}
              onSaveItemNote={(id, note) => {
                setOrderItems((prev) =>
                  prev.map((item) => (item.id === id ? { ...item, notes: note } : item)),
                );
                toast.success("Catatan dapur disimpan.");
              }}
              discountPercent={discountPercent}
              serviceChargePercent={operationalQuery.data?.service_charge_percent ?? 0}
              taxPercent={operationalQuery.data?.tax_percent ?? 0}
              totals={totals}
              activeModal={activeModal}
              onOpenModal={setActiveModal}
              onCharge={() => submitOrderMutation.mutate()}
              isSubmitting={submitOrderMutation.isPending}
              ctaLabel={
                isAddingToExistingOrder
                  ? `Tambah Item ke Order (Rp ${Math.round(totals.totalDue).toLocaleString("id-ID")})`
                  : `Kirim ke Dapur & Bar (Rp ${Math.round(totals.totalDue).toLocaleString("id-ID")})`
              }
            />
          </div>
        </div>

        {activeModal === "hold" && (
          <PosHoldOrderModal
            isOpen
            onClose={() => setActiveModal(null)}
            orderCode={currentOrderCode}
            tableName={currentTableDisplay}
            guestCount={guestCount}
            onConfirmHold={({ label, mode }) => {
              if (mode === "send-kds" && orderItems.length > 0) {
                submitOrderMutation.mutate();
              } else {
                toast.info(`Draft pesanan "${label}" ditahan di browser kasir.`);
              }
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
            totalBillRp={totals.totalDue}
            onConfirmSplit={({ payCode, payAmountRp }) => {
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
            subtotalRp={totals.subtotal}
            onApplyDiscount={async ({ discountPercentEquivalent, reason, pin }) => {
              let token: string | null = null;
              if (discountPercentEquivalent > 15 && !isSupervisorOrAdmin) {
                if (!pin || !/^\d{4,8}$/.test(pin)) {
                  throw new Error("Masukkan 4–8 digit PIN Supervisor/Admin.");
                }
                const verified = await authService.verifyPin({
                  pin,
                  permission: "orders.discount",
                });
                token = verified.step_up_token;
              }
              setDiscountStepUpToken(token);
              setDiscountReason(reason);
              setDiscountPercent(discountPercentEquivalent);
              toast.success(
                `Diskon ${discountPercentEquivalent}% diterapkan (${reason.replace(/^Alasan:\s*/i, "")}).`,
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
            orderCode={splitPaymentOverride?.orderCode || currentOrderCode}
            tableLabel={`${currentTableShort} · ${fulfilment}`}
            guestInfo={`${guestName} · ${guestCount} Tamu`}
            itemCount={orderItems.reduce((s, i) => s + i.qty, 0)}
            subtotalRp={splitPaymentOverride ? splitPaymentOverride.subtotalRp : totals.subtotal}
            discountPercent={splitPaymentOverride ? 0 : discountPercent}
            serviceChargePercent={operationalQuery.data?.service_charge_percent ?? 0}
            taxPercent={operationalQuery.data?.tax_percent ?? 0}
            roundingIncrement={operationalQuery.data?.rounding_increment ?? 0}
            onOpenSplitBill={() => setActiveModal("split")}
            onConfirmPaid={() => {
              setActiveModal(null);
              if (orderItems.length > 0) submitOrderMutation.mutate();
            }}
          />
        )}

        <PosQuickViewOrderDrawer
          isOpen={activeModal === "quick-view"}
          onClose={() => setActiveModal(null)}
          orderCode={currentOrderCode}
          tableLabel={currentTableDisplay}
          tableShort={selectedTable?.number ?? "-"}
          totalRp={totals.totalDue}
          cookingItems={orderItems.map((item) => ({
            label: `${item.qty}× ${item.name}`,
            priceRp: item.price * item.qty,
          }))}
          servedItems={[]}
          onEditInOrderBuilder={() => setActiveModal(null)}
          onPayNow={() => {
            if (activeSessionOrder?.id) {
              router.push(`/pos/bayar?orderId=${activeSessionOrder.id}` as `/pos/bayar`);
            } else {
              setActiveModal("bayar");
            }
          }}
        />
      </div>
    </MotionConfig>
  );
}
