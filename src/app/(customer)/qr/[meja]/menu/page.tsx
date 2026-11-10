"use client";

import { useMemo, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useParams, useSearchParams } from "next/navigation";
import { Coffee, Flame, Utensils, ChefHat, LayoutGrid, Clock } from "lucide-react";
import { toast } from "sonner";

import { HeaderDarkCard } from "@/features/customer/components/header-dark-card";
import { DishMenuCard } from "@/features/customer/components/dish-menu-card";
import { FloatingCartDock } from "@/features/customer/components/floating-cart-dock";
import { MOCK_CUSTOMER_MENU } from "@/features/customer/data/mock-menu";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import type { CustomerMenuItem } from "@/features/customer/types";

// Category definitions matching Figcraft Frame 1c
const CATEGORY_TILES = [
  { id: "Minuman", label: "Minuman", icon: Coffee },
  { id: "Kari & Ayam", label: "Kari & Ayam", icon: Flame },
  { id: "Roti Tandoor", label: "Roti Tandoor", icon: Utensils },
  { id: "Camilan", label: "Camilan", icon: ChefHat },
  { id: "Semua Menu", label: "Semua Menu", icon: LayoutGrid },
] as const;

function CustomerMenuContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const tableParam = (params?.meja as string) || "T-4";
  const formattedTable =
    tableParam.startsWith("T-") && tableParam.length === 3
      ? `T-0${tableParam.slice(2)}`
      : tableParam;

  const {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    addToCart,
    batches,
    sessionStatus,
  } = useCustomerStore();

  const isForceNew = searchParams.get("state") === "new";
  const isForceActive =
    searchParams.get("state") === "active" || searchParams.get("pesanan") === "aktif";

  // Screen 1c active mode condition
  const hasActiveKitchenOrder =
    !isForceNew && (isForceActive || batches.length > 0 || sessionStatus === "in_kitchen");

  const activeBatch = batches[batches.length - 1];

  const handleQuickAdd = (item: CustomerMenuItem) => {
    addToCart({ menuItem: item, quantity: 1 });
    toast.success(`${item.name} ditambahkan ke keranjang`, {
      duration: 1500,
    });
  };

  // Dish items mapping for active cooking state badges
  const activeItemQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    if (activeBatch?.items) {
      activeBatch.items.forEach((item) => {
        map.set(item.name.toLowerCase(), item.quantity);
      });
    }
    // Default fallback quantities if active batch is present
    if (hasActiveKitchenOrder) {
      if (!map.has("butter chicken masala")) map.set("butter chicken masala", 2);
      if (!map.has("garlic butter naan")) map.set("garlic butter naan", 1);
    }
    return map;
  }, [activeBatch, hasActiveKitchenOrder]);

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
    if (
      !searchQuery.trim() &&
      (selectedCategory === "Semua" || selectedCategory === "Semua Menu")
    ) {
      return null;
    }
    return MOCK_CUSTOMER_MENU.filter((item) => {
      let matchCategory = true;
      if (selectedCategory === "Minuman") {
        matchCategory = item.category === "Minuman";
      } else if (selectedCategory === "Kari & Ayam") {
        matchCategory = item.category === "Makanan";
      } else if (selectedCategory === "Roti Tandoor") {
        matchCategory = item.category === "Roti";
      } else if (selectedCategory === "Camilan") {
        matchCategory = item.category === "Camilan";
      }

      const matchSearch =
        !searchQuery.trim() ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());

      return matchCategory && matchSearch;
    });
  }, [searchQuery, selectedCategory]);

  const activeCategory =
    hasActiveKitchenOrder && (selectedCategory === "Semua" || !selectedCategory)
      ? "Minuman"
      : selectedCategory;

  const handleCategoryClick = (catId: string) => {
    if (activeCategory === catId) {
      setSelectedCategory("Semua Menu");
    } else {
      setSelectedCategory(catId);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B]">
      {/* 1. Header Dark Card */}
      <HeaderDarkCard
        tableId={tableParam}
        showSearch={true}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder={
          hasActiveKitchenOrder
            ? "Cari hidangan tambahan atau minuman..."
            : "Cari hidangan favorit Anda..."
        }
        showCart={!hasActiveKitchenOrder}
        showQrButton={!hasActiveKitchenOrder}
        unreadCount={1}
      />

      {/* Main Container */}
      <main className="flex-1 space-y-4 px-4 pt-3.5">
        {/* Screen 1c: Kitchen Status Banner (Pesanan Utama Sedang Dimasak di Dapur) */}
        {hasActiveKitchenOrder && (
          <div className="flex items-center gap-3.5 rounded-[16px] border border-[#F59E0B] bg-white p-3.5 shadow-2xs">
            <div className="relative size-[62px] shrink-0">
              <Image
                src="/images/cat-chef-cooking.png"
                alt="Pesanan Utama Sedang Dimasak"
                fill
                sizes="62px"
                className="object-contain"
                priority
              />
            </div>
            <div className="space-y-0.5">
              <h3 className="text-[13.5px] font-semibold text-[#78350F]">
                Pesanan Utama Sedang Dimasak di Dapur
              </h3>
              <p className="text-[11.5px] text-[#92400E]">
                Estimasi selesai ~{activeBatch?.estimatedMinutes || 12} mnt.
              </p>
            </div>
          </div>
        )}

        {/* Screen 1: Limited Discount Banner (Paket Spesial JaMeja) - ONLY when not active order */}
        {!hasActiveKitchenOrder && (
          <>
            <div className="relative overflow-hidden rounded-[20px] bg-[#F59E0B] p-4 text-white shadow-xs">
              <div className="flex items-center justify-between gap-3">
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

            {/* Carousel Dots */}
            <div className="flex items-center justify-center gap-1.5 pt-0.5 pb-1">
              <span className="h-1.5 w-5 rounded-full bg-[#F59E0B]" />
              <span className="size-1.5 rounded-full bg-[#D4D4D8]" />
              <span className="size-1.5 rounded-full bg-[#D4D4D8]" />
            </div>
          </>
        )}

        {/* 2. Kategori Hidangan */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#09090B]">Kategori Hidangan</h2>
            <button
              type="button"
              onClick={() => setSelectedCategory("Semua Menu")}
              className="text-[12px] font-medium text-zinc-400 transition-colors hover:text-zinc-600"
            >
              Lihat Semua
            </button>
          </div>

          {/* 5 Horizontal Category Tiles */}
          <div className="grid grid-cols-5 gap-2">
            {CATEGORY_TILES.map((cat) => {
              const IconComp = cat.icon;
              const isActive = activeCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`flex h-[60px] flex-col items-center justify-center gap-1 rounded-[14px] transition-all active:scale-95 ${
                    isActive
                      ? "border border-[#F59E0B] bg-[#FEF3C7] text-[#D97706] shadow-2xs"
                      : "border border-[#E4E4E7] bg-white text-zinc-500 hover:bg-zinc-50"
                  }`}
                >
                  <IconComp className={`size-5 ${isActive ? "text-[#D97706]" : "text-zinc-600"}`} />
                  <span
                    className={`text-[10.5px] font-semibold tracking-tight ${
                      isActive ? "text-[#D97706]" : "text-zinc-600"
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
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
                  setSelectedCategory("Semua Menu");
                  setSearchQuery("");
                }}
                className="text-[12px] font-medium text-amber-600"
              >
                Reset
              </button>
            </div>
            <div className="space-y-2.5">
              {filteredDishes.map((dish) => {
                const qtyCooking = activeItemQtyMap.get(dish.name.toLowerCase());
                return (
                  <DishMenuCard
                    key={dish.id}
                    tableId={tableParam}
                    item={dish}
                    onQuickAdd={handleQuickAdd}
                    cookingBadge={qtyCooking ? `Dimasak (x${qtyCooking})` : undefined}
                  />
                );
              })}
            </div>
          </section>
        ) : (
          /* ========================================================
             FULL CATALOG / ACTIVE ORDER DISH LIST (Screen 1c)
             ======================================================== */
          <div className="space-y-5 pt-1">
            {/* Section: Daftar Menu Resto */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#09090B]">Daftar Menu Resto</h2>
                <button
                  type="button"
                  className="text-[12px] font-medium text-zinc-500 transition-colors hover:text-zinc-700"
                >
                  Filter
                </button>
              </div>

              <div className="space-y-2.5">
                {/* 1. Butter Chicken Masala */}
                {popularDishes.length > 0 && (
                  <DishMenuCard
                    key={popularDishes[0].id}
                    tableId={tableParam}
                    item={popularDishes[0]}
                    onQuickAdd={handleQuickAdd}
                    cookingBadge={hasActiveKitchenOrder ? "Dimasak (x2)" : undefined}
                    customSubtitle="★ 4.9 · Sedang disiapkan chef"
                    imageOverride="/images/dishes/butter-chicken-menu.png"
                  />
                )}

                {/* 2. Garlic Butter Naan */}
                {popularDishes.length > 1 && (
                  <DishMenuCard
                    key={popularDishes[1].id}
                    tableId={tableParam}
                    item={popularDishes[1]}
                    onQuickAdd={handleQuickAdd}
                    cookingBadge={hasActiveKitchenOrder ? "Dimasak (x1)" : undefined}
                    customSubtitle="★ 4.8 · Roti tandoor hangat"
                    imageOverride="/images/dishes/garlic-naan-menu.png"
                  />
                )}

                {/* Remaining Popular Dishes */}
                {popularDishes.slice(2).map((dish) => (
                  <DishMenuCard
                    key={dish.id}
                    tableId={tableParam}
                    item={dish}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>
            </section>

            {/* Section: Camilan & Sides */}
            {snacksAndSides.length > 0 && (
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
            )}

            {/* Section: Minuman Dingin */}
            {coldBeverages.length > 0 && (
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15px] font-semibold text-[#09090B]">Minuman Dingin Segar</h2>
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
            )}

            {/* Section: Makanan Utama Lainnya */}
            {mainDishes.length > 0 && (
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15px] font-semibold text-[#09090B]">
                    Makanan Utama Lainnya
                  </h2>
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
            )}
          </div>
        )}
      </main>

      {/* Screen 1c: Active Order Tracker Dock ($358 x 62px) */}
      {hasActiveKitchenOrder ? (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
          <div className="pointer-events-auto flex h-[64px] w-full items-center justify-between gap-3 rounded-[18px] border border-[#E4E4E7] bg-white px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
            {/* Left: Chef hat icon + Status text stack */}
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#FEF3C7] text-[#B45309]">
                <ChefHat className="size-5" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
                  <span className="text-[13px] font-semibold text-[#09090B]">Sedang Dimasak</span>
                </div>
                <p className="text-[11.5px] text-zinc-500">
                  Estimasi ~{activeBatch?.estimatedMinutes || 12} mnt · {formattedTable}
                </p>
              </div>
            </div>

            {/* Right: Amber Button Lacak Dapur */}
            <Link
              href={`/qr/${tableParam}/status` as Route}
              className="flex h-[42px] items-center gap-1.5 rounded-[12px] bg-[#F59E0B] px-4 text-[13px] font-semibold text-white shadow-xs transition-all hover:bg-[#D97706] active:scale-98"
            >
              <Clock className="size-4 text-white" />
              <span>Lacak Dapur</span>
            </Link>
          </div>
        </div>
      ) : (
        /* Screen 1: Sticky Floating Cart Dock ($358 x 58px) */
        <FloatingCartDock tableId={tableParam} />
      )}
    </div>
  );
}

export default function CustomerMenuPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#FAFAFA]" />}>
      <CustomerMenuContent />
    </Suspense>
  );
}
