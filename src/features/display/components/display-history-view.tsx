"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ArrowUpDown, CheckCircle2, Clock, RotateCcw, Search } from "lucide-react";
import { useUiStore } from "@/stores/ui-store";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";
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
}

interface DisplayHistoryViewProps {
  header: ReactNode;
  title: string;
  subtitle: string;
  orders: DisplayHistoryOrder[];
  stationTabs: string[];
  onRecallToReady: (orderId: string) => void;
  activeSidebarItem?: "kitchen" | "bar";
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function DisplayHistoryView({
  header,
  title,
  subtitle,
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

        {/* Subheader: Title, Search, Station Filter & Sort */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-6 py-3.5">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-lg font-bold tracking-[-0.02em] text-foreground">{title}</h1>
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                {servedOrders.length} selesai
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari order, meja, menu..."
                aria-label="Cari riwayat tiket"
                className="h-9 w-56 rounded-lg border border-border bg-background pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="inline-flex rounded-lg bg-muted p-1">
              {stationTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSelectedStation(tab)}
                  className={cn(
                    "cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition",
                    selectedStation === tab
                      ? "bg-card text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setNewestFirst((v) => !v)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition hover:bg-muted"
            >
              <ArrowUpDown className="size-3.5 text-muted-foreground" />
              {newestFirst ? "Terbaru" : "Terlama"}
            </button>
          </div>
        </div>

        {/* History List */}
        <main className="flex-1 overflow-y-auto px-6 py-5">
          {servedOrders.length === 0 ? (
            <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
              <CheckCircle2 className="size-8 text-muted-foreground" />
              <p className="mt-3 text-sm font-semibold text-foreground">
                Belum ada riwayat tiket selesai
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Tiket yang telah diserahkan dari tab Ready akan otomatis tercatat di sini.
              </p>
            </div>
          ) : (
            <div className="mx-auto max-w-[1400px] overflow-hidden rounded-xl border border-border bg-card">
              <div className="divide-y divide-border">
                {servedOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition hover:bg-muted/40"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-foreground">
                          {order.orderNumber}
                        </span>
                        <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
                          {order.source}
                        </span>
                        <span className="rounded-md border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                          {order.station}
                        </span>
                      </div>

                      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        {order.items.map((item, idx) => (
                          <li key={`${order.id}-${idx}`} className="flex items-center gap-1">
                            <span className="font-semibold text-foreground tabular-nums">
                              {item.qty}×
                            </span>
                            <span>{item.name}</span>
                            {item.modifier && (
                              <span className="text-[11px] text-muted-foreground/80">
                                ({item.modifier})
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <div className="flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 font-mono text-xs font-medium text-foreground tabular-nums">
                        <Clock className="size-3.5 text-muted-foreground" />
                        {formatDuration(order.elapsedSeconds)}
                      </div>

                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          order.isLate
                            ? "bg-[#FEF3C7] text-[#92400E]"
                            : "bg-[#ECFDF5] text-[#065F46]",
                        )}
                      >
                        {order.isLate ? "Lewat SLA" : "Tepat Waktu"}
                      </span>

                      <button
                        type="button"
                        onClick={() => onRecallToReady(order.id)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition hover:bg-muted"
                      >
                        <RotateCcw className="size-3.5" />
                        Kembalikan ke Ready
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
