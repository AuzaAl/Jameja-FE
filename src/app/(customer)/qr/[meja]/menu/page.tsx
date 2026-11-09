"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useParams, useSearchParams } from "next/navigation";
import { Coffee, Utensils, Cookie, Croissant, LayoutGrid, ChefHat, ArrowRight } from "lucide-react";
import { toast } from "sonner";

import { HeaderDarkCard } from "@/features/customer/components/header-dark-card";
import { DishMenuCard } from "@/features/customer/components/dish-menu-card";
import { FloatingCartDock } from "@/features/customer/components/floating-cart-dock";
import { MOCK_CUSTOMER_MENU } from "@/features/customer/data/mock-menu";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import type { CustomerMenuItem } from "@/features/customer/types";

// Category definitions matching Figcraft Frame 1
const CATEGORY_TILES = [
  { id: "Minuman", label: "Minuman", icon: Coffee },
  { id: "Makanan", label: "Makanan", icon: Utensils },
  { id: "Camilan", label: "Camilan", icon: Cookie },
  { id: "Roti", label: "Roti", icon: Croissant },
  { id: "Lainnya", label: "Lainnya", icon: LayoutGrid },
] as const;

export default function CustomerMenuPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const tableParam = (params?.meja as string) || "T-04";

  // URL param ?mode=standar allows testing Viewport Standar specifically
  const initialMode = searchParams.get("mode") === "standar" ? "standar" : "lengkap";
  const [viewMode, setViewMode] = useState<"standar" | "lengkap">(initialMode);

  const {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    addToCart,
    batches,
    sessionStatus,
  } = useCustomerStore();

  const handleQuickAdd = (item: CustomerMenuItem) => {
    addToCart({ menuItem: item, quantity: 1 });
    toast.success(`${item.name} ditambahkan ke keranjang`, {
      duration: 1500,
    });
  };

  // Grouped Menu Datasets
  const popularDishes = useMemo(() => {
    return MOCK_CUSTOMER_MENU.filter((i) => i.isPopular);
  }, []);

  const mainDishes = useMemo(() => {
    return MOCK_CUSTOMER_MENU.filter((i) => i.category === "Makanan" && !i.isPopular);
  }, []);

  const snacksAndSides = useMemo(() => {
    return MOCK_CUSTOMER_MENU.filter((i) => i.category === "Camilan");
  }, []);

  const coldBeverages = useMemo(() => {
    return MOCK_CUSTOMER_MENU.filter((i) => i.category === "Minuman");
  }, []);

  // Filtered dataset when searching or filtering by category
  const filteredDishes = useMemo(() => {
    if (!searchQuery.trim() && selectedCategory === "Semua") {
      return null;
    }
    return MOCK_CUSTOMER_MENU.filter((item) => {
      const matchCategory =
        selectedCategory === "Semua" ? true : item.category === selectedCategory;
      const matchSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [searchQuery, selectedCategory]);

  const hasActiveKitchenOrder = batches.length > 0 && sessionStatus === "in_kitchen";
  const activeBatch = batches[batches.length - 1];

  const handleCategoryClick = (catId: string) => {
    if (selectedCategory === catId) {
      setSelectedCategory("Semua");
    } else {
      setSelectedCategory(catId);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA] pb-24 text-[#09090B]">
      {/* 1. Header Dark Card (iOS Status Bar + Lokasi Meja + Search & QR) */}
      <HeaderDarkCard
        tableId={tableParam}
        showSearch={true}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Main Container */}
      <main className="flex-1 space-y-4 px-4 pt-3.5">
        {/* Screen 1c: Active Kitchen Order Banner (Conditional) */}
        {hasActiveKitchenOrder && activeBatch && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-300/80 bg-[#FEF3C7] p-3.5 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B] text-white">
                <ChefHat className="size-5" />
              </div>
              <div>
                <span className="font-mono text-[11px] font-semibold text-[#78350F]">
                  Pesanan #{activeBatch.batchId} Sedang Dimasak
                </span>
                <p className="text-[12px] text-zinc-600">
                  Estimasi ~{activeBatch.estimatedMinutes} menit tiba di Meja {tableParam}
                </p>
              </div>
            </div>
            <Link
              href={`/qr/${tableParam}/status` as Route}
              className="flex shrink-0 items-center gap-1 rounded-lg bg-[#09090B] px-3 py-1.5 text-[11.5px] font-semibold text-white transition-transform active:scale-95"
            >
              <span>Lacak</span>
              <ArrowRight className="size-3" />
            </Link>
          </div>
        )}

        {/* 2. Limited Discount Banner (Paket Spesial JaMeja) */}
        <div className="relative overflow-hidden rounded-[20px] bg-[#F59E0B] p-4 text-white shadow-xs">
          <div className="flex items-center justify-between gap-3">
            {/* Promo text stack */}
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold text-[#78350F]">Diskon Terbatas!</span>
              <h2 className="mt-0.5 text-[17px] font-semibold tracking-tight text-white">
                Paket Spesial JaMeja
              </h2>
              <p className="mt-0.5 text-[11px] font-normal text-white/95">
                Diskon 25% Butter Chicken &amp; Naan hangat
              </p>
              <div className="mt-2.5">
                <Link
                  href={`/qr/${tableParam}/menu/butter-chicken` as Route}
                  className="inline-flex items-center justify-center rounded-full bg-[#09090B] px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-xs transition-transform active:scale-95"
                >
                  Pesan Sekarang
                </Link>
              </div>
            </div>

            {/* Circular food photo with white border ring */}
            <div className="relative size-[76px] shrink-0 overflow-hidden rounded-full border-[2.5px] border-white/90 shadow-md">
              <Image
                src="https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=400&auto=format&fit=crop&q=80"
                alt="Paket Spesial JaMeja"
                fill
                sizes="76px"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        {/* 3. Carousel Dots Indicator */}
        <div className="flex items-center justify-center gap-1.5 pt-0.5 pb-1">
          <span className="h-1.5 w-5 rounded-full bg-[#F59E0B]" />
          <span className="size-1.5 rounded-full bg-[#D4D4D8]" />
          <span className="size-1.5 rounded-full bg-[#D4D4D8]" />
        </div>

        {/* 4. Kategori Hidangan */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#09090B]">Kategori Hidangan</h2>
            <button
              type="button"
              onClick={() => setSelectedCategory("Semua")}
              className="text-[12px] font-medium text-amber-600 transition-colors hover:text-amber-700"
            >
              Lihat Semua
            </button>
          </div>

          {/* 5 Horizontal Category Tiles (Minuman, Makanan, Camilan, Roti, Lainnya) */}
          <div className="grid grid-cols-5 gap-2">
            {CATEGORY_TILES.map((cat) => {
              const IconComp = cat.icon;
              const isActive = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`flex h-[60px] flex-col items-center justify-center gap-1 rounded-[14px] transition-all active:scale-95 ${
                    isActive
                      ? "bg-[#F59E0B] text-white shadow-xs"
                      : "border border-[#E4E4E7] bg-white text-zinc-500 hover:bg-zinc-50"
                  }`}
                >
                  <IconComp className={`size-5 ${isActive ? "text-white" : "text-zinc-500"}`} />
                  <span
                    className={`text-[11px] font-semibold tracking-tight ${
                      isActive ? "text-white" : "text-zinc-600"
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mode Switcher Pill (Quick preview helper for user to switch Viewport Standar vs Long Menu) */}
        <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-1 text-[11px] font-semibold text-zinc-600">
          <button
            type="button"
            onClick={() => setViewMode("lengkap")}
            className={`flex-1 rounded-lg py-1.5 transition-all ${
              viewMode === "lengkap" ? "bg-[#09090B] text-white shadow-2xs" : "hover:text-[#09090B]"
            }`}
          >
            Katalog Lengkap (13 Menu)
          </button>
          <button
            type="button"
            onClick={() => setViewMode("standar")}
            className={`flex-1 rounded-lg py-1.5 transition-all ${
              viewMode === "standar" ? "bg-[#09090B] text-white shadow-2xs" : "hover:text-[#09090B]"
            }`}
          >
            Viewport Standar (Ringkas)
          </button>
        </div>

        {/* SEARCH OR CATEGORY FILTER ACTIVE VIEW */}
        {filteredDishes !== null ? (
          <section className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#09090B]">
                Hasil Filter ({filteredDishes.length})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("Semua");
                  setSearchQuery("");
                }}
                className="text-[12px] font-medium text-amber-600"
              >
                Reset
              </button>
            </div>
            <div className="space-y-2.5">
              {filteredDishes.map((dish) => (
                <DishMenuCard
                  key={dish.id}
                  tableId={tableParam}
                  item={dish}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>
          </section>
        ) : viewMode === "standar" ? (
          /* ========================================================
             VIEWPORT STANDAR (Frame 1 Standar - Sesuai Gambar 1)
             ======================================================== */
          <section className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#09090B]">Menu Populer</h2>
              <button
                type="button"
                onClick={() => setViewMode("lengkap")}
                className="text-[12px] font-medium text-zinc-400 hover:text-zinc-600"
              >
                Lihat Semua
              </button>
            </div>
            <div className="space-y-2.5">
              {popularDishes.map((dish) => (
                <DishMenuCard
                  key={dish.id}
                  tableId={tableParam}
                  item={dish}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>
          </section>
        ) : (
          /* ========================================================
             LONG SCROLL / BANYAK MENU (Frame 1 Long - Sesuai Gambar 2)
             ======================================================== */
          <div className="space-y-5 pt-1">
            {/* Section 1: Menu Populer */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#09090B]">Menu Populer</h2>
                <span className="text-[12px] font-medium text-zinc-400">Lihat Semua</span>
              </div>
              <div className="space-y-2.5">
                {popularDishes.map((dish) => (
                  <DishMenuCard
                    key={dish.id}
                    tableId={tableParam}
                    item={dish}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>
            </section>

            {/* Section 2: Makanan Utama */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#09090B]">Makanan Utama</h2>
              </div>
              <div className="space-y-2.5">
                {mainDishes.map((dish) => (
                  <DishMenuCard
                    key={dish.id}
                    tableId={tableParam}
                    item={dish}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>
            </section>

            {/* Section 3: Camilan & Sides */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#09090B]">Camilan &amp; Sides</h2>
              </div>
              <div className="space-y-2.5">
                {snacksAndSides.map((dish) => (
                  <DishMenuCard
                    key={dish.id}
                    tableId={tableParam}
                    item={dish}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>
            </section>

            {/* Section 4: Minuman Dingin */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#09090B]">Minuman Dingin</h2>
              </div>
              <div className="space-y-2.5">
                {coldBeverages.map((dish) => (
                  <DishMenuCard
                    key={dish.id}
                    tableId={tableParam}
                    item={dish}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* 5. Sticky Floating Cart Dock ($358 x 58px) */}
      <FloatingCartDock tableId={tableParam} />
    </div>
  );
}
