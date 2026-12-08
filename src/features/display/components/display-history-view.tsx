"use client";

import { useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { Clock, RotateCcw, Search } from "lucide-react";
import { fetchMenus, resolveMenuImageUrl, type MenuDto } from "@/features/admin/menu/api";
import { useUiStore } from "@/stores/ui-store";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";
import { DisplayBoardSubheader } from "@/features/display/components/display-board-subheader";
import { DisplayEmptyState } from "@/features/display/components/display-empty-state";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";

export interface DisplayHistoryItem {
  name: string;
  qty: number;
  modifier?: string;
}

export interface DisplayHistoryOrder {
  id: string;
  orderNumber: string;
  type: "Dine-in" | "Takeaway" | "Online";
  source: string;
  station: string;
  status: string;
  items: DisplayHistoryItem[];
  elapsedSeconds: number;
  isLate?: boolean;
  createdAt: number;
  completedAt?: number;
}

interface DisplayHistoryViewProps {
  header: ReactNode;
  title: string;
  subtitle?: string;
  orders: DisplayHistoryOrder[];
  stationTabs: string[];
  onRecallToReady: (orderId: string) => void;
  activeSidebarItem?: "kitchen" | "bar";
}

function formatCompletedTime(order: DisplayHistoryOrder): string {
  const ts = order.completedAt ?? order.createdAt;
  if (ts > 0) {
    return `Selesai ${new Date(ts).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  }
  const mins = Math.floor(order.elapsedSeconds / 60);
  const secs = order.elapsedSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function OrderMenuThumbnails({
  items,
  menuByName,
  station,
  orderSeed,
}: {
  items: DisplayHistoryItem[];
  menuByName: Map<string, MenuDto>;
  station: "kitchen" | "bar";
  orderSeed: number;
}) {
  const resolvedThumbs = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ src: string; alt: string }> = [];

    items.forEach((item, idx) => {
      const matched = menuByName.get(item.name.trim().toLowerCase());
      const src = resolveMenuImageUrl(matched, station, orderSeed + idx);
      if (!seen.has(src)) {
        seen.add(src);
        list.push({ src, alt: item.name });
      }
    });

    if (list.length === 0) {
      list.push({ src: resolveMenuImageUrl(null, station, orderSeed), alt: "Menu" });
    }
    return list;
  }, [items, menuByName, station, orderSeed]);

  const primary = resolvedThumbs[0]!;
  const secondary = resolvedThumbs[1];
  const extraCount = items.length > 2 ? items.length - 2 : 0;

  if (!secondary) {
    return (
      <div className="border-specular-neutral relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted shadow-2xs">
        <Image
          src={primary.src}
          alt={primary.alt}
          fill
          unoptimized
          sizes="56px"
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div className="relative flex size-14 shrink-0 items-center justify-center">
      <div className="border-specular-neutral absolute top-0 left-0 size-10 overflow-hidden rounded-[10px] bg-muted shadow-xs">
        <Image
          src={primary.src}
          alt={primary.alt}
          fill
          unoptimized
          sizes="40px"
          className="object-cover"
        />
      </div>
      <div className="border-specular-neutral absolute right-0 bottom-0 size-10 overflow-hidden rounded-[10px] bg-muted shadow-xs ring-2 ring-card">
        <Image
          src={secondary.src}
          alt={secondary.alt}
          fill
          unoptimized
          sizes="40px"
          className="object-cover"
        />
        {extraCount > 0 && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-[11px] font-bold text-white tabular-nums">
            +{extraCount}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Simple distance-readable history screen matching KDS / BDS board layout,
 * `--fs-kds-*` typography tokens, semantic telemetry colors, and `>=44px` touch controls.
 */
export function DisplayHistoryView({
  header,
  title,
  orders,
  stationTabs,
  onRecallToReady,
  activeSidebarItem = "kitchen",
}: DisplayHistoryViewProps) {
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);

  const [query, setQuery] = useState("");
  const [selectedStation, setSelectedStation] = useState<string>("Semua");
  const [newestFirst, setNewestFirst] = useState(true);

  const menusQuery = useQuery({
    queryKey: queryKeys.menu.list({}),
    queryFn: fetchMenus,
    staleTime: 5 * 60 * 1000,
  });

  const menuByName = useMemo(() => {
    const map = new Map<string, MenuDto>();
    for (const m of menusQuery.data ?? []) {
      map.set(m.name.trim().toLowerCase(), m);
    }
    return map;
  }, [menusQuery.data]);

  const servedOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders
      .filter((o) => o.status === "served")
      .filter((o) => selectedStation === "Semua" || o.station === selectedStation)
      .filter((o) => {
        if (!q) return true;
        return (
          o.orderNumber.toLowerCase().includes(q) ||
          o.source.toLowerCase().includes(q) ||
          o.items.some((item) => item.name.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => (newestFirst ? b.createdAt - a.createdAt : a.createdAt - b.createdAt));
  }, [orders, query, selectedStation, newestFirst]);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background font-sans antialiased">
      <PosSidebarNavigation
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeItem={activeSidebarItem}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {header}

        <DisplayBoardSubheader
          title={title}
          countText={`${servedOrders.length} selesai`}
          filterTabs={stationTabs}
          filterAriaLabel="Filter stasiun"
          selectedFilter={selectedStation}
          onSelectFilter={setSelectedStation}
          sortLabel={newestFirst ? "Terbaru dulu" : "Terlama dulu"}
          sortPressed={newestFirst}
          onToggleSort={() => setNewestFirst((v) => !v)}
          leadingControls={
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari order, meja, menu..."
                aria-label="Cari riwayat tiket"
                className="border-specular-neutral h-[44px] w-60 rounded-xl bg-background pr-3.5 pl-10 text-[length:var(--fs-kds-meta)] font-medium text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:outline-none"
              />
            </div>
          }
        />

        {servedOrders.length === 0 ? (
          <DisplayEmptyState station={activeSidebarItem} mode="history" />
        ) : (
          <main className="flex-1 overflow-y-auto bg-gradient-to-b from-background to-muted/50 p-6">
            <div className="border-specular-neutral mx-auto max-w-[1440px] overflow-hidden rounded-2xl bg-card shadow-sm">
              <div className="divide-y divide-border">
                {servedOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition hover:bg-muted/35"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <OrderMenuThumbnails
                        items={order.items}
                        menuByName={menuByName}
                        station={activeSidebarItem}
                        orderSeed={Number(order.id) || 0}
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-[length:var(--fs-kds-order)] font-bold tracking-[-0.02em] text-foreground tabular-nums">
                            {order.orderNumber}
                          </span>
                          <span className="rounded-lg bg-muted px-2.5 py-0.5 text-[length:var(--fs-kds-meta)] font-semibold text-foreground">
                            {order.source}
                          </span>
                          <span className="rounded-lg border border-border px-2.5 py-0.5 text-[length:var(--fs-kds-meta)] font-medium text-muted-foreground">
                            {order.station}
                          </span>
                        </div>

                        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">
                          {order.items.map((item, idx) => (
                            <li
                              key={`${order.id}-${idx}`}
                              className="flex items-baseline gap-2 text-[length:var(--fs-kds-item)] leading-snug font-semibold text-foreground"
                            >
                              <span className="inline-flex shrink-0 items-center justify-center rounded-md bg-muted px-2 py-0.5 font-bold text-foreground tabular-nums">
                                {item.qty}×
                              </span>
                              <span>{item.name}</span>
                              {item.modifier && (
                                <span className="text-[length:var(--fs-kds-modifier)] font-medium text-amber-900 dark:text-amber-300">
                                  · {item.modifier}
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-3">
                      <div className="flex min-h-[38px] items-center gap-1.5 rounded-lg bg-muted px-3 font-mono text-[length:var(--fs-kds-timer)] font-bold text-foreground tabular-nums">
                        <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
                        <span>{formatCompletedTime(order)}</span>
                      </div>

                      <span
                        className={cn(
                          "inline-flex min-h-[38px] items-center rounded-full px-3 text-[length:var(--fs-kds-meta)] font-bold",
                          order.isLate
                            ? "bg-[#FEF3C7] text-[#92400E] dark:bg-amber-950/60 dark:text-amber-300"
                            : "bg-[#ECFDF5] text-[#065F46] dark:bg-emerald-950/60 dark:text-emerald-300",
                        )}
                      >
                        {order.isLate ? "Lewat SLA" : "Tepat Waktu"}
                      </span>

                      <button
                        type="button"
                        onClick={() => onRecallToReady(order.id)}
                        className="border-specular-neutral inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-card px-4 text-[length:var(--fs-kds-cta)] font-semibold text-foreground shadow-2xs transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-[0.98]"
                      >
                        <RotateCcw className="size-4" aria-hidden="true" />
                        <span>Kembalikan ke Ready</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
