"use client";

import type { RefObject } from "react";
import Image from "next/image";
import { LayoutGroup, motion } from "motion/react";
import { Search, RotateCcw, LayoutGrid, List, Plus, UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";
import { DishCard } from "@/components/shared/dish-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ORDER_CATEGORIES } from "../utils/order-calculations";
import type { CatalogDish } from "../types";

interface OrderCatalogPanelProps {
  searchInputRef: RefObject<HTMLInputElement | null>;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onReset: () => void;
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
  viewMode: "grid" | "list";
  onViewModeChange: (mode: "grid" | "list") => void;
  filteredDishes: CatalogDish[];
  onAddDish: (dish: CatalogDish) => void;
}

export function OrderCatalogPanel({
  searchInputRef,
  searchQuery,
  onSearchChange,
  onReset,
  activeCategory,
  onCategoryChange,
  viewMode,
  onViewModeChange,
  filteredDishes,
  onAddDish,
}: OrderCatalogPanelProps) {
  return (
    <div className="flex min-w-0 shrink-0 flex-col p-4 md:flex-1 md:overflow-hidden md:p-5 lg:p-6">
      {/* Search Input Bar + Reset Button */}
      <div className="flex items-center gap-3">
        <div className="relative flex flex-1 items-center">
          <Search className="pointer-events-none absolute left-3.5 z-10 size-4 text-[#71717A]" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search dishes, drinks or modifiers"
            className="border-specular-neutral h-10 w-full rounded-[10px] bg-[#F4F4F5] pr-16 pl-10 text-[length:var(--fs-pos-input)] text-[#09090B] shadow-2xs outline-hidden [--input-bg:#F4F4F5] placeholder:text-[#71717A] focus-visible:ring-2 focus-visible:ring-[#2563EB]/25 dark:bg-zinc-900 dark:text-zinc-100 dark:[--input-bg:#18181B]"
          />
          <kbd className="border-specular-neutral pointer-events-none absolute right-2.5 rounded-[6px] bg-white px-1.5 py-0.5 font-mono text-[length:var(--fs-pos-2xs)] font-semibold whitespace-nowrap text-[#71717A] shadow-2xs dark:bg-zinc-800 dark:text-zinc-300">
            ⌘ K
          </kbd>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="flex h-10 items-center gap-1.5 rounded-xl px-3 text-[length:var(--fs-pos-sm)] font-semibold text-[#71717A] transition hover:bg-[#F4F4F5] hover:text-[#09090B] active:scale-95 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          <RotateCcw className="size-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Category Filter Rail (Smooth Highlighted Morph Pill) */}
      <div className="mt-4 select-none">
        <LayoutGroup id="pos-order-category-tabs">
          <div
            role="tablist"
            aria-label="Filter kategori menu"
            className="inline-flex max-w-full [scrollbar-width:none] flex-nowrap items-center gap-1 overflow-x-auto rounded-full bg-[#F4F4F5]/90 p-1 ring-1 ring-[#E4E4E7]/85 ring-inset dark:bg-zinc-900/90 dark:ring-zinc-800 [&::-webkit-scrollbar]:hidden"
          >
            {ORDER_CATEGORIES.map((cat, idx) => {
              const isActive = activeCategory.toLowerCase() === cat.toLowerCase();
              return (
                <motion.button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  whileTap={{ scale: 0.97 }}
                  onClick={(e) => {
                    onCategoryChange(cat);
                    e.currentTarget.scrollIntoView({
                      behavior: "smooth",
                      block: "nearest",
                      inline: "center",
                    });
                  }}
                  onKeyDown={(e) => {
                    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                    e.preventDefault();
                    const dir = e.key === "ArrowRight" ? 1 : -1;
                    const nextIdx = (idx + dir + ORDER_CATEGORIES.length) % ORDER_CATEGORIES.length;
                    const nextCat = ORDER_CATEGORIES[nextIdx];
                    onCategoryChange(nextCat);
                    const tabs = e.currentTarget.parentElement?.querySelectorAll('[role="tab"]');
                    const targetTab = tabs?.[nextIdx] as HTMLElement | undefined;
                    targetTab?.focus();
                    targetTab?.scrollIntoView({
                      behavior: "smooth",
                      block: "nearest",
                      inline: "center",
                    });
                  }}
                  className={cn(
                    "relative inline-flex h-[32px] shrink-0 cursor-pointer items-center justify-center rounded-full px-3.5 text-[length:var(--fs-pos-md)] whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]",
                    isActive
                      ? "font-semibold text-white dark:text-zinc-950"
                      : "font-medium text-[#52525B] hover:bg-white/75 hover:text-[#09090B] dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="pos-order-category-active-pill"
                      transition={{ type: "spring", stiffness: 440, damping: 34, mass: 0.85 }}
                      className="pointer-events-none absolute inset-0 z-0 rounded-full bg-linear-to-b from-[#27272A] to-[#09090B] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_6px_rgba(9,9,11,0.2)] dark:from-zinc-100 dark:to-white dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_4px_rgba(0,0,0,0.25)]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </motion.button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      {/* Subheader: All dishes + View Mode Toggle */}
      <div className="mt-5 mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-[length:var(--fs-pos-section)] font-bold tracking-[-0.025em] text-[#09090B] dark:text-zinc-100">
            All dishes
          </h3>
          <span className="rounded-md bg-[#F4F4F5] px-2 py-0.5 text-[length:var(--fs-pos-2xs)] font-semibold text-[#71717A] tabular-nums dark:bg-zinc-800 dark:text-zinc-300">
            {filteredDishes.length}
          </span>
        </div>

        <div className="flex items-center rounded-[8px] bg-[#F4F4F5] p-[3px] shadow-2xs dark:bg-zinc-800">
          <button
            type="button"
            onClick={() => onViewModeChange("grid")}
            title="Grid View"
            className={`flex size-6.5 items-center justify-center rounded-[6px] transition ${
              viewMode === "grid"
                ? "border-specular-neutral bg-white text-[#09090B] shadow-2xs dark:bg-zinc-900 dark:text-zinc-100"
                : "text-[#71717A] hover:text-[#09090B] dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            <LayoutGrid className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("list")}
            title="List View"
            className={`flex size-6.5 items-center justify-center rounded-[6px] transition ${
              viewMode === "list"
                ? "border-specular-neutral bg-white text-[#09090B] shadow-2xs dark:bg-zinc-900 dark:text-zinc-100"
                : "text-[#71717A] hover:text-[#09090B] dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            <List className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Dishes Catalog Area */}
      <div className="@container pr-1 md:flex-1 md:overflow-y-auto">
        {filteredDishes.length === 0 ? (
          <EmptyState
            icon={<UtensilsCrossed className="size-8 text-zinc-300" />}
            title="Tidak ada hidangan yang cocok"
            description="Coba ganti kata kunci pencarian atau kategori."
            className="h-64 border-none"
          />
        ) : viewMode === "grid" ? (
          <motion.div
            key={`grid-${activeCategory}`}
            initial={{ opacity: 0.65, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-2 gap-3.5 pb-4 @min-[580px]:grid-cols-3 @min-[790px]:grid-cols-4 @min-[1150px]:grid-cols-5"
          >
            {filteredDishes.map((dish) => (
              <DishCard
                key={dish.id}
                name={dish.name}
                category={dish.displayCategory || dish.category}
                prepTime={dish.prepTime}
                price={dish.price}
                imageUrl={dish.imageUrl}
                isPopular={dish.isPopular}
                onClick={() => onAddDish(dish)}
                onAdd={() => onAddDish(dish)}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key={`list-${activeCategory}`}
            initial={{ opacity: 0.65, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 gap-3.5 pb-4 md:grid-cols-2"
          >
            {filteredDishes.map((dish) => (
              <div
                key={dish.id}
                onClick={() => onAddDish(dish)}
                className="border-specular-neutral group relative flex h-[76px] cursor-pointer items-center justify-between rounded-[12px] bg-white p-2 pr-3 transition hover:shadow-xs active:scale-[0.99] dark:bg-card"
              >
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
                        <span className="inline-flex shrink-0 items-center rounded-[4px] bg-[#09090B] px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-white uppercase">
                          POPULAR
                        </span>
                      )}
                    </div>
                    <span className="text-[11.5px] text-[#71717A] dark:text-zinc-400">
                      {dish.displayCategory || dish.category} · {dish.prepTime}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="text-sm font-semibold text-[#09090B] tabular-nums dark:text-zinc-100">
                    ${dish.price.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddDish(dish);
                    }}
                    className="border-specular-neutral flex size-8 items-center justify-center rounded-[8px] bg-white text-[#09090B] shadow-2xs transition hover:scale-105 hover:bg-[#F4F4F5] active:scale-95 dark:bg-zinc-900 dark:text-white"
                    title={`Tambah ${dish.name}`}
                  >
                    <Plus className="size-3.5 stroke-[2]" />
                  </button>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
