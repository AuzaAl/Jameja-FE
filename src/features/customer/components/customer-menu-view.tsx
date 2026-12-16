"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import {
  Bell,
  Cake,
  ChefHat,
  Clock,
  Coffee,
  Cookie,
  Croissant,
  CupSoda,
  Flame,
  LayoutGrid,
  ReceiptText,
  Salad,
  Soup,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  fetchQrMenu,
  fetchQrNotifications,
  mapQrCategoriesToCustomerMenu,
  type QrPromoBannerDto,
} from "@/features/customer/api";
import { DishMenuCard } from "@/features/customer/components/dish-menu-card";
import { FloatingCartDock } from "@/features/customer/components/floating-cart-dock";
import { HeaderDarkCard } from "@/features/customer/components/header-dark-card";
import { useQrRoute } from "@/features/customer/qr-context";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import type { CustomerMenuItem } from "@/features/customer/types";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";

const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  utensils: Utensils,
  coffee: Coffee,
  cookie: Cookie,
  croissant: Croissant,
  flame: Flame,
  "cup-soda": CupSoda,
  soup: Soup,
  salad: Salad,
  cake: Cake,
  "layout-grid": LayoutGrid,
};

function resolveCategoryIcon(iconKey?: string | null, slug?: string): LucideIcon {
  if (iconKey && CATEGORY_ICON_MAP[iconKey]) {
    return CATEGORY_ICON_MAP[iconKey];
  }
  const normalized = (slug ?? "").toLowerCase();
  if (normalized.includes("minum") || normalized.includes("drink")) return Coffee;
  if (normalized.includes("camil") || normalized.includes("snack")) return Cookie;
  if (normalized.includes("roti") || normalized.includes("bread")) return Croissant;
  if (normalized.includes("dessert") || normalized.includes("kue")) return Cake;
  return Utensils;
}

export interface CustomerMenuViewProps {
  tableId: string;
}

