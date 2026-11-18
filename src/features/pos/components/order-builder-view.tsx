"use client";

import { useState, useMemo, useRef, useEffect, Fragment } from "react";
import Image from "next/image";
import {
  Search,
  RotateCcw,
  LayoutGrid,
  List,
  Plus,
  UtensilsCrossed,
  Users,
  User,
  CreditCard,
  Pause,
  Split,
  Percent,
  FileText,
  Trash2,
  Phone,
  MapPin,
  UserCheck,
  Clock,
  ShoppingBag,
  Bike,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PosSidebarNavigation } from "./pos-sidebar-navigation";
import {
  FulfilmentSegmentedControl,
  type FulfilmentType,
  EmilStepper,
  KotAlertStrip,
} from "./pos-ui-kit";
import { INITIAL_TABLES, CATALOG_DISHES } from "../mock-data";
import type { CatalogDish, FloorTable, OrderItem } from "../types";
import { PosHoldOrderModal } from "./modals/pos-hold-order-modal";
import { PosSplitBillModal } from "./modals/pos-split-bill-modal";
import { PosDiscountPinModal } from "./modals/pos-discount-pin-modal";
import { PosPaymentModal } from "./modals/pos-payment-modal";
import { PosQuickViewOrderDrawer } from "./modals/pos-quick-view-order-drawer";

const CATEGORIES = ["All", "Mains", "Breads", "Rice", "Salad", "Desserts", "Beverages"];

// 4-Item Showcase Mock Data for Review & Demo Testing
const DEMO_ORDER_ITEMS: OrderItem[] = [
  {
    id: "ord-item-1",
    name: "Gulab Jamun",
    category: "dessert",
    price: 6.9,
    qty: 1,
    thumbnail:
      "https://images.unsplash.com/photo-1605197148560-6bdfd807656d?w=600&auto=format&fit=crop&q=80",
    status: "PENDING",
    modifiers: [{ name: "Warm · 2 pieces" }],
  },
  {
    id: "ord-item-2",
    name: "Garlic Naan",
    category: "food",
    price: 5.5,
    qty: 1,
    thumbnail:
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&auto=format&fit=crop&q=80",
    status: "PENDING",
    modifiers: [{ name: "Butter brushed" }],
  },
  {
    id: "ord-item-3",
    name: "Vegetable Pakoras",
    category: "food",
    price: 10.9,
    qty: 1,
    thumbnail:
      "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&auto=format&fit=crop&q=80",
    status: "PENDING",
    modifiers: [{ name: "6 pieces · Mint chutney" }],
  },
  {
    id: "ord-item-4",
    name: "Chicken Kadai",
    category: "food",
    price: 20.9,
    qty: 1,
    thumbnail:
      "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80",
    status: "PENDING",
    modifiers: [{ name: "Spicy wok curry" }],
  },
];

