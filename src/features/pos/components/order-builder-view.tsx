"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  CreditCard,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowLeft,
  UtensilsCrossed,
  Users,
  User,
  Clock,
  Phone,
  Truck,
  MapPin,
  FileText,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PosSidebarNavigation } from "./pos-sidebar-navigation";
import {
  FulfilmentSegmentedControl,
  type FulfilmentType,
  EmilStepper,
  SecondaryPosActions,
  KotAlertStrip,
} from "./pos-ui-kit";
import { INITIAL_TABLES, CATALOG_DISHES } from "../mock-data";
import type { CatalogDish, FloorTable, OrderItem } from "../types";

const CATEGORIES = ["All", "Mains", "Breads", "Rice", "Salad", "Desserts", "Beverages"];

interface OrderBuilderViewProps {
  initialTableId?: string | null;
  initialMode?: FulfilmentType;
}

export function OrderBuilderView({
  initialTableId = null,
  initialMode = "Dine In",
}: OrderBuilderViewProps) {
  const router = useRouter();

  // Navigation sidebar collapse state (Frame 1 vs Frame 2)
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);

  // Fulfilment mode: Dine In (Frame 1), Pickup (Frame 3), Delivery (Frame 4)
  const [fulfilment, setFulfilment] = useState<FulfilmentType>(initialMode);

  // Table selection (for Dine In)
  const [selectedTableId] = useState<string | null>(initialTableId);
  const selectedTable = useMemo<FloorTable | null>(() => {
    if (!selectedTableId) return null;
    return INITIAL_TABLES.find((t) => t.id === selectedTableId) || null;
  }, [selectedTableId]);

  // Pickup / Delivery Metadata states
  const [pickupCustomer] = useState({
    name: "John Doe",
    phone: "+62 812-3456-7890",
    pickupTime: "12:30 (Ready in 15m)",
  });

  const [deliveryInfo] = useState({
    platform: "GrabFood",
    driverName: "Budi Santoso",
    vehiclePlate: "B 1234 XYZ",
    address: "Jl. Senopati No. 42, Kebayoran Baru",
  });

  // Guest count for dine-in
  const [guestCount, setGuestCount] = useState<number>(selectedTable?.guestCount || 2);

  // Active category filter
  const [activeCategory, setActiveCategory] = useState<string>("All");

  // Search query
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Order Items in Cart
  // Prepopulate if table exists with orders, or default demo items, or empty if specified
  const [orderItems, setOrderItems] = useState<OrderItem[]>(() => {
    if (selectedTable && selectedTable.orders.length > 0) {
      return [...selectedTable.orders];
    }
    // Default demo order for #1042 matching Frame 1
    if (initialTableId === "t-04" || !initialTableId) {
      return [
        {
          id: "ord-item-1",
          name: "Butter Chicken",
          category: "food",
          price: 20.9,
          qty: 1,
          thumbnail:
            "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=500&auto=format&fit=crop&q=80",
          status: "PENDING",
          modifiers: [{ name: "Extra gravy · Less spice" }],
          notes: "Extra spicy naan for table",
        },
        {
          id: "ord-item-2",
          name: "Garlic Naan",
          category: "food",
          price: 11.0,
          qty: 2,
          thumbnail:
            "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500&auto=format&fit=crop&q=80",
          status: "PENDING",
          modifiers: [{ name: "Butter brushed" }],
        },
        {
          id: "ord-item-3",
          name: "Gulab Jamun",
          category: "dessert",
          price: 6.9,
          qty: 1,
          thumbnail:
            "https://images.unsplash.com/photo-1605197148560-6bdfd807656d?w=500&auto=format&fit=crop&q=80",
          status: "PENDING",
          modifiers: [{ name: "Warm · 2 pieces" }],
        },
      ];
    }
    return [];
  });

  // Active note editing modal/input state
  const [editingNoteItemId, setEditingNoteItemId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState<string>("");

  // Discount state (e.g. 10% member discount if applied)
  const [discountPercent, setDiscountPercent] = useState<number>(0);

  // Filtered dishes from Catalog
  const filteredDishes = useMemo(() => {
    return CATALOG_DISHES.filter((dish) => {
      const matchCat =
        activeCategory === "All" || dish.category.toLowerCase() === activeCategory.toLowerCase();
      const matchQuery =
        searchQuery.trim().length === 0 ||
        dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dish.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dish.defaultModifiers?.some((m) => m.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCat && matchQuery;
    });
  }, [activeCategory, searchQuery]);

  // Financial calculations
  const subtotal = useMemo(() => {
    return orderItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  }, [orderItems]);

  const discountAmount = useMemo(() => {
    return (subtotal * discountPercent) / 100;
  }, [subtotal, discountPercent]);

  // Service charge: 3%
  const serviceCharge = useMemo(() => {
    return subtotal > 0 ? (subtotal - discountAmount) * 0.03 : 0;
  }, [subtotal, discountAmount]);

  // Tax: 5% (as specified in UI-KIT Section 06)
  const tax = useMemo(() => {
    return subtotal > 0 ? (subtotal - discountAmount + serviceCharge) * 0.05 : 0;
  }, [subtotal, discountAmount, serviceCharge]);

  const totalDue = useMemo(() => {
    if (subtotal === 0) return 0;
    return subtotal - discountAmount + serviceCharge + tax;
  }, [subtotal, discountAmount, serviceCharge, tax]);

  // Handlers for cart manipulation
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
    toast.success("Catatan dapur diperbarui.");
    setEditingNoteItemId(null);
  }

  function handleClearCart() {
    setOrderItems([]);
    toast.info("Semua item pesanan dikosongkan.");
  }

  function handleToggleDiscount() {
    if (discountPercent === 0) {
      setDiscountPercent(10);
      toast.success("Diskon member 10% diterapkan.");
    } else {
      setDiscountPercent(0);
      toast.info("Diskon dihapus.");
    }
  }

  function handleHoldOrder() {
    toast.info(`Pesanan #${selectedTable?.number || "1042"} disimpan dalam antrean (Hold).`);
  }

  function handleSplitBill() {
    toast.info("Mode split bill dibuka.");
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white font-sans antialiased select-none dark:bg-zinc-950">
      {/* 1. Left Fixed Navigation Sidebar (Collapsible: 240px <-> 0px) */}
      <PosSidebarNavigation
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeItem="pos"
      />

      {/* 2. Main Work Area: Catalog + Right Inspector Dock */}
      <div className="flex flex-1 flex-col overflow-hidden bg-[#FAFAFA] dark:bg-zinc-950">
        {/* Top Header Bar */}
        <header className="flex h-11 shrink-0 items-center justify-between border-b border-[#F1F5F9] bg-white px-6 select-none dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              title={isSidebarOpen ? "Tutup Sidebar Navigasi" : "Buka Sidebar Navigasi"}
              className="flex size-7 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#71717A] shadow-2xs transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] dark:border-zinc-800 dark:bg-card dark:text-zinc-300"
            >
              {isSidebarOpen ? (
                <PanelLeftClose className="size-3.5" />
              ) : (
                <PanelLeftOpen className="size-3.5" />
              )}
            </button>

            <Link
              href="/pos"
              className="flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs font-semibold text-[#09090B] shadow-2xs transition hover:bg-[#F4F4F5] dark:border-zinc-800 dark:bg-card dark:text-zinc-200"
            >
              <ArrowLeft className="size-3 text-[#71717A]" />
              <span>Tables Floor</span>
            </Link>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[#09090B] dark:text-zinc-100">
                POS · Order Builder
              </span>
              <span className="text-[#A1A1AA]">/</span>
              <span className="font-medium text-[#71717A]">
                {fulfilment === "Dine In"
                  ? `Table ${selectedTable?.number || "T-04"}`
                  : fulfilment === "Pickup"
                    ? "Self-Pickup (#P-1042)"
                    : "Delivery (GrabFood)"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-[#71717A]">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-emerald-500" />
              <span>Kasir: Dimas (Shift Siang)</span>
            </span>
          </div>
        </header>

        {/* Catalog Body + Right Inspector */}
        <div className="flex flex-1 overflow-hidden">
          {/* LEFT: Dish Catalog Grid Container */}
          <div className="flex flex-1 flex-col overflow-hidden p-5">
            {/* Search Input Bar (869px / full width) */}
            <div className="relative mb-3 flex items-center">
              <Search className="pointer-events-none absolute left-3.5 size-4 text-[#71717A]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes, drinks or modifiers"
                className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white pr-9 pl-10 text-xs text-[#09090B] shadow-2xs outline-hidden placeholder:text-[#A1A1AA] focus:border-[#71717A] focus:ring-1 focus:ring-[#71717A] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 text-[#71717A] hover:text-[#09090B]"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {/* Category Filter Chips (All, Mains, Breads, Rice, Salad, Desserts, Beverages) */}
            <div className="mb-4 flex flex-wrap items-center gap-1.5 select-none">
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory.toLowerCase() === cat.toLowerCase();
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs transition-all ${
                      isActive
                        ? "bg-[#09090B] font-semibold text-white shadow-2xs dark:bg-zinc-100 dark:text-zinc-900"
                        : "border border-[#E4E4E7] bg-white font-medium text-[#64748B] hover:bg-[#F4F4F5] hover:text-[#09090B] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Catalog Grid: Adaptive 3-col (Sidebar open) vs 4-col (Sidebar collapsed) */}
            <div className="flex-1 overflow-y-auto pr-1">
              {filteredDishes.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center text-center">
                  <UtensilsCrossed className="size-10 text-zinc-300" />
                  <p className="mt-3 text-sm font-semibold text-[#09090B] dark:text-zinc-200">
                    Tidak ada hidangan yang cocok
                  </p>
                  <p className="mt-1 text-xs text-[#71717A]">
                    Coba gunakan kata kunci pencarian atau kategori lain.
                  </p>
                </div>
              ) : (
                <div
                  className={`grid gap-4 ${
                    isSidebarOpen
                      ? "grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
                      : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5"
                  }`}
                >
                  {filteredDishes.map((dish) => (
                    <div
                      key={dish.id}
                      className="group relative flex h-[240px] flex-col overflow-hidden rounded-[12px] border border-[#E4E4E7] bg-white shadow-2xs transition-all hover:shadow-md dark:border-zinc-800 dark:bg-card"
                    >
                      {/* Top Image: 168px Height */}
                      <div className="relative h-[168px] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                        <Image
                          src={dish.imageUrl}
                          alt={dish.name}
                          fill
                          unoptimized
                          className="object-cover transition-transform duration-200 group-hover:scale-105"
                          sizes="(max-width: 768px) 50vw, 25vw"
                        />

                        {/* Popular Badge */}
                        {dish.isPopular && (
                          <div className="absolute top-2.5 left-2.5 z-10">
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-[#FEF9C3] px-2 py-0.5 text-[10px] font-bold text-[#92400E] shadow-xs">
                              <span className="size-1.5 rounded-full bg-amber-500" />
                              Popular
                            </span>
                          </div>
                        )}

                        {/* Quick Add Button (+) */}
                        <button
                          type="button"
                          onClick={() => handleAddDish(dish)}
                          className="absolute right-2.5 bottom-2.5 z-10 flex size-8 items-center justify-center rounded-full bg-white text-[#09090B] shadow-md transition hover:scale-110 active:scale-95 dark:bg-zinc-900 dark:text-white"
                          title={`Add ${dish.name}`}
                        >
                          <span className="text-base leading-none font-bold">+</span>
                        </button>
                      </div>

                      {/* Bottom Footer: 72px Height */}
                      <div className="flex h-[72px] flex-col justify-between p-3">
                        <h4 className="truncate text-xs font-semibold text-[#09090B] dark:text-zinc-100">
                          {dish.name}
                        </h4>

                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[11px] text-[#64748B] dark:text-zinc-400">
                            {dish.category} · {dish.prepTime}
                          </span>
                          <span className="font-bold text-[#09090B] tabular-nums dark:text-zinc-100">
                            ${dish.price.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Order Inspector Dock (398px Fixed Width) */}
          <aside className="flex w-[398px] shrink-0 flex-col border-l border-[#E5E7EB] bg-white select-none dark:border-zinc-800 dark:bg-zinc-950">
            {/* 1. Header & Fulfilment Control */}
            <div className="border-b border-[#F1F5F9] p-4 dark:border-zinc-800">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#09090B] dark:text-zinc-100">
                    Order #1042
                  </h3>
                  <span className="text-[11px] text-[#71717A]">Created at 12:04 PM · Ana R.</span>
                </div>

                {orderItems.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCart}
                    className="text-[11px] font-medium text-rose-600 hover:underline dark:text-rose-400"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {/* Fulfilment Segmented Control (Dine In | Pickup | Delivery) */}
              <FulfilmentSegmentedControl
                value={fulfilment}
                onChange={(val) => {
                  setFulfilment(val);
                  toast.info(`Mode fulfilment diubah ke ${val}.`);
                }}
              />
            </div>

            {/* 2. Dynamic Metadata Bar based on Fulfilment Mode */}
            <div className="border-b border-[#F1F5F9] bg-[#FAFAFA] px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/40">
              {fulfilment === "Dine In" && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-[#0F172A] shadow-2xs dark:border-zinc-800 dark:bg-card dark:text-zinc-200">
                    <UtensilsCrossed className="size-3 text-[#71717A]" />
                    <span className="font-semibold">Table {selectedTable?.number || "T-04"}</span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-[#0F172A] shadow-2xs dark:border-zinc-800 dark:bg-card dark:text-zinc-200">
                    <Users className="size-3 text-[#71717A]" />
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

                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-[#0F172A] shadow-2xs dark:border-zinc-800 dark:bg-card dark:text-zinc-200">
                    <User className="size-3 text-[#71717A]" />
                    <span>{selectedTable?.serverName || "Ana R."}</span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-[#0F172A] shadow-2xs dark:border-zinc-800 dark:bg-card dark:text-zinc-200">
                    <Clock className="size-3 text-[#71717A]" />
                    <span>Seated 12:04</span>
                  </span>
                </div>
              )}

              {fulfilment === "Pickup" && (
                <div className="flex flex-col gap-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#09090B] dark:text-zinc-100">
                      <User className="size-3 text-[#71717A]" />
                      <span>{pickupCustomer.name}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#71717A]">
                      <Phone className="size-3" />
                      <span>{pickupCustomer.phone}</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3 text-amber-600" />
                      <span className="font-medium text-amber-700 dark:text-amber-400">
                        {pickupCustomer.pickupTime}
                      </span>
                    </span>
                    <span className="rounded-sm bg-zinc-200 px-1.5 py-0.5 font-mono text-[10px] text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      PICKUP #P-1042
                    </span>
                  </div>
                </div>
              )}

              {fulfilment === "Delivery" && (
                <div className="flex flex-col gap-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#09090B] dark:text-zinc-100">
                      <Truck className="size-3 text-emerald-600" />
                      <span>
                        {deliveryInfo.platform} · {deliveryInfo.driverName}
                      </span>
                    </span>
                    <span className="rounded-sm bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                      {deliveryInfo.vehiclePlate}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-[#64748B]">
                    <MapPin className="size-3 shrink-0 text-[#71717A]" />
                    <span className="truncate">{deliveryInfo.address}</span>
                  </div>
                </div>
              )}
            </div>

            {/* 3. KOT Alert Strip */}
            <div className="px-4 pt-3 pb-1">
              <KotAlertStrip />
            </div>

            {/* 4. Items List Container (or Frame 5 Empty State) */}
            <div className="flex-1 overflow-y-auto px-4 py-2">
              {orderItems.length === 0 ? (
                // Frame 5: Empty Order State
                <div className="flex h-full flex-col items-center justify-center py-12 text-center select-none">
                  <div className="flex size-16 items-center justify-center rounded-2xl border border-[#E4E4E7] bg-[#F8FAFC] text-zinc-400 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
                    <UtensilsCrossed className="size-7 stroke-[1.5]" />
                  </div>
                  <h4 className="mt-4 text-sm font-semibold text-[#09090B] dark:text-zinc-100">
                    No items in this order yet
                  </h4>
                  <p className="mt-1 max-w-[240px] text-xs text-[#71717A]">
                    Select dishes from the catalog on the left to start building the order.
                  </p>

                  <div className="mt-6 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => handleAddDish(CATALOG_DISHES[2])} // Butter Chicken
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-semibold text-[#09090B] shadow-2xs transition hover:bg-[#F4F4F5] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                    >
                      <Sparkles className="size-3 text-amber-500" />
                      <span>+ Add Butter Chicken ($16.50)</span>
                    </button>
                  </div>
                </div>
              ) : (
                // Frames 1, 2, 3, 4: Active Items List
                <div className="flex flex-col gap-2.5">
                  {orderItems.map((item) => (
                    <div
                      key={item.id}
                      className="group relative flex items-start gap-3 rounded-[12px] border border-[#E4E4E7] bg-white p-3 shadow-2xs transition-all hover:border-[#CBD5E1] dark:border-zinc-800 dark:bg-zinc-900"
                    >
                      {/* Thumbnail: 74x74px */}
                      <div className="relative size-[74px] shrink-0 overflow-hidden rounded-xl border border-[#E4E4E7]/60 bg-muted dark:border-zinc-800">
                        <Image
                          src={item.thumbnail}
                          alt={item.name}
                          fill
                          unoptimized
                          className="object-cover"
                          sizes="74px"
                        />
                      </div>

                      {/* Item Details */}
                      <div className="flex flex-1 flex-col justify-between self-stretch">
                        <div>
                          <div className="flex items-start justify-between gap-1">
                            <h4 className="text-xs font-semibold text-[#09090B] dark:text-zinc-100">
                              {item.name}
                            </h4>
                            <span className="text-xs font-bold text-[#09090B] tabular-nums dark:text-zinc-100">
                              ${(item.price * item.qty).toFixed(2)}
                            </span>
                          </div>

                          {/* Modifiers */}
                          {item.modifiers && item.modifiers.length > 0 && (
                            <p className="mt-0.5 text-[11px] text-[#71717A]">
                              {item.modifiers.map((m) => m.name).join(" · ")}
                            </p>
                          )}

                          {/* Item Note Display */}
                          {item.notes && (
                            <p className="mt-0.5 text-[10.5px] text-amber-700 italic dark:text-amber-400">
                              &ldquo;{item.notes}&rdquo;
                            </p>
                          )}
                        </div>

                        {/* Bottom Row: Add note button + Stepper */}
                        <div className="mt-2 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => handleOpenNote(item)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 transition hover:underline dark:text-blue-400"
                          >
                            <FileText className="size-3" />
                            <span>{item.notes ? "Edit note" : "+ Add note"}</span>
                          </button>

                          {/* Emil-style Stepper */}
                          <EmilStepper
                            qty={item.qty}
                            onIncrease={() => handleUpdateQty(item.id, 1)}
                            onDecrease={() => handleUpdateQty(item.id, -1)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Inline Note Editing Drawer/Modal if triggered */}
            {editingNoteItemId && (
              <div className="border-t border-[#E4E4E7] bg-[#F8FAFC] p-3 text-xs dark:border-zinc-800 dark:bg-zinc-900">
                <span className="font-semibold text-[#09090B] dark:text-zinc-100">
                  Kitchen Instruction Note:
                </span>
                <input
                  type="text"
                  value={editingNoteText}
                  onChange={(e) => setEditingNoteText(e.target.value)}
                  placeholder="e.g. Extra spicy, no onions, sauce on the side"
                  className="mt-1.5 h-8 w-full rounded-lg border border-[#E4E4E7] bg-white px-2.5 text-xs text-[#09090B] dark:border-zinc-700 dark:bg-card dark:text-zinc-100"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveNote();
                  }}
                />
                <div className="mt-2 flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="micro"
                    onClick={() => setEditingNoteItemId(null)}
                  >
                    Batal
                  </Button>
                  <Button type="button" size="micro" onClick={handleSaveNote}>
                    Simpan Catatan
                  </Button>
                </div>
              </div>
            )}

            {/* 5. Summary & Financial Calculation Card (UI-KIT Section 06) */}
            <div className="border-t border-[#E5E7EB] bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex flex-col gap-1 text-xs">
                <div className="flex items-center justify-between text-[#64748B]">
                  <span>Subtotal ({orderItems.reduce((acc, i) => acc + i.qty, 0)} items)</span>
                  <span className="font-medium text-[#09090B] tabular-nums dark:text-zinc-100">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>

                {discountPercent > 0 && (
                  <div className="flex items-center justify-between font-semibold text-emerald-600">
                    <span>Member discount ({discountPercent}%)</span>
                    <span className="tabular-nums">-${discountAmount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-[#64748B]">
                  <span>Service charge (3%)</span>
                  <span className="font-medium text-[#09090B] tabular-nums dark:text-zinc-100">
                    ${serviceCharge.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[#64748B]">
                  <span>Tax (5%)</span>
                  <span className="font-medium text-[#09090B] tabular-nums dark:text-zinc-100">
                    ${tax.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Total Due Display (UI-KIT 30px bold) */}
              <div className="mt-3 flex items-baseline justify-between border-t border-[#F1F5F9] pt-2 dark:border-zinc-800">
                <div className="flex flex-col">
                  <span className="text-[11px] font-medium text-[#71717A]">Total due</span>
                  <span className="text-[28px] font-bold tracking-tight text-[#09090B] tabular-nums dark:text-zinc-100">
                    ${totalDue.toFixed(2)}
                  </span>
                </div>
                <span className="text-xs font-medium text-[#71717A]">incl. tax</span>
              </div>

              {/* Secondary POS Order Actions: Hold, Split, Discount */}
              <SecondaryPosActions
                className="mt-3"
                onHold={handleHoldOrder}
                onSplit={handleSplitBill}
                onDiscount={handleToggleDiscount}
              />

              {/* Primary Transaction CTA (Tier 1: 52px Obsidian Gradient) */}
              <Button
                type="button"
                variant="obsidian"
                size="cta"
                disabled={orderItems.length === 0}
                onClick={() => {
                  if (orderItems.length === 0) return;
                  router.push(
                    `/pos/bayar?meja=${selectedTableId || "t-04"}&total=${totalDue.toFixed(2)}`,
                  );
                }}
                className={`mt-3 h-[52px] w-full gap-2 rounded-[12px] text-base font-bold text-white shadow-md transition-all active:scale-[0.99] ${
                  orderItems.length === 0 ? "cursor-not-allowed opacity-50" : ""
                }`}
              >
                <CreditCard className="size-4.5 text-white" />
                <span>Charge ${totalDue.toFixed(2)}</span>
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
