"use client";

import { useMemo, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";
import { Coffee, Utensils, Cookie, Croissant, LayoutGrid, ChefHat, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { HeaderDarkCard } from "@/features/customer/components/header-dark-card";
import { DishMenuCard } from "@/features/customer/components/dish-menu-card";
import { FloatingCartDock } from "@/features/customer/components/floating-cart-dock";
import {
  clearStoredQrSessionToken,
  fetchQrMenu,
  mapQrCategoriesToCustomerMenu,
} from "@/features/customer/api";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import type { CustomerMenuItem } from "@/features/customer/types";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";

const CATEGORY_TILES = [
  { id: "Minuman", label: "Minuman", icon: Coffee },
  { id: "Makanan", label: "Makanan", icon: Utensils },
  { id: "Camilan", label: "Camilan", icon: Cookie },
  { id: "Roti", label: "Roti", icon: Croissant },
  { id: "Lainnya", label: "Lainnya", icon: LayoutGrid },
] as const;

const PROMO_BANNERS = [
  {
    id: "paket-spesial",
    eyebrow: "Diskon Terbatas!",
    title: "Paket Spesial JaMeja",
    subtitle: "Diskon 25% Butter Chicken & Naan hangat",
    cta: "Pesan Sekarang",
    slug: "butter-chicken",
    image: "/images/dishes/butter-chicken.png",
  },
  {
    id: "segar-siang",
    eyebrow: "Promo Minuman",
    title: "Mango Lassi & Mocktail",
    subtitle: "Hemat Rp 15.000 dengan kode JAMEJA15",
    cta: "Lihat Menu",
    slug: "mango-lassi",
    image: "/images/dishes/mango-lassi.png",
  },
  {
    id: "naan-hangat",
    eyebrow: "Favorit Meja",
    title: "Garlic Butter Naan",
    subtitle: "Dipanggang fresh dari tandoor dapur kami",
    cta: "Pesan Sekarang",
    slug: "garlic-butter-naan",
    image: "/images/dishes/garlic-naan.png",
  },
] as const;

export interface CustomerMenuViewProps {
  tableId: string;
}

export function CustomerMenuView({ tableId }: CustomerMenuViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activePromoIdx, setActivePromoIdx] = useState(0);

  const menuQuery = useQuery({
    queryKey: queryKeys.menu.list({ search: tableId }),
    queryFn: () => fetchQrMenu(tableId),
    retry: false,
  });

  const { sessionQuery, isExpiredOrInvalid } = useQrSessionGuard(tableId);

  useEffect(() => {
    const err = menuQuery.isError ? toApiError(menuQuery.error) : null;
    if (err && (err.status === 404 || err.status === 409)) {
      router.replace(`/qr/${encodeURIComponent(tableId)}/expired` as Route);
    }
  }, [menuQuery.isError, menuQuery.error, router, tableId]);

  const formattedTable =
    sessionQuery.data?.table.code ??
    menuQuery.data?.table.code ??
    (tableId.startsWith("T-") && tableId.length === 3 ? `T-0${tableId.slice(2)}` : tableId);

  const liveMenuItems = useMemo(() => {
    const items = mapQrCategoriesToCustomerMenu(menuQuery.data?.categories ?? []);
    return items.map((item, idx) =>
      idx < 3 && !item.isSoldOut ? { ...item, isPopular: true } : item,
    );
  }, [menuQuery.data]);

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
      clearStoredQrSessionToken(tableId);
      resetSession();
    }
  }, [isReset, resetSession, tableId]);

  const serverSession = sessionQuery.data?.session ?? null;
  const hasActiveKitchenOrder =
    !isForceNew &&
    (isForceActive ||
      Boolean(
        serverSession &&
        (serverSession.items?.length ?? 0) > 0 &&
        serverSession.status !== "paid" &&
        serverSession.status !== "cancelled",
      ) ||
      (batches.length > 0 && sessionStatus === "in_kitchen"));

  const activeBatch = batches[batches.length - 1];

  const handleQuickAdd = (item: CustomerMenuItem) => {
    addToCart({ menuItem: item, quantity: 1 });
    toast.success(`${item.name} ditambahkan ke keranjang`, {
      duration: 1500,
    });
  };

  const popularDishes = useMemo(() => liveMenuItems.filter((i) => i.isPopular), [liveMenuItems]);
  const mainDishes = useMemo(
    () => liveMenuItems.filter((i) => i.category === "Makanan" && !i.isPopular),
    [liveMenuItems],
  );
  const snacksAndSides = useMemo(
    () => liveMenuItems.filter((i) => i.category === "Camilan"),
    [liveMenuItems],
  );
  const coldBeverages = useMemo(
    () => liveMenuItems.filter((i) => i.category === "Minuman"),
    [liveMenuItems],
  );

  const filteredDishes = useMemo(() => {
    if (
      !searchQuery.trim() &&
      (selectedCategory === "Semua" || selectedCategory === "Semua Menu")
    ) {
      return null;
    }
    return liveMenuItems.filter((item) => {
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
  }, [searchQuery, selectedCategory, liveMenuItems]);

  const activeCategory =
    selectedCategory === "Semua" || !selectedCategory ? "Minuman" : selectedCategory;
  const isShowingAll = selectedCategory === "Semua Menu";

  if (isExpiredOrInvalid) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
        Sesi meja berakhir. Mengalihkan...
      </div>
    );
  }

  const handleCategoryClick = (catId: string) => {
    if (activeCategory === catId) {
      setSelectedCategory("Semua Menu");
    } else {
      setSelectedCategory(catId);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B]">
      <HeaderDarkCard
        tableId={tableId}
        displayTableCode={formattedTable}
        showSearch={true}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Cari hidangan favorit Anda..."
        showCart={true}
        unreadCount={1}
      />

      <main className="flex-1 space-y-4 px-4 pt-3.5">
        {hasActiveKitchenOrder && (
          <div className="border-specular-status relative flex h-[74px] items-center gap-3 overflow-hidden rounded-[16px] bg-white px-[14px] py-[12px] shadow-2xs [--specular-color:#F59E0B]">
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

        {/* Promo Carousel Banner */}
        {(() => {
          const promo = PROMO_BANNERS[activePromoIdx];
          return (
            <section aria-label="Promo Spesial" className="space-y-2.5">
              <div className="border-specular-status relative flex items-center justify-between gap-3 overflow-hidden rounded-[18px] bg-gradient-to-br from-[#F59E0B] to-[#F58B0B] px-4 py-4 shadow-xs [--specular-color:#F59E0B]">
                <div className="min-w-0 flex-1 space-y-1">
                  <span className="block text-[11px] font-semibold text-[#78350F]">
                    {promo.eyebrow}
                  </span>
                  <h2 className="text-[17px] leading-tight font-bold tracking-tight text-white">
                    {promo.title}
                  </h2>
                  <p className="text-[11.5px] leading-snug text-white/90">{promo.subtitle}</p>
                  <div className="pt-1.5">
                    <Link
                      href={`/qr/${tableId}/menu/${promo.slug}` as Route}
                      className="inline-flex h-8 items-center justify-center rounded-full bg-[#09090B] px-3.5 text-[11.5px] font-semibold text-white transition hover:bg-zinc-800 active:scale-95"
                    >
                      {promo.cta}
                    </Link>
                  </div>
                </div>

                <div className="relative size-[84px] shrink-0 overflow-hidden rounded-full border-2 border-white/50 bg-white/15 shadow-md">
                  <Image
                    src={promo.image}
                    alt={promo.title}
                    fill
                    unoptimized
                    sizes="84px"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="flex items-center justify-center gap-1.5">
                {PROMO_BANNERS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`Lihat promo ${idx + 1}`}
                    onClick={() => setActivePromoIdx(idx)}
                    className={`h-1.5 cursor-pointer rounded-full transition-all ${
                      activePromoIdx === idx ? "w-4 bg-[#F59E0B]" : "w-1.5 bg-zinc-300"
                    }`}
                  />
                ))}
              </div>
            </section>
          );
        })()}

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#09090B]">Kategori Hidangan</h2>
            <button
              type="button"
              aria-pressed={isShowingAll}
              onClick={() => setSelectedCategory("Semua Menu")}
              className={`cursor-pointer text-[12px] transition-colors ${
                isShowingAll
                  ? "font-semibold text-[#D97706]"
                  : "font-medium text-zinc-400 hover:text-zinc-700"
              }`}
            >
              Lihat Semua
            </button>
          </div>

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
                      ? "border-specular-status bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_8px_rgba(245,158,11,0.25)] [--specular-color:#F59E0B]"
                      : "border-specular-neutral bg-white text-zinc-500 hover:bg-zinc-50"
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
                  tableId={tableId}
                  item={dish}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>
          </section>
        ) : (
          <div className="space-y-5 pt-1">
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#09090B]">Menu Populer</h2>
                <button
                  type="button"
                  aria-pressed={isShowingAll}
                  onClick={() => setSelectedCategory("Semua Menu")}
                  className={`cursor-pointer text-[12px] transition-colors ${
                    isShowingAll
                      ? "font-semibold text-[#D97706]"
                      : "font-medium text-zinc-400 hover:text-zinc-700"
                  }`}
                >
                  Lihat Semua
                </button>
              </div>

              <div className="space-y-2.5">
                {popularDishes.length > 0 && (
                  <DishMenuCard
                    key={popularDishes[0].id}
                    tableId={tableId}
                    item={popularDishes[0]}
                    onQuickAdd={handleQuickAdd}
                    customSubtitle="★ 4.9 · 1.2k+ Terjual"
                    imageOverride="/images/dishes/butter-chicken-menu.png"
                  />
                )}

                {popularDishes.length > 1 && (
                  <DishMenuCard
                    key={popularDishes[1].id}
                    tableId={tableId}
                    item={popularDishes[1]}
                    onQuickAdd={handleQuickAdd}
                    customSubtitle="★ 4.8 · 850+ Terjual"
                    imageOverride="/images/dishes/garlic-naan-menu.png"
                  />
                )}

                {popularDishes.length > 2 ? (
                  <DishMenuCard
                    key={popularDishes[2].id}
                    tableId={tableId}
                    item={popularDishes[2]}
                    onQuickAdd={handleQuickAdd}
                    customSubtitle="★ 4.9 · 1.2k+ Terjual"
                  />
                ) : (
                  popularDishes.length > 0 && (
                    <DishMenuCard
                      key={`${popularDishes[0].id}-dup`}
                      tableId={tableId}
                      item={popularDishes[0]}
                      onQuickAdd={handleQuickAdd}
                      customSubtitle="★ 4.9 · 1.2k+ Terjual"
                      imageOverride="/images/dishes/butter-chicken-menu.png"
                    />
                  )
                )}
              </div>
            </section>

            {snacksAndSides.length > 0 && (
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15px] font-semibold text-[#09090B]">Camilan &amp; Sides</h2>
                </div>
                <div className="space-y-2.5">
                  {snacksAndSides.map((dish) => (
                    <DishMenuCard
                      key={dish.id}
                      tableId={tableId}
                      item={dish}
                      onQuickAdd={handleQuickAdd}
                    />
                  ))}
                </div>
              </section>
            )}

            {coldBeverages.length > 0 && (
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15px] font-semibold text-[#09090B]">Minuman Dingin Segar</h2>
                </div>
                <div className="space-y-2.5">
                  {coldBeverages.map((dish) => (
                    <DishMenuCard
                      key={dish.id}
                      tableId={tableId}
                      item={dish}
                      onQuickAdd={handleQuickAdd}
                    />
                  ))}
                </div>
              </section>
            )}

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
                      tableId={tableId}
                      item={dish}
                      onQuickAdd={handleQuickAdd}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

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

      {hasActiveKitchenOrder ? (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
          <div className="border-specular-neutral pointer-events-auto flex h-[64px] w-full items-center justify-between gap-3 rounded-[20px] bg-white px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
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

            <Link
              href={`/qr/${tableId}/status` as Route}
              className="flex h-[42px] items-center gap-1.5 rounded-[12px] bg-[#F59E0B] px-4 text-[13px] font-semibold text-white shadow-xs transition-all hover:bg-[#D97706] active:scale-98"
            >
              <Clock className="size-4 text-white" />
              <span>Lacak Dapur</span>
            </Link>
          </div>
        </div>
      ) : (
        <FloatingCartDock tableId={tableId} />
      )}
    </div>
  );
}