export type PosActiveModal = "hold" | "split" | "discount" | "bayar" | "quick-view" | null;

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

  // Active POS modal / drawer state
  const [activeModal, setActiveModal] = useState<PosActiveModal>(initialModal);
  const [splitPaymentOverride, setSplitPaymentOverride] = useState<{
    orderCode: string;
    subtotalRp: number;
  } | null>(null);

  // Left Sidebar state (Toggle between With Sidebar and Collapsed Sidebar)
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // View Mode: Grid (4 cols) or List
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Fulfilment mode: Dine In | Pickup | Delivery
  const [fulfilment, setFulfilment] = useState<FulfilmentType>(initialMode);

  // Table selection (for Dine In)
  const [selectedTableId] = useState<string | null>(initialTableId || "t-04");
  const selectedTable = useMemo<FloorTable | null>(() => {
    if (!selectedTableId) return null;
    return INITIAL_TABLES.find((t) => t.id === selectedTableId) || null;
  }, [selectedTableId]);

  // Active category filter
  const [activeCategory, setActiveCategory] = useState<string>("All");

  // Search query
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Walk-in guest details state
  const [guestName, setGuestName] = useState<string>("Walk-in guest");
  const [isEditingGuestDetails, setIsEditingGuestDetails] = useState<boolean>(false);
  const [guestDetailInput, setGuestDetailInput] = useState<string>("");

  // Pickup / Delivery Metadata states
  const [pickupContact, setPickupContact] = useState<string>("Guest · no name");
  const [isEditingPickupContact, setIsEditingPickupContact] = useState<boolean>(false);
  const [pickupContactInput, setPickupContactInput] = useState<string>("");
  const [pickupNote] = useState<string>("Customer arriving by car. Bag separately.");

  const [deliveryAddress, setDeliveryAddress] = useState<string>("No address yet");
  const [isEditingDeliveryAddress, setIsEditingDeliveryAddress] = useState<boolean>(false);
  const [deliveryAddressInput, setDeliveryAddressInput] = useState<string>("");
  const [deliveryNote] = useState<string>("Leave at reception. Call on arrival.");

  // Guest count for dine-in
  const [guestCount, setGuestCount] = useState<number>(selectedTable?.guestCount || 2);

  // Order Items in Cart:
  // Starts clean and empty ([]) for any new order session (Option A).
  // ONLY load existing orders if explicitly navigating via "Tambah Item" (isAddingToExistingOrder === true)
  const [orderItems, setOrderItems] = useState<OrderItem[]>(() => {
    if (isAddingToExistingOrder && selectedTable && selectedTable.orders.length > 0) {
      return [...selectedTable.orders];
    }
    return [];
  });

  // Handler to quickly populate 4-item demo showcase (optional demo utility)
  function _handleLoadDemoOrder() {
    setOrderItems([...DEMO_ORDER_ITEMS]);
    toast.success("Contoh pesanan demo (4 item) dimuat.");
  }

  // Note editing state
  const [editingNoteItemId, setEditingNoteItemId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState<string>("");

  // Discount state
  const [discountPercent, setDiscountPercent] = useState<number>(0);

  // Keyboard shortcut: Cmd+K / Ctrl+K to focus search, Cmd+B / Ctrl+B to toggle sidebar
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

  // Filtered dishes from Catalog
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

  // Fees & Financial calculations
  const subtotal = useMemo(() => {
    return orderItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  }, [orderItems]);

  const discountAmount = useMemo(() => {
    return (subtotal * discountPercent) / 100;
  }, [subtotal, discountPercent]);

  // Packaging fee (Pickup only: $0.80 when items exist)
  const packagingFee = useMemo(() => {
    if (subtotal === 0) return 0;
    if (fulfilment === "Pickup") return 0.8;
    return 0;
  }, [fulfilment, subtotal]);

  // Delivery fee (Delivery only: $3.50 when items exist)
  const deliveryFee = useMemo(() => {
    if (subtotal === 0) return 0;
    if (fulfilment === "Delivery") return 3.5;
    return 0;
  }, [fulfilment, subtotal]);

  // Service charge: 3% ($44.20 * 0.03 = $1.33) - Dine In only
  const serviceCharge = useMemo(() => {
    if (fulfilment !== "Dine In" || subtotal === 0) return 0;
    return (subtotal - discountAmount) * 0.03;
  }, [fulfilment, subtotal, discountAmount]);

  // Tax: 5% (Dine In: $2.21 | Pickup: $2.25 | Delivery: ($44.20 + $3.50) * 0.05 = $2.39)
  const tax = useMemo(() => {
    if (subtotal === 0) return 0;
    const taxableBase = subtotal - discountAmount + packagingFee + deliveryFee;
    return Math.round((taxableBase * 0.05 + Number.EPSILON) * 100) / 100;
  }, [subtotal, discountAmount, packagingFee, deliveryFee]);

  const totalDue = useMemo(() => {
    if (subtotal === 0) return 0;
    return (
      Math.round(
        (subtotal -
          discountAmount +
          serviceCharge +
          packagingFee +
          deliveryFee +
          tax +
          Number.EPSILON) *
          100,
      ) / 100
    );
  }, [subtotal, discountAmount, serviceCharge, packagingFee, deliveryFee, tax]);

  // Reset button handler
  function handleReset() {
    setSearchQuery("");
    setActiveCategory("All");
    searchInputRef.current?.blur();
    toast.info("Pencarian dan filter katalog di-reset.");
  }

  // Handlers for cart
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

  function handleRemoveItem(itemId: string) {
    setOrderItems((prev) => prev.filter((i) => i.id !== itemId));
    toast.info("Item dihapus dari pesanan.");
  }

  function handleOpenNote(item: OrderItem) {
    setEditingNoteItemId(item.id);
    setEditingNoteText(item.notes || "");
  }

  function handleSaveNote() {
    if (!editingNoteItemId) return;
    setOrderItems((prev) =>
      prev.map((item) =>
        item.id === editingNoteItemId ? { ...item, notes: editingNoteText.trim() } : item,
      ),
    );
    toast.success("Catatan dapur disimpan.");
    setEditingNoteItemId(null);
  }

  function handleSaveGuestDetails() {
    if (guestDetailInput.trim()) {
      setGuestName(guestDetailInput.trim());
      toast.success("Detail tamu diperbarui.");
    }
    setIsEditingGuestDetails(false);
  }

  function handleSavePickupContact() {
    if (pickupContactInput.trim()) {
      setPickupContact(pickupContactInput.trim());
      toast.success("Kontak pickup diperbarui.");
    }
    setIsEditingPickupContact(false);
  }

  function handleSaveDeliveryAddress() {
    if (deliveryAddressInput.trim()) {
      setDeliveryAddress(deliveryAddressInput.trim());
      toast.success("Alamat pengantaran diperbarui.");
    }
    setIsEditingDeliveryAddress(false);
  }

  const currentOrderCode =
    fulfilment === "Pickup" ? "#A-120" : fulfilment === "Delivery" ? "#A-119" : "#A-118";
  const currentTableDisplay = `Table ${selectedTable?.number || "T-04"}`;
  const currentTableShort = `Meja ${selectedTable?.number || "T-04"}`;
  const currentSubtotalRp = subtotal > 0 ? Math.round(subtotal * 10000) : 640000;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white font-sans antialiased select-none dark:bg-zinc-950">
      {/* 1. Left Fixed Navigation Sidebar (Collapsible 240px <-> 0px) */}
      <PosSidebarNavigation
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeItem="pos"
      />

      {/* 2. Main Work Area: Food Catalog (Center) + Current Order Dock (Right) */}
      <div className="flex flex-1 flex-col overflow-hidden bg-white dark:bg-zinc-950">
        {/* Top Header Bar (Window Title Bar 52px) */}
        <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-[#F1F5F9] px-5 select-none dark:border-zinc-800">
          {/* Left: Sidebar Toggle + Divider + Breadcrumb */}
          <div className="flex items-center gap-3">
            {/* Sidebar toggle button (JaMeja Logo Button) */}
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

            {/* Vertical Divider */}
            <div className="h-3.5 w-px bg-[#E4E4E7] dark:bg-zinc-800" />

            <span className="text-[13px] font-normal text-[#71717A] dark:text-zinc-400">
              New order · Counter
            </span>
          </div>

          {/* Right: Circular Profile Avatar (26px) */}
          <div className="relative size-[26px] shrink-0 overflow-hidden rounded-full border border-[#E4E4E7] shadow-2xs dark:border-zinc-700">
            <Image
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
              alt="Staff Avatar"
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        </header>

        {/* Catalog Body + Current Order Dock */}
        <div className="flex flex-1 overflow-hidden">
          {/* CENTER: Food Catalog (70% Width) */}
          <div className="flex flex-1 flex-col overflow-hidden p-6 pr-5">
            {/* Search Input Bar + Reset Button */}
            <div className="flex items-center gap-3">
              <div className="relative flex flex-1 items-center">
                <Search className="pointer-events-none absolute left-3.5 size-4 text-[#71717A]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dishes, drinks or modifiers"
                  className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white pr-14 pl-10 text-xs text-[#09090B] shadow-2xs outline-hidden placeholder:text-[#A1A1AA] focus:border-[#71717A] focus:ring-1 focus:ring-[#71717A] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                />
                {/* ⌘ K Keyboard Shortcut Badge */}
                <kbd className="pointer-events-none absolute right-3 rounded-[6px] border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-sans text-[10.5px] font-medium text-[#71717A] shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                  ⌘ K
                </kbd>
              </div>

              {/* Reset Button */}
              <button
                type="button"
                onClick={handleReset}
                className="flex h-10 items-center gap-1.5 rounded-xl border border-transparent px-3 text-xs font-semibold text-[#71717A] transition hover:bg-[#F4F4F5] hover:text-[#09090B] active:scale-95 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <RotateCcw className="size-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Category Filter Chips (All, Mains, Breads, Rice, Salad, Desserts, Beverages) */}
            <div className="mt-4 flex flex-wrap items-center gap-1.5 select-none">
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory.toLowerCase() === cat.toLowerCase();
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                      isActive
                        ? "bg-[#09090B] font-semibold text-white shadow-2xs dark:bg-zinc-100 dark:text-zinc-900"
                        : "text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B] dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Subheader: All dishes [12] + View Mode Toggle [Grid | List] */}
            <div className="mt-5 mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-[#09090B] dark:text-zinc-100">
                  All dishes
                </h3>
                <span className="rounded-md bg-[#F4F4F5] px-2 py-0.5 text-xs font-semibold text-[#71717A] tabular-nums dark:bg-zinc-800 dark:text-zinc-300">
                  {filteredDishes.length}
                </span>
              </div>

              {/* View Mode Toggle Segmented Control (Matching Figcraft node 17179871806) */}
              <div className="flex items-center rounded-[8px] bg-[#F4F4F5] p-[3px] shadow-2xs dark:bg-zinc-800">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  title="Grid View"
                  className={`flex size-6.5 items-center justify-center rounded-[6px] transition ${
                    viewMode === "grid"
                      ? "bg-white text-[#09090B] shadow-2xs dark:bg-zinc-900 dark:text-zinc-100"
                      : "text-[#71717A] hover:text-[#09090B] dark:text-zinc-400 dark:hover:text-zinc-200"
                  }`}
                >
                  <LayoutGrid className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  title="List View"
                  className={`flex size-6.5 items-center justify-center rounded-[6px] transition ${
                    viewMode === "list"
                      ? "bg-white text-[#09090B] shadow-2xs dark:bg-zinc-900 dark:text-zinc-100"
                      : "text-[#71717A] hover:text-[#09090B] dark:text-zinc-400 dark:hover:text-zinc-200"
                  }`}
                >
                  <List className="size-3.5" />
                </button>
              </div>
            </div>

            {/* Dishes Catalog Area */}
            <div className="flex-1 overflow-y-auto pr-1">
              {filteredDishes.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center text-center">
                  <UtensilsCrossed className="size-10 text-zinc-300" />
                  <p className="mt-3 text-sm font-semibold text-[#09090B] dark:text-zinc-200">
                    Tidak ada hidangan yang cocok
                  </p>
                  <p className="mt-1 text-xs text-[#71717A]">
                    Coba ganti kata kunci pencarian atau kategori.
                  </p>
                </div>
              ) : viewMode === "grid" ? (
                /* 4-Columns Grid (Matching Figcraft node 17179871821 & Image 2) */
                <div className="grid grid-cols-4 gap-3.5 pb-4">
                  {filteredDishes.map((dish) => (
                    <div
                      key={dish.id}
                      onClick={() => handleAddDish(dish)}
                      className="group relative flex h-[240px] cursor-pointer flex-col overflow-hidden rounded-[12px] border border-[#E4E4E7] bg-white shadow-2xs transition-all hover:border-[#CBD5E1] hover:shadow-xs active:scale-[0.99] dark:border-zinc-800 dark:bg-card"
                    >
                      {/* Top Image: 178px Height */}
                      <div className="relative h-[178px] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                        <Image
                          src={dish.imageUrl}
                          alt={dish.name}
                          fill
                          unoptimized
                          className="object-cover transition-transform duration-200 group-hover:scale-105"
                          sizes="(max-width: 1200px) 25vw, 220px"
                        />

                        {/* Popular Badge */}
                        {dish.isPopular && (
                          <div className="absolute top-2.5 left-2.5 z-10">
                            {dish.name === "Butter Chicken" ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-[#FEF9C3] px-2 py-0.5 text-[10px] font-semibold text-[#92400E] shadow-2xs">
                                <span className="size-1.5 rounded-full bg-amber-500" />
                                Popular
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-[4px] bg-[#020202] px-2 py-0.5 text-[9.5px] font-semibold tracking-wide text-white uppercase shadow-xs">
                                POPULAR
                              </span>
                            )}
                          </div>
                        )}

                        {/* Quick Add Button (+) on Photo Bottom Right */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddDish(dish);
                          }}
                          className="absolute right-2.5 bottom-2.5 z-10 flex size-[30px] items-center justify-center rounded-[8px] border border-[#E4E4E7] bg-white text-[#09090B] shadow-sm transition hover:scale-105 active:scale-95 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                          title={`Tambah ${dish.name}`}
                        >
                          <Plus className="size-3.5 stroke-[2.5]" />
                        </button>
                      </div>

                      {/* Bottom Footer: 62px Height */}
                      <div className="flex h-[62px] flex-col justify-between p-3 pt-2.5">
                        <h4 className="truncate text-sm font-semibold text-[#09090B] dark:text-zinc-100">
                          {dish.name}
                        </h4>

                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[11.5px] text-[#71717A] dark:text-zinc-400">
                            {dish.displayCategory || dish.category} · {dish.prepTime}
                          </span>
                          <span className="text-sm font-semibold text-[#09090B] tabular-nums dark:text-zinc-100">
                            ${dish.price.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* 2-Column List Layout (Matching Figcraft node 17179887648 & Image 1) */
                <div className="grid grid-cols-2 gap-3.5 pb-4">
                  {filteredDishes.map((dish) => (
                    <div
                      key={dish.id}
                      onClick={() => handleAddDish(dish)}
                      className="group relative flex h-[76px] cursor-pointer items-center justify-between rounded-[12px] border border-[#E4E4E7] bg-white p-2 pr-3 transition hover:border-[#CBD5E1] hover:shadow-xs active:scale-[0.99] dark:border-zinc-800 dark:bg-card"
                    >
                      {/* Left Block: Thumbnail + Details */}
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative size-[60px] shrink-0 overflow-hidden rounded-[8px] bg-zinc-100 dark:bg-zinc-800">
                          <Image
                            src={dish.imageUrl}
                            alt={dish.name}
                            fill
                            unoptimized
                            className="object-cover"
                            sizes="60px"
                          />
                        </div>
                        <div className="flex min-w-0 flex-col gap-1">
                          <div className="flex items-center gap-1.5">
                            <h4 className="truncate text-sm font-semibold text-[#09090B] dark:text-zinc-100">
                              {dish.name}
                            </h4>
                            {dish.isPopular && (
                              <span className="inline-flex shrink-0 items-center rounded-[4px] bg-[#09090B] px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-white uppercase">
                                POPULAR
                              </span>
                            )}
                          </div>
                          <span className="text-[11.5px] text-[#71717A] dark:text-zinc-400">
                            {dish.displayCategory || dish.category} · {dish.prepTime}
                          </span>
                        </div>
                      </div>

                      {/* Right Action: Price + Quick Add Button */}
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="text-sm font-semibold text-[#09090B] tabular-nums dark:text-zinc-100">
                          ${dish.price.toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddDish(dish);
                          }}
                          className="flex size-8 items-center justify-center rounded-[8px] border border-[#E4E4E7] bg-white text-[#09090B] shadow-2xs transition hover:scale-105 hover:bg-[#F4F4F5] active:scale-95 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                          title={`Tambah ${dish.name}`}
                        >
                          <Plus className="size-3.5 stroke-[2]" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Current Order Dock (398px Fixed Width) */}
          <aside className="flex w-[398px] shrink-0 flex-col border-l border-[#E5E7EB] bg-white select-none dark:border-zinc-800 dark:bg-zinc-950">
            {/* 1. Header: Current order & Badge */}
            <div className="border-b border-[#F1F5F9] p-4 pb-3 dark:border-zinc-800">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-semibold text-[#09090B] dark:text-zinc-100">
                  Current order
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveModal("quick-view")}
                  title="Lihat Quick-View Order Drawer"
                  className="cursor-pointer rounded-md bg-[#F4F4F5] px-2 py-0.5 text-xs font-semibold text-[#71717A] transition hover:bg-[#EFF6FF] hover:text-[#2563EB] dark:bg-zinc-800 dark:text-zinc-300"
                >
                  {currentOrderCode}
                </button>
              </div>

              {/* Fulfilment Segmented Control (Dine In | Pickup | Delivery) */}
              <FulfilmentSegmentedControl
                value={fulfilment}
                onChange={(val) => {
                  setFulfilment(val);
                  toast.info(`Mode fulfilment diubah ke ${val}.`);
                }}
              />

              {/* Line 1: Table & Server / Pickup Metadata / Delivery Metadata */}
              <div className="mt-3 flex items-center gap-3 text-xs text-[#71717A] dark:text-zinc-300">
                {fulfilment === "Dine In" && (
                  <>
                    <span className="inline-flex items-center gap-1 font-medium">
                      <UtensilsCrossed className="size-3.5 text-[#71717A]" />
                      <span>Table {selectedTable?.number || "T-04"}</span>
                    </span>

                    <span className="inline-flex items-center gap-1 font-medium">
                      <Users className="size-3.5 text-[#71717A]" />
                      <button
                        type="button"
                        onClick={() => setGuestCount((g) => (g > 1 ? g - 1 : 1))}
                        className="text-zinc-400 hover:text-zinc-800"
                      >
                        -
                      </button>
                      <span>{guestCount} guests</span>
                      <button
                        type="button"
                        onClick={() => setGuestCount((g) => g + 1)}
                        className="text-zinc-400 hover:text-zinc-800"
                      >
                        +
                      </button>
                    </span>

                    <span className="inline-flex items-center gap-1 font-medium">
                      <User className="size-3.5 text-[#71717A]" />
                      <span>{selectedTable?.serverName || "Ana R."}</span>
                    </span>
                  </>
                )}

                {fulfilment === "Pickup" && (
                  <>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Clock className="size-3.5 text-[#71717A]" />
                      <span>Ready in 15 min</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <ShoppingBag className="size-3.5 text-[#71717A]" />
                      <span>Counter pickup</span>
                    </span>
                  </>
                )}

                {fulfilment === "Delivery" && (
                  <>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Clock className="size-3.5 text-[#71717A]" />
                      <span>Ready in 15 min</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Bike className="size-3.5 text-[#71717A]" />
                      <span>Kurir · ETA 25 mnt</span>
                    </span>
                  </>
                )}
              </div>

              {/* Line 2: Walk-in guest / Pickup Contact / Delivery Address */}
              {fulfilment === "Dine In" && (
                <div className="mt-2.5 flex items-center justify-between border-t border-[#F1F5F9] pt-2 text-xs dark:border-zinc-800/80">
                  <div className="flex items-center gap-1.5 text-[#71717A] dark:text-zinc-400">
                    <UserCheck className="size-3.5" />
                    <span className="font-medium">{guestName}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsEditingGuestDetails((prev) => !prev)}
                    className="font-medium text-blue-600 transition hover:underline dark:text-blue-400"
                  >
                    {isEditingGuestDetails ? "Tutup" : "Add details"}
                  </button>
                </div>
              )}

              {fulfilment === "Pickup" && (
                <div className="mt-2.5 flex items-center justify-between border-t border-[#F1F5F9] pt-2 text-xs dark:border-zinc-800/80">
                  <div className="flex items-center gap-1.5 text-[#71717A] dark:text-zinc-400">
                    <Phone className="size-3.5" />
                    <span className="font-medium">{pickupContact}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsEditingPickupContact((prev) => !prev)}
                    className="font-medium text-blue-600 transition hover:underline dark:text-blue-400"
                  >
                    {isEditingPickupContact ? "Tutup" : "Add contact"}
                  </button>
                </div>
              )}

              {fulfilment === "Delivery" && (
                <div className="mt-2.5 flex items-center justify-between border-t border-[#F1F5F9] pt-2 text-xs dark:border-zinc-800/80">
                  <div className="flex items-center gap-1.5 text-[#71717A] dark:text-zinc-400">
                    <MapPin className="size-3.5" />
                    <span className="font-medium">{deliveryAddress}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsEditingDeliveryAddress((prev) => !prev)}
                    className="font-medium text-blue-600 transition hover:underline dark:text-blue-400"
                  >
                    {isEditingDeliveryAddress ? "Tutup" : "Add address"}
                  </button>
                </div>
              )}

              {/* Guest Detail Inline Drawer */}
              {isEditingGuestDetails && (
                <div className="mt-2 rounded-lg border border-[#E4E4E7] bg-[#F8FAFC] p-2 dark:border-zinc-800 dark:bg-zinc-900">
                  <input
                    type="text"
                    value={guestDetailInput}
                    onChange={(e) => setGuestDetailInput(e.target.value)}
                    placeholder="Nama / Nomor HP tamu / VIP ID"
                    className="h-7 w-full rounded border border-[#E4E4E7] bg-white px-2 text-xs text-[#09090B] dark:border-zinc-700 dark:bg-card dark:text-zinc-100"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveGuestDetails();
                    }}
                  />
                  <div className="mt-1.5 flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsEditingGuestDetails(false)}
                      className="px-2 py-0.5 text-[11px] text-[#71717A]"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveGuestDetails}
                      className="rounded bg-[#09090B] px-2 py-0.5 text-[11px] font-semibold text-white"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              )}

              {/* Pickup Contact Inline Drawer */}
              {isEditingPickupContact && (
                <div className="mt-2 rounded-lg border border-[#E4E4E7] bg-[#F8FAFC] p-2 dark:border-zinc-800 dark:bg-zinc-900">
                  <input
                    type="text"
                    value={pickupContactInput}
                    onChange={(e) => setPickupContactInput(e.target.value)}
                    placeholder="Nama & Nomor HP Pemesan (misal John Doe · 0812...)"
                    className="h-7 w-full rounded border border-[#E4E4E7] bg-white px-2 text-xs text-[#09090B] dark:border-zinc-700 dark:bg-card dark:text-zinc-100"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSavePickupContact();
                    }}
                  />
                  <div className="mt-1.5 flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsEditingPickupContact(false)}
                      className="px-2 py-0.5 text-[11px] text-[#71717A]"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleSavePickupContact}
                      className="rounded bg-[#09090B] px-2 py-0.5 text-[11px] font-semibold text-white"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              )}

              {/* Delivery Address Inline Drawer */}
              {isEditingDeliveryAddress && (
                <div className="mt-2 rounded-lg border border-[#E4E4E7] bg-[#F8FAFC] p-2 dark:border-zinc-800 dark:bg-zinc-900">
                  <input
                    type="text"
                    value={deliveryAddressInput}
                    onChange={(e) => setDeliveryAddressInput(e.target.value)}
                    placeholder="Alamat pengantaran lengkap (misal Jl. Senopati No. 42)"
                    className="h-7 w-full rounded border border-[#E4E4E7] bg-white px-2 text-xs text-[#09090B] dark:border-zinc-700 dark:bg-card dark:text-zinc-100"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveDeliveryAddress();
                    }}
                  />
                  <div className="mt-1.5 flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsEditingDeliveryAddress(false)}
                      className="px-2 py-0.5 text-[11px] text-[#71717A]"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveDeliveryAddress}
                      className="rounded bg-[#09090B] px-2 py-0.5 text-[11px] font-semibold text-white"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 2. KOT Alert Strip */}
            <div className="px-4 pt-3 pb-1">
              <KotAlertStrip
                hint={fulfilment === "Dine In" ? "Prints on charge" : "Prints on send"}
              />
            </div>

            {/* 3. Items Subheader: 'X items' · 'Kosongkan' · '+ Add item' */}
            <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#F1F5F9] px-4 dark:border-zinc-800">
              <span className="text-xs font-semibold text-[#71717A] dark:text-zinc-400">
                {orderItems.length} items
              </span>

              <div className="flex items-center gap-1.5">
                {orderItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setOrderItems([]);
                      toast.info("Daftar pesanan dikosongkan.");
                    }}
                    className="h-7 px-2 text-[11px] font-medium text-[#71717A] transition hover:text-rose-600"
                  >
                    Kosongkan
                  </button>
                )}

                <Button
                  type="button"
                  variant="outline"
                  size="micro"
                  onClick={() => {
                    searchInputRef.current?.focus();
                    toast.info("Pilih hidangan dari katalog menu di sebelah kiri.");
                  }}
                  className="h-7 gap-1 rounded-lg border-[#E4E4E7] bg-white px-2.5 text-xs font-semibold text-[#09090B] shadow-2xs hover:bg-[#F4F4F5] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                >
                  <Plus className="size-3.5" />
                  <span>Add item</span>
                </Button>
              </div>
            </div>

            {/* 4. Items List Container */}
            <div className="flex-1 overflow-y-auto px-4 py-2">
              {orderItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-4 py-8 text-center select-none">
                  {/* Cat Chef Halo & Mascot (Matching Figcraft node 17179887580) */}
                  <div className="relative flex size-[140px] items-center justify-center">
                    <Image
                      src="/images/cat-chef-pointing.png"
                      alt="Pesanan Masih Kosong"
                      width={145}
                      height={145}
                      priority
                      className="size-[145px] object-contain select-none"
                    />
                  </div>

                  {/* Title & Description matching Figcraft node 17179887582 */}
                  <h4 className="mt-4 text-base font-semibold text-[#09090B] dark:text-zinc-100">
                    Pesanan Masih Kosong
                  </h4>
                  <p className="mt-1.5 max-w-[320px] text-[12.5px] leading-relaxed text-[#71717A] dark:text-zinc-400">
                    Pilih hidangan pada katalog menu di sebelah kiri atau klik &apos;+ Add
                    item&apos; untuk mulai mencatat pesanan meja ini.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {orderItems.map((item, idx) => (
                    <Fragment key={item.id}>
                      <div className="group relative flex flex-col rounded-[12px] border border-[#E4E4E7] bg-white p-3 shadow-2xs transition-all hover:border-[#CBD5E1] dark:border-zinc-800 dark:bg-zinc-900">
                        {/* Main Item Row */}
                        <div className="flex items-start gap-3">
                          {/* Thumbnail: 64x64px */}
                          <div className="relative size-16 shrink-0 overflow-hidden rounded-[12px] border border-black/5 bg-muted dark:border-zinc-800">
                            <Image
                              src={item.thumbnail}
                              alt={item.name}
                              fill
                              unoptimized
                              className="object-cover"
                              sizes="64px"
                            />
                          </div>

                          {/* Middle Details: Name, Price, Modifiers (Vertical Stack) */}
                          <div className="min-w-0 flex-1 py-0.5">
                            <h4 className="truncate text-xs font-bold text-[#09090B] dark:text-zinc-100">
                              {item.name}
                            </h4>
                            <p className="mt-0.5 text-xs font-bold text-[#09090B] tabular-nums dark:text-zinc-100">
                              ${(item.price * item.qty).toFixed(2)}
                            </p>

                            {/* Modifiers */}
                            {item.modifiers && item.modifiers.length > 0 && (
                              <p className="mt-0.5 text-[11px] text-[#71717A] dark:text-zinc-400">
                                {item.modifiers.map((m) => m.name).join(" · ")}
                              </p>
                            )}

                            {/* Item Note Display */}
                            {item.notes && (
                              <p className="mt-1 text-[10.5px] text-amber-700 italic dark:text-amber-400">
                                &ldquo;{item.notes}&rdquo;
                              </p>
                            )}
                          </div>

                          {/* Right: + Add note (top) & EmilStepper (bottom) */}
                          <div className="flex shrink-0 flex-col items-end justify-between self-stretch py-0.5">
                            <button
                              type="button"
                              onClick={() => handleOpenNote(item)}
                              className="text-xs font-medium text-blue-600 transition hover:text-blue-700 hover:underline dark:text-blue-400"
                            >
                              {item.notes ? "Edit note" : "+ Add note"}
                            </button>

                            <div className="mt-auto flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(item.id)}
                                className="text-zinc-400 opacity-0 transition group-hover:opacity-100 hover:text-rose-600"
                                title="Hapus item"
                              >
                                <Trash2 className="size-3.5" />
                              </button>

                              <EmilStepper
                                qty={item.qty}
                                onIncrease={() => handleUpdateQty(item.id, 1)}
                                onDecrease={() => handleUpdateQty(item.id, -1)}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Inline Note Box (Expands directly under this item) */}
                        {editingNoteItemId === item.id && (
                          <div className="mt-2.5 rounded-lg border border-[#E4E4E7] bg-[#F8FAFC] p-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950">
                            <div className="flex items-center gap-1.5 font-semibold text-[#09090B] dark:text-zinc-100">
                              <FileText className="size-3 text-[#71717A]" />
                              <span>Kitchen Note</span>
                            </div>
                            <input
                              type="text"
                              value={editingNoteText}
                              onChange={(e) => setEditingNoteText(e.target.value)}
                              placeholder="e.g. Extra spicy, less oil, separate sauce"
                              className="mt-1.5 h-7.5 w-full rounded border border-[#E4E4E7] bg-white px-2.5 text-xs text-[#09090B] shadow-2xs dark:border-zinc-700 dark:bg-card dark:text-zinc-100"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSaveNote();
                              }}
                            />
                            <div className="mt-2 flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingNoteItemId(null)}
                                className="px-2 py-0.5 text-xs text-[#71717A] hover:text-[#09090B]"
                              >
                                Batal
                              </button>
                              <button
                                type="button"
                                onClick={handleSaveNote}
                                className="rounded bg-[#09090B] px-2.5 py-0.5 text-xs font-semibold text-white shadow-xs hover:bg-black/90"
                              >
                                Simpan
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Standalone Pickup Note Card (Matching FigCraft Pickup frame right after item 3: Vegetable Pakoras) */}
                      {fulfilment === "Pickup" && idx === 2 && (
                        <div className="rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs shadow-2xs dark:border-zinc-800 dark:bg-zinc-900/60">
                          <div className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-wider text-[#71717A] uppercase">
                            <FileText className="size-3.5 text-[#71717A]" />
                            <span>PICKUP NOTE</span>
                          </div>
                          <p className="mt-1 text-xs font-medium text-[#09090B] dark:text-zinc-200">
                            {pickupNote}
                          </p>
                        </div>
                      )}

                      {/* Standalone Delivery Note Card (Matching FigCraft Delivery frame right after item 3: Vegetable Pakoras) */}
                      {fulfilment === "Delivery" && idx === 2 && (
                        <div className="rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs shadow-2xs dark:border-zinc-800 dark:bg-zinc-900/60">
                          <div className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-wider text-[#71717A] uppercase">
                            <FileText className="size-3.5 text-[#71717A]" />
                            <span>DELIVERY NOTE</span>
                          </div>
                          <p className="mt-1 text-xs font-medium text-[#09090B] dark:text-zinc-200">
                            {deliveryNote}
                          </p>
                        </div>
                      )}
                    </Fragment>
                  ))}
                </div>
              )}
            </div>

            {/* 5. Summary & Financial Breakdown */}
            <div className="border-t border-[#E5E7EB] bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex flex-col gap-1 text-xs">
                <div className="flex items-center justify-between text-[#71717A]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#09090B] tabular-nums dark:text-zinc-100">
                    {subtotal === 0 ? "$0" : `$${subtotal.toFixed(2)}`}
                  </span>
                </div>

                {discountPercent > 0 && (
                  <div className="flex items-center justify-between font-semibold text-emerald-600">
                    <span>Member discount ({discountPercent}%)</span>
                    <span className="tabular-nums">-${discountAmount.toFixed(2)}</span>
                  </div>
                )}

                {fulfilment === "Dine In" && (
                  <div className="flex items-center justify-between text-[#71717A]">
                    <span>Service charge (3%)</span>
                    <span className="font-medium text-[#09090B] tabular-nums dark:text-zinc-100">
                      {serviceCharge === 0 ? "$0" : `$${serviceCharge.toFixed(2)}`}
                    </span>
                  </div>
                )}

                {fulfilment === "Pickup" && (
                  <div className="flex items-center justify-between text-[#71717A]">
                    <span>Packaging</span>
                    <span className="font-medium text-[#09090B] tabular-nums dark:text-zinc-100">
                      {packagingFee === 0 ? "$0" : `$${packagingFee.toFixed(2)}`}
                    </span>
                  </div>
                )}

                {fulfilment === "Delivery" && (
                  <div className="flex items-center justify-between text-[#71717A]">
                    <span>Delivery fee</span>
                    <span className="font-medium text-[#09090B] tabular-nums dark:text-zinc-100">
                      ${deliveryFee.toFixed(2)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between text-[#71717A]">
                  <span>Tax (5%)</span>
                  <span className="font-medium text-[#09090B] tabular-nums dark:text-zinc-100">
                    {tax === 0 ? "$0" : `$${tax.toFixed(2)}`}
                  </span>
                </div>
              </div>

              {/* Total Due Display (UI-KIT 28px/30px bold) */}
              <div className="mt-3 flex items-baseline justify-between border-t border-[#F1F5F9] pt-2 dark:border-zinc-800">
                <div className="flex flex-col">
                  <span className="text-[11px] font-medium text-[#71717A]">Total due</span>
                  <span className="text-[28px] font-bold tracking-tight text-[#09090B] tabular-nums dark:text-zinc-100">
                    {totalDue === 0 ? "$0" : `$${totalDue.toFixed(2)}`}
                  </span>
                </div>
                <span className="text-xs font-medium text-[#71717A]">incl. tax</span>
              </div>

              {/* Secondary Actions Toolbar: Hold, Split, Discount */}
              <div className="mt-3 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModal("hold")}
                  className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border bg-white text-xs font-semibold shadow-2xs transition dark:bg-card ${
                    activeModal === "hold"
                      ? "border-[#09090B] text-[#09090B] dark:border-white dark:text-white"
                      : "border-[#E4E4E7] text-[#0F172A] hover:bg-[#F4F4F5] dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  }`}
                >
                  <Pause
                    className={`size-3 ${activeModal === "hold" ? "text-[#09090B]" : "text-[#71717A]"}`}
                  />
                  <span>Hold</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveModal("split")}
                  className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border bg-white text-xs font-semibold shadow-2xs transition dark:bg-card ${
                    activeModal === "split"
                      ? "border-[#09090B] text-[#09090B] dark:border-white dark:text-white"
                      : "border-[#E4E4E7] text-[#0F172A] hover:bg-[#F4F4F5] dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  }`}
                >
                  <Split
                    className={`size-3 ${activeModal === "split" ? "text-[#09090B]" : "text-[#71717A]"}`}
                  />
                  <span>Split</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveModal("discount")}
                  className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border bg-white text-xs font-semibold shadow-2xs transition dark:bg-card ${
                    activeModal === "discount" || discountPercent > 0
                      ? "border-[#09090B] text-[#09090B] dark:border-white dark:text-white"
                      : "border-[#E4E4E7] text-[#0F172A] hover:bg-[#F4F4F5] dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  }`}
                >
                  <Percent
                    className={`size-3 ${
                      activeModal === "discount" || discountPercent > 0
                        ? "text-[#09090B]"
                        : "text-[#71717A]"
                    }`}
                  />
                  <span>{discountPercent > 0 ? `Discount (${discountPercent}%)` : "Discount"}</span>
                </button>
              </div>

              {/* Primary Transaction CTA (52px Obsidian Gradient) */}
              <Button
                type="button"
                variant="obsidian"
                size="cta"
                disabled={totalDue === 0}
                onClick={() => {
                  if (totalDue === 0) return;
                  setSplitPaymentOverride(null);
                  setActiveModal("bayar");
                }}
                className={`mt-3 h-[52px] w-full gap-2 rounded-[12px] text-base font-semibold text-white shadow-md transition-all active:scale-[0.99] ${
                  totalDue === 0 ? "opacity-90" : ""
                }`}
              >
                {fulfilment === "Pickup" ? (
                  <>
                    <ShoppingBag className="size-4.5 text-white" />
                    <span>
                      Charge &amp; complete {totalDue === 0 ? "$0" : `$${totalDue.toFixed(2)}`}
                    </span>
                  </>
                ) : fulfilment === "Delivery" ? (
                  <>
                    <Send className="size-4.5 text-white" />
                    <span>
                      Charge &amp; dispatch {totalDue === 0 ? "$0" : `$${totalDue.toFixed(2)}`}
                    </span>
                  </>
                ) : (
                  <>
                    <CreditCard className="size-4.5 text-white" />
                    <span>Charge {totalDue === 0 ? "$0" : `$${totalDue.toFixed(2)}`}</span>
                  </>
                )}
              </Button>
            </div>
          </aside>
        </div>
      </div>

      {/* POS Modals & Quick-View Order Drawer (Figcraft Revamp) */}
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