export function CustomerMenuView({ tableId }: CustomerMenuViewProps) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableId);
  const { searchQuery, setSearchQuery, selectedCategory, setSelectedCategory, addToCart, cart } =
    useCustomerStore();

  const [promoIndex, setPromoIndex] = useState(0);

  const { sessionQuery, isExpiredOrInvalid, effectiveToken } = useQrSessionGuard(tableId, {
    refetchInterval: 20_000,
  });

  const menuQuery = useQuery({
    queryKey: ["qr-menu", effectiveToken],
    queryFn: () => fetchQrMenu(effectiveToken),
    enabled: Boolean(effectiveToken) && !isExpiredOrInvalid,
    retry: false,
    staleTime: 30_000,
  });

  const notifQuery = useQuery({
    queryKey: ["qr-notifications", effectiveToken],
    queryFn: () => fetchQrNotifications(effectiveToken),
    enabled: Boolean(effectiveToken) && !isExpiredOrInvalid,
    retry: false,
    staleTime: 30_000,
  });

  const backendCategories = useMemo(
    () => menuQuery.data?.categories ?? [],
    [menuQuery.data?.categories],
  );
  const promos = useMemo<QrPromoBannerDto[]>(
    () => menuQuery.data?.promos ?? [],
    [menuQuery.data?.promos],
  );

  const liveMenuItems = useMemo<CustomerMenuItem[]>(
    () => mapQrCategoriesToCustomerMenu(backendCategories),
    [backendCategories],
  );

  useEffect(() => {
    if (promos.length <= 1) return;
    const interval = setInterval(() => {
      setPromoIndex((prev) => (prev + 1) % promos.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [promos.length]);

  const formattedTable =
    menuQuery.data?.table.code ?? sessionQuery.data?.table.code ?? qrRoute.tableCode;
  const outletName = menuQuery.data?.outlet?.name ?? qrRoute.outlet?.name ?? "JaMeja";

  const hasCart = cart.length > 0;
  const serverSession = sessionQuery.data?.session ?? null;
  const isOrderActive = Boolean(
    serverSession && ["new", "preparing", "ready", "served"].includes(serverSession.status),
  );

  const activeCategorySlug =
    selectedCategory && selectedCategory !== "Semua" ? selectedCategory : "Semua";

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return liveMenuItems.filter((item) => {
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      const matchCategory =
        activeCategorySlug === "Semua" ||
        item.categorySlug === activeCategorySlug ||
        item.category === activeCategorySlug;
      return matchQuery && matchCategory;
    });
  }, [activeCategorySlug, liveMenuItems, searchQuery]);

  const handleQuickAdd = (item: CustomerMenuItem) => {
    if (item.isSoldOut) return;
    addToCart({ menuItem: item, quantity: 1 });
    toast.success(`${item.name} ditambahkan ke keranjang`, { duration: 1800 });
  };

  const handlePromoAction = (promo: QrPromoBannerDto) => {
    if (promo.target_menu_id) {
      router.push(qrRoute.buildPath(`menu/${promo.target_menu_id}`) as Route);
      return;
    }
    if (promo.voucher_code) {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        void navigator.clipboard.writeText(promo.voucher_code);
      }
      toast.success(`Kode ${promo.voucher_code} disalin`, {
        description: "Tempelkan di kolom Kode Promo saat checkout di keranjang.",
      });
    }
  };

  if (isExpiredOrInvalid) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
        Sesi meja berakhir. Mengalihkan...
      </div>
    );
  }

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B]">
      <HeaderDarkCard
        tableId={effectiveToken}
        displayTableCode={formattedTable}
        outletName={outletName}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        unreadCount={notifQuery.data?.unread_count ?? 0}
      />

      <main className="flex-1 space-y-4 px-4 pt-4">
        {/* Dynamic Promo Carousel from Backend CMS — hidden completely when no active promos */}
        {promos.length > 0 && (
          <section className="relative w-full">
            <div className="overflow-hidden rounded-[18px]">
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{ transform: `translateX(-${(promoIndex % promos.length) * 100}%)` }}
              >
                {promos.map((promo) => (
                  <div
                    key={promo.id}
                    className="relative flex min-h-[126px] w-full shrink-0 items-center justify-between gap-3 overflow-hidden bg-[#18181B] px-4 py-4 text-white"
                  >
                    <div className="relative z-10 flex min-w-0 flex-1 flex-col items-start">
                      {promo.badge_text && (
                        <span className="text-[10.5px] font-medium tracking-wider text-amber-400 uppercase">
                          {promo.badge_text}
                        </span>
                      )}
                      <h2 className="mt-0.5 line-clamp-1 text-[16px] font-semibold tracking-tight text-white">
                        {promo.title}
                      </h2>
                      {promo.subtitle && (
                        <p className="mt-0.5 line-clamp-2 text-[12px] text-zinc-300">
                          {promo.subtitle}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => handlePromoAction(promo)}
                        className="mt-2.5 inline-flex h-[30px] items-center justify-center rounded-lg bg-[#F59E0B] px-3.5 text-[11.5px] font-semibold whitespace-nowrap text-white transition hover:brightness-105 active:scale-95"
                      >
                        {promo.target_menu_id
                          ? "Lihat Menu"
                          : promo.voucher_code
                            ? `Salin ${promo.voucher_code}`
                            : "Lihat Promo"}
                      </button>
                    </div>

                    {promo.image_url && (
                      <div className="relative size-[82px] shrink-0 overflow-hidden rounded-xl border border-white/15 bg-zinc-800">
                        <Image
                          src={promo.image_url}
                          alt={promo.title}
                          fill
                          sizes="82px"
                          className="object-cover"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {promos.length > 1 && (
              <div className="mt-2 flex items-center justify-center gap-1.5">
                {promos.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPromoIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === promoIndex % promos.length ? "w-4 bg-[#18181B]" : "w-1.5 bg-zinc-300"
                    }`}
                    aria-label={`Promo ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Quick Table Actions (Single Clean Row) */}
        <section className="grid grid-cols-2 gap-2">
          <Link
            href={qrRoute.buildPath("panggil") as Route}
            className="border-specular-neutral flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-white px-3 text-[12.5px] font-semibold whitespace-nowrap text-[#18181B] shadow-2xs transition hover:bg-zinc-50 active:scale-98"
          >
            <Bell className="size-4 shrink-0 text-[#18181B]" />
            <span>Panggil Pelayan</span>
          </Link>
          <Link
            href={qrRoute.buildPath("bill") as Route}
            className="border-specular-neutral flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-white px-3 text-[12.5px] font-semibold whitespace-nowrap text-[#18181B] shadow-2xs transition hover:bg-zinc-50 active:scale-98"
          >
            <ReceiptText className="size-4 shrink-0 text-[#18181B]" />
            <span>Tagihan Meja</span>
          </Link>
        </section>

        {/* 100% Dynamic Categories from Backend menu_categories */}
        {backendCategories.length > 0 && (
          <section>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold tracking-tight text-[#09090B]">
                Kategori Hidangan
              </h2>
              {activeCategorySlug !== "Semua" && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory("Semua")}
                  className="text-[12px] font-medium whitespace-nowrap text-[#71717A] hover:text-[#09090B]"
                >
                  Lihat Semua
                </button>
              )}
            </div>

            <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1">
              <button
                type="button"
                onClick={() => setSelectedCategory("Semua")}
                className={`flex h-[38px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-[12.5px] font-semibold whitespace-nowrap transition active:scale-95 ${
                  activeCategorySlug === "Semua"
                    ? "bg-[#18181B] text-white"
                    : "border-specular-neutral bg-white text-[#18181B] hover:bg-zinc-50"
                }`}
              >
                <LayoutGrid className="size-3.5 shrink-0" />
                <span>Semua</span>
              </button>

              {backendCategories.map((cat) => {
                const Icon = resolveCategoryIcon(cat.icon, cat.slug);
                const isSelected = activeCategorySlug === cat.slug;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`flex h-[38px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-[12.5px] font-semibold whitespace-nowrap transition active:scale-95 ${
                      isSelected
                        ? "bg-[#18181B] text-white"
                        : "border-specular-neutral bg-white text-[#18181B] hover:bg-zinc-50"
                    }`}
                  >
                    <Icon className="size-3.5 shrink-0" />
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Menu Listing */}
        {menuQuery.isPending ? (
          <div className="space-y-2.5 pt-1">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-[92px] w-full animate-pulse rounded-[14px] bg-zinc-200/60"
              />
            ))}
          </div>
        ) : searchQuery.trim() || activeCategorySlug !== "Semua" ? (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#09090B]">
                {searchQuery.trim()
                  ? `Hasil Pencarian (${filteredItems.length})`
                  : `${backendCategories.find((c) => c.slug === activeCategorySlug)?.name ?? activeCategorySlug} (${filteredItems.length})`}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("Semua");
                }}
                className="text-[12px] font-medium whitespace-nowrap text-[#71717A] hover:text-[#09090B]"
              >
                Reset
              </button>
            </div>

            {filteredItems.length > 0 ? (
              <div className="space-y-2.5">
                {filteredItems.map((item) => (
                  <DishMenuCard
                    key={item.id}
                    tableId={effectiveToken}
                    item={item}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>
            ) : (
              <div className="border-specular-neutral rounded-[16px] bg-white p-8 text-center">
                <p className="text-[13.5px] font-medium text-[#71717A]">
                  Menu tidak ditemukan untuk kata kunci ini.
                </p>
              </div>
            )}
          </section>
        ) : (
          <div className="space-y-5">
            {backendCategories.map((cat) => {
              const items = liveMenuItems.filter((item) => item.categoryId === cat.id);
              if (items.length === 0) return null;

              return (
                <section key={cat.id}>
                  <div className="mb-2.5 flex items-center justify-between">
                    <h2 className="text-[15px] font-semibold tracking-tight text-[#09090B]">
                      {cat.name}
                    </h2>
                    <span className="text-[12px] text-[#71717A]">{items.length} menu</span>
                  </div>
                  <div className="space-y-2.5">
                    {items.map((item) => (
                      <DishMenuCard
                        key={item.id}
                        tableId={effectiveToken}
                        item={item}
                        onQuickAdd={handleQuickAdd}
                      />
                    ))}
                  </div>
                </section>
              );
            })}

            {liveMenuItems.length === 0 && (
              <div className="border-specular-neutral rounded-[16px] bg-white p-8 text-center">
                <p className="text-[13.5px] font-medium text-[#71717A]">
                  Daftar menu outlet belum tersedia saat ini.
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Dock: Cart takes priority; otherwise single clean Order Status Dock (no colored icon circle, no 2-line wrap) */}
      {hasCart ? (
        <FloatingCartDock tableId={effectiveToken} displayTableCode={formattedTable} />
      ) : isOrderActive && serverSession ? (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
          <div className="border-specular-neutral pointer-events-auto flex min-h-[60px] w-full items-center justify-between gap-2.5 rounded-[16px] bg-white px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div className="border-specular-neutral flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#18181B]">
                <ChefHat className="size-4.5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="size-1.5 shrink-0 rounded-full bg-[#10B981]" />
                  <span className="truncate text-[13px] font-semibold text-[#09090B]">
                    {serverSession.status_label ?? "Pesanan Aktif"}
                  </span>
                </div>
                <p className="truncate text-[11.5px] text-[#71717A]">
                  Meja {formattedTable} · {serverSession.code}
                </p>
              </div>
            </div>

            <Link
              href={qrRoute.buildPath("status") as Route}
              className="flex h-[38px] shrink-0 items-center gap-1.5 rounded-[10px] bg-[#18181B] px-3.5 text-[12.5px] font-semibold whitespace-nowrap text-white transition hover:opacity-95 active:scale-95"
            >
              <Clock className="size-3.5 shrink-0" />
              <span>Lacak Dapur</span>
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
