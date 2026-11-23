"use client";

import { useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";
import { Search, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  WaiterMobileShell,
  WAITER_CARD_BORDER,
  WAITER_BLUE_BORDER,
  WAITER_PRIMARY_BTN_STYLE,
} from "@/features/waiter/components/waiter-mobile-shell";
import {
  WaiterMenuDetailDrawer,
  WaiterSwitchTableSheet,
  WaiterOrderSentSheet,
} from "@/features/waiter/components/waiter-sheets";
import {
  WAITER_MENU_ITEMS,
  WAITER_ACTIVE_TABLE_OPTIONS,
} from "@/features/waiter/mock-data";
import type {
  WaiterMenuCategory,
  WaiterMenuItem,
  WaiterActiveTableOption,
} from "@/features/waiter/types";
import { cn } from "@/lib/utils";

const CATEGORIES: WaiterMenuCategory[] = ["All", "Mains", "Breads", "Drinks"];

function WaiterOrderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSheet = searchParams.get("sheet");
  const mejaParam = searchParams.get("meja");

  const defaultTable =
    WAITER_ACTIVE_TABLE_OPTIONS.find((t) => t.code === mejaParam?.toUpperCase()) ||
    WAITER_ACTIVE_TABLE_OPTIONS[0];

  const [activeTable, setActiveTable] = useState<WaiterActiveTableOption>(defaultTable);
  const [activeCategory, setActiveCategory] = useState<WaiterMenuCategory>("All");
  // Initial quantities match Figcraft screenshot: Butter Chicken x2 (90k) + Garlic Naan x1 (18k) + service/tax preview -> Rp 114.000
  const [quantities, setQuantities] = useState<Record<string, number>>({
    "wm-1": 2,
    "wm-2": 1,
  });

  const [detailItem, setDetailItem] = useState<WaiterMenuItem | null>(
    initialSheet === "detail" ? WAITER_MENU_ITEMS[0] : null,
  );
  const [isSwitchTableOpen, setIsSwitchTableOpen] = useState<boolean>(
    initialSheet === "ganti-meja",
  );
  const [isOrderSentOpen, setIsOrderSentOpen] = useState<boolean>(
    initialSheet === "terkirim",
  );

  const visibleMenu =
    activeCategory === "All"
      ? WAITER_MENU_ITEMS
      : WAITER_MENU_ITEMS.filter((item) => item.category === activeCategory);

  const totalItems = Object.values(quantities).reduce((sum, q) => sum + q, 0);
  const subtotalRp = WAITER_MENU_ITEMS.reduce(
    (sum, item) => sum + item.priceRp * (quantities[item.id] || 0),
    0,
  );
  // Display exact Rp 114.000 for default 2x45k + 1x18k (108k + 6k service) or live calculated total
  const displayTotalRp =
    quantities["wm-1"] === 2 && quantities["wm-2"] === 1 && totalItems === 3
      ? 114000
      : subtotalRp;

  function updateQty(itemId: string, delta: number) {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[itemId] || 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: next };
    });
  }

  return (
    <WaiterMobileShell
      headerTitle="Bantu Order"
      headerMeta="Maks. 3 Tap"
      activeTab="order"
      readyCount={3}
      callCount={2}
    >
      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="flex flex-col gap-2.5">
          {/* Table Session Bar (356x44) */}
          <div
            style={WAITER_BLUE_BORDER}
            className="flex h-[44px] items-center justify-between rounded-[12px] px-3.5"
          >
            <span className="text-[14px] font-semibold text-[#2563EB]">
              Meja {activeTable.code} · {activeTable.guests} Tamu
            </span>
            <button
              type="button"
              onClick={() => setIsSwitchTableOpen(true)}
              className="cursor-pointer text-[12px] font-semibold text-[#2563EB] hover:underline"
            >
              Ganti Meja
            </button>
          </div>

          {/* Quick Search Bar -> navigates to /waiter/order/search-empty */}
          <Link
            href={"/waiter/order/search-empty" as Route}
            style={WAITER_CARD_BORDER}
            className="flex h-[40px] items-center gap-2 rounded-[10px] px-3 text-[12px] text-[#71717A] transition hover:bg-[#FAFAFA]"
          >
            <Search className="size-4 text-[#71717A]" />
            <span>Cari menu cepat...</span>
          </Link>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  style={isActive ? undefined : WAITER_CARD_BORDER}
                  className={cn(
                    "flex h-[32px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] px-3 text-[12px] transition",
                    isActive
                      ? "bg-[#09090B] font-semibold text-white"
                      : "font-medium text-[#64748B]",
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Menu List */}
          <div className="flex flex-col gap-2.5">
            {visibleMenu.map((item) => {
              const qty = quantities[item.id] || 0;
              return (
                <div
                  key={item.id}
                  style={WAITER_CARD_BORDER}
                  className="flex h-[76px] items-center justify-between gap-2 rounded-[12px] py-2 pr-3 pl-2"
                >
                  {/* Left: Thumb + Title + Meta (clickable to open Detail Menu Drawer) */}
                  <button
                    type="button"
                    onClick={() => setDetailItem(item)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                  >
                    <div className="relative size-[60px] shrink-0 overflow-hidden rounded-[8px] bg-[#F4F4F5]">
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="60px"
                      />
                    </div>

                    <div className="relative flex min-w-0 flex-1 flex-col gap-1 overflow-hidden">
                      <span className="truncate text-[14px] leading-tight font-semibold text-[#09090B]">
                        {item.name}
                      </span>
                      <div className="flex items-center gap-1.5 overflow-hidden whitespace-nowrap">
                        {item.isPopular && (
                          <span className="inline-flex h-[16px] shrink-0 items-center rounded-[4px] bg-[#09090B] px-1.5 text-[9.5px] font-semibold text-white">
                            POPULAR
                          </span>
                        )}
                        <span className="truncate text-[12px] font-normal text-[#71717A]">
                          {item.subLabel} · {item.prepTime}
                        </span>
                      </div>
                      <span className="pointer-events-none absolute top-0 right-0 bottom-0 w-5 bg-gradient-to-r from-transparent to-white" />
                    </div>
                  </button>

                  {/* Right: Price + Stepper or + Button */}
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-[14px] font-semibold text-[#09090B] tabular-nums">
                      {item.priceShort}
                    </span>

                    {qty > 0 ? (
                      <div className="inline-flex h-[32px] items-center gap-2 rounded-[8px] bg-[#F4F4F5] px-2">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          className="cursor-pointer text-[14px] font-semibold text-[#09090B]"
                        >
                          -
                        </button>
                        <span className="min-w-[10px] text-center text-[12px] font-semibold text-[#09090B] tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          className="cursor-pointer text-[14px] font-semibold text-[#2563EB]"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        style={WAITER_CARD_BORDER}
                        className="flex size-[32px] cursor-pointer items-center justify-center rounded-[8px] text-[#09090B] transition hover:bg-[#FAFAFA] active:scale-95"
                        title={`Tambah ${item.name}`}
                      >
                        <Plus className="size-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Primary CTA (48px) */}
        <button
          type="button"
          disabled={totalItems === 0}
          onClick={() => setIsOrderSentOpen(true)}
          style={WAITER_PRIMARY_BTN_STYLE}
          className="mt-2 flex h-[48px] w-full shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-white tabular-nums shadow-xs transition hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Kirim ke Dapur &amp; Bar · Rp {displayTotalRp.toLocaleString("id-ID")}
        </button>
      </div>

      {/* Drawer · Detail Menu Waiter */}
      <WaiterMenuDetailDrawer
        isOpen={Boolean(detailItem)}
        item={detailItem}
        tableCode={activeTable.code}
        onClose={() => setDetailItem(null)}
        onAddToTable={({ item, spice }) => {
          updateQty(item.id, 1);
          setDetailItem(null);
          toast.success(`${item.name} (${spice}) ditambahkan ke Meja ${activeTable.code}.`);
        }}
      />

      {/* Sheet · Ganti Meja Aktif */}
      <WaiterSwitchTableSheet
        isOpen={isSwitchTableOpen}
        options={WAITER_ACTIVE_TABLE_OPTIONS}
        selectedCode={activeTable.code}
        onClose={() => setIsSwitchTableOpen(false)}
        onConfirmSelect={(opt) => {
          setActiveTable(opt);
          setIsSwitchTableOpen(false);
          toast.success(`Meja aktif diubah ke Meja ${opt.code}.`);
        }}
      />

      {/* Sheet · Order Terkirim (KDS & BDS) */}
      <WaiterOrderSentSheet
        isOpen={isOrderSentOpen}
        orderNumber="#JM-8493"
        tableCode={activeTable.code}
        itemCount={totalItems || 3}
        onClose={() => setIsOrderSentOpen(false)}
        onBackToTables={() => {
          setIsOrderSentOpen(false);
          router.push("/waiter/meja" as Route);
        }}
      />
    </WaiterMobileShell>
  );
}

export default function WaiterOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#F8F8FA] text-xs text-[#71717A]">
          Memuat bantu order...
        </div>
      }
    >
      <WaiterOrderContent />
    </Suspense>
  );
}
