"use client";

import { useMemo, useEffect, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useParams, useSearchParams } from "next/navigation";
import { Coffee, Utensils, Cookie, Croissant, LayoutGrid, ChefHat, Clock } from "lucide-react";
import { toast } from "sonner";

import { HeaderDarkCard } from "@/features/customer/components/header-dark-card";
import { DishMenuCard } from "@/features/customer/components/dish-menu-card";
import { FloatingCartDock } from "@/features/customer/components/floating-cart-dock";
import { MOCK_CUSTOMER_MENU } from "@/features/customer/data/mock-menu";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import type { CustomerMenuItem } from "@/features/customer/types";

// Category definitions matching Figcraft Frame 1 & updated design
const CATEGORY_TILES = [
  { id: "Minuman", label: "Minuman", icon: Coffee },
  { id: "Makanan", label: "Makanan", icon: Utensils },
  { id: "Camilan", label: "Camilan", icon: Cookie },
  { id: "Roti", label: "Roti", icon: Croissant },
  { id: "Lainnya", label: "Lainnya", icon: LayoutGrid },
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
    resetSession,
    demoPopulateSession,
  } = useCustomerStore();

  const isForceNew = searchParams.get("state") === "new";
  const isForceActive =
    searchParams.get("state") === "active" || searchParams.get("pesanan") === "aktif";
  const isReset = searchParams.get("reset") === "1" || searchParams.get("reset") === "true";

  useEffect(() => {
    if (isReset) {
      resetSession();
    }
  }, [isReset, resetSession]);

  // Screen 1c active mode condition: active only if real batches exist in kitchen or forced active
  const hasActiveKitchenOrder =
    !isForceNew && (isForceActive || (batches.length > 0 && sessionStatus === "in_kitchen"));

  const activeBatch = batches[batches.length - 1];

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
      } else if (selectedCategory === "Makanan") {
        matchCategory = item.category === "Makanan";
      } else if (selectedCategory === "Roti") {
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
    selectedCategory === "Semua" || !selectedCategory ? "Minuman" : selectedCategory;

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
        searchPlaceholder="Cari hidangan favorit Anda..."
        showCart={true}
        unreadCount={1}
      />

      {/* Main Container */}
      <main className="flex-1 space-y-4 px-4 pt-3.5">
        {/* Kitchen Status Banner (Pesanan Utama Sedang Dimasak di Dapur) */}
        {hasActiveKitchenOrder && (
          <div
            className="relative flex h-[74px] items-center gap-3 overflow-hidden rounded-[16px] bg-white px-[14px] py-[12px] shadow-2xs"
            style={{
              border: "1px solid transparent",
              backgroundImage:
                "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #F59E0B 0%, rgba(245, 158, 11, 0.15) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            {/* Clipped Cat Chef Avatar (90.38x86.37 @ -11.38, 1.32 inside 74px card) */}
            <div className="pointer-events-none absolute top-[1.5px] -left-[11.5px] h-[86.5px] w-[90.5px] select-none">
              <Image
                src="/images/cat-chef-cooking.png"
                alt="Pesanan Utama Sedang Dimasak"
                fill
                sizes="91px"
                className="object-contain"
                priority
              />
            </div>
            {/* Spacer matching 48x48 flow slot */}
            <div className="size-[48px] shrink-0" aria-hidden="true" />
            <div className="min-w-0 space-y-0.5">
              <h3 className="text-[12.5px] leading-tight font-semibold text-[#78350F]">
                Pesanan Utama Sedang Dimasak di Dapur
              </h3>
              <p className="text-[11px] leading-tight text-[#92400E]">
                Estimasi selesai ~{activeBatch?.estimatedMinutes || 12} mnt.
              </p>
            </div>
          </div>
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
                      ? "border border-amber-500/40 border-t-white/40 bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_8px_rgba(245,158,11,0.25)]"
                      : "border border-[#E4E4E7] bg-white text-zinc-500 hover:bg-zinc-50"
                  }`}
                >
                  <IconComp className={`size-5 ${isActive ? "text-white" : "text-zinc-600"}`} />
                  <span
                    className={`text-[11px] font-medium tracking-tight ${
                      isActive ? "font-semibold text-white" : "text-zinc-600"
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
        ) : (
          /* ========================================================
             FULL CATALOG / MENU POPULER (Matching latest design)
             ======================================================== */
          <div className="space-y-5 pt-1">
            {/* Section: Menu Populer */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#09090B]">Menu Populer</h2>
                <button
                  type="button"
                  onClick={() => setSelectedCategory("Semua Menu")}
                  className="text-[12px] font-medium text-zinc-400 transition-colors hover:text-zinc-600"
                >
                  Lihat Semua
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
                    customSubtitle="★ 4.9 · 1.2k+ Terjual"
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
                    customSubtitle="★ 4.8 · 850+ Terjual"
                    imageOverride="/images/dishes/garlic-naan-menu.png"
                  />
                )}

                {/* 3. Third Popular Dish (or repeat Butter Chicken as in design artboard) */}
                {popularDishes.length > 2 ? (
                  <DishMenuCard
                    key={popularDishes[2].id}
                    tableId={tableParam}
                    item={popularDishes[2]}
                    onQuickAdd={handleQuickAdd}
                    customSubtitle="★ 4.9 · 1.2k+ Terjual"
                  />
                ) : (
                  popularDishes.length > 0 && (
                    <DishMenuCard
                      key={`${popularDishes[0].id}-dup`}
                      tableId={tableParam}
                      item={popularDishes[0]}
                      onQuickAdd={handleQuickAdd}
                      customSubtitle="★ 4.9 · 1.2k+ Terjual"
                      imageOverride="/images/dishes/butter-chicken-menu.png"
                    />
                  )
                )}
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

        {/* Subtle QA & Testing Helper */}
        <div className="flex items-center justify-center gap-3 pt-6 pb-24 text-[11px] text-zinc-400">
          <button
            type="button"
            onClick={() => {
              resetSession();
              toast.info("Sesi meja di-reset ke kondisi awal (Menu Baru).");
            }}
            className="underline underline-offset-2 transition-colors hover:text-zinc-700"
          >
            Reset Alur Awal
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={() => {
              demoPopulateSession();
              toast.success("Sesi demo pesanan aktif diaktifkan.");
            }}
            className="underline underline-offset-2 transition-colors hover:text-zinc-700"
          >
            Muat Contoh Pesanan Aktif
          </button>
        </div>
      </main>

      {/* Screen 1c: Active Order Tracker Dock ($358 x 64px) */}
      {hasActiveKitchenOrder ? (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
          <div className="pointer-events-auto flex h-[64px] w-full items-center justify-between gap-3 rounded-[20px] border border-zinc-200/80 bg-white px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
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
