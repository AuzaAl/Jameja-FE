"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useParams } from "next/navigation";
import { Sparkles, Flame, ChefHat, ArrowRight } from "lucide-react";
import { toast } from "sonner";

import { HeaderDarkCard } from "@/features/customer/components/header-dark-card";
import { DishMenuCard } from "@/features/customer/components/dish-menu-card";
import { FloatingCartDock } from "@/features/customer/components/floating-cart-dock";
import { CUSTOMER_CATEGORIES, MOCK_CUSTOMER_MENU } from "@/features/customer/data/mock-menu";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import type { CustomerMenuItem } from "@/features/customer/types";

export default function CustomerMenuPage() {
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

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
    toast.success(`${item.name} masuk ke keranjang`, {
      duration: 1800,
    });
  };

  const filteredItems = useMemo(() => {
    return MOCK_CUSTOMER_MENU.filter((item) => {
      const matchCategory =
        selectedCategory === "Semua" ? true : item.category === selectedCategory;
      const matchSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const popularItems = useMemo(() => {
    return MOCK_CUSTOMER_MENU.filter((item) => item.isPopular);
  }, []);

  const hasActiveKitchenOrder = batches.length > 0 && sessionStatus === "in_kitchen";
  const activeBatch = batches[batches.length - 1];

  return (
    <div className="flex min-h-dvh flex-col pb-24">
      {/* 1. Header Dark Card */}
      <HeaderDarkCard
        tableId={tableParam}
        showSearch={true}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Main Content Area */}
      <main className="flex-1 space-y-4 px-4 pt-3.5">
        {/* Screen 1c: Active Kitchen Order Banner */}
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

        {/* Promo Carousel Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-gradient-to-br from-[#18181B] to-[#09090B] p-4 text-white shadow-[0_4px_16px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.15)]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B]/20 px-2.5 py-0.5 text-[10px] font-semibold text-[#F59E0B] ring-1 ring-[#F59E0B]/30">
              <Sparkles className="size-3" />
              Spesial Hari Ini
            </span>
            <span className="font-mono text-[11px] text-zinc-400">Kode: JAMEJA15</span>
          </div>
          <h2 className="mt-2 text-[15px] font-semibold tracking-tight text-white">
            Diskon 15% Semua Menu Kari & Roti
          </h2>
          <p className="mt-0.5 text-[12px] text-zinc-300">
            Dapatkan potongan otomatis di keranjang untuk pesanan meja Anda.
          </p>

          <div className="mt-3 flex items-center gap-1.5">
            <span className="h-1.5 w-5 rounded-full bg-[#F59E0B]" />
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
          </div>
        </div>

        {/* Category Pills Row */}
        <div>
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-[13px] font-semibold tracking-tight text-[#09090B]">
              Kategori Hidangan
            </h3>
            {selectedCategory !== "Semua" && (
              <button
                type="button"
                onClick={() => setSelectedCategory("Semua")}
                className="text-[12px] font-semibold text-[#F59E0B] hover:underline"
              >
                Reset Filter
              </button>
            )}
          </div>
          <div className="-mx-4 no-scrollbar flex items-center gap-2 overflow-x-auto px-4 pb-1">
            {CUSTOMER_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 rounded-full px-4 py-2 text-[12.5px] tracking-tight transition-all active:scale-95 ${
                    isActive
                      ? "bg-[#09090B] font-semibold text-white shadow-2xs"
                      : "border border-zinc-200/80 bg-white font-medium text-zinc-600 hover:border-zinc-300"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Popular Dishes Section (only when on Semua and no search query) */}
        {selectedCategory === "Semua" && searchQuery === "" && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Flame className="size-4 text-[#F59E0B]" />
                <h3 className="text-[14px] font-semibold tracking-tight text-[#09090B]">
                  Menu Populer JaMeja
                </h3>
              </div>
              <span className="text-[11.5px] text-zinc-500">Paling disukai</span>
            </div>
            <div className="space-y-2.5">
              {popularItems.map((item) => (
                <DishMenuCard
                  key={item.id}
                  tableId={tableParam}
                  item={item}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>
          </div>
        )}

        {/* All / Filtered Menu Section */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-semibold tracking-tight text-[#09090B]">
              {selectedCategory === "Semua" ? "Daftar Menu" : `Menu ${selectedCategory}`}
            </h3>
            <span className="font-mono text-[11.5px] text-zinc-500">
              {filteredItems.length} hidangan
            </span>
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200/80 bg-white p-8 text-center">
              <p className="text-[13px] font-medium text-zinc-600">
                Tidak ada menu ditemukan untuk &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("Semua");
                }}
                className="mt-2 text-[12px] font-semibold text-[#F59E0B]"
              >
                Lihat Semua Menu
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredItems.map((item) => (
                <DishMenuCard
                  key={item.id}
                  tableId={tableParam}
                  item={item}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Floating Bottom Cart / Kitchen Tracker Dock */}
      <FloatingCartDock tableId={tableParam} />
    </div>
  );
}
