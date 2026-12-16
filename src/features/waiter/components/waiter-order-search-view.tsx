"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { fetchMenus } from "@/features/admin/menu/api";
import { queryKeys } from "@/lib/query-keys";
import { mapMenuDtoToWaiterItem } from "../api";
import { WaiterMobileShell, WAITER_CARD_BORDER, WAITER_BLUE_BORDER } from "./waiter-mobile-shell";
import { WaiterMenuDetailDrawer } from "./waiter-sheets";
import type { WaiterMenuItem } from "../types";

export function WaiterOrderSearchView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const menusQuery = useQuery({
    queryKey: queryKeys.menu.list(),
    queryFn: fetchMenus,
  });

  const allItems = useMemo(
    () =>
      (menusQuery.data ?? [])
        .filter((m) => m.is_available && !m.is_sold_out)
        .map(mapMenuDtoToWaiterItem),
    [menusQuery.data],
  );

  const [query, setQuery] = useState<string>(initialQuery);
  const [detailItem, setDetailItem] = useState<WaiterMenuItem | null>(null);

  const trimmed = query.trim();
  const results = useMemo(() => {
    if (!trimmed) return [];
    const q = trimmed.toLowerCase();
    return allItems.filter(
      (item) => item.name.toLowerCase().includes(q) || item.subLabel.toLowerCase().includes(q),
    );
  }, [allItems, trimmed]);

  return (
    <WaiterMobileShell
      hideBottomNav
      customHeader={
        <header className="shrink-0 border-b border-[#E4E4E7] bg-white px-4 pt-4 pb-3.5 md:px-6">
          <div className="mx-auto flex w-full max-w-4xl items-center gap-2.5">
            <Link
              href={"/waiter/order" as Route}
              style={{
                background:
                  "linear-gradient(#F8F8FA, #F8F8FA) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
                border: "1px solid transparent",
              }}
              className="flex size-[44px] shrink-0 items-center justify-center rounded-[12px] text-[#09090B]"
              title="Kembali"
            >
              <ChevronLeft className="size-5" />
            </Link>

            <div
              style={WAITER_BLUE_BORDER}
              className="flex h-[44px] flex-1 items-center justify-between rounded-[12px] px-3"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <Search className="size-4 shrink-0 text-[#2563EB]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ketik nama menu..."
                  autoFocus
                  className="w-full bg-transparent text-[14px] font-semibold text-[#09090B] placeholder:font-normal placeholder:text-[#71717A] focus:outline-none"
                />
              </div>
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    router.push("/waiter/order/search-empty" as Route);
                  }}
                  className="ml-1 cursor-pointer text-[#64748B] hover:text-[#09090B]"
                  title="Hapus"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
          </div>

          {trimmed && (
            <div className="mx-auto mt-3 flex w-full max-w-4xl items-center justify-between text-[12px]">
              <span className="font-medium text-[#64748B]">
                Hasil untuk &quot;{trimmed}&quot; ({results.length} menu)
              </span>
              <span className="font-semibold text-[#52525B]">
                {searchParams.get("meja") ? `Meja ${searchParams.get("meja")}` : "Katalog Menu"}
              </span>
            </div>
          )}
        </header>
      }
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 p-4 md:p-6">
        {!trimmed ? (
          <div className="flex flex-col gap-3.5">
            <span className="text-[14px] font-semibold text-[#09090B]">Menu Populer Outlet</span>
            <div className="flex flex-wrap gap-2">
              {allItems.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setQuery(item.name)}
                  style={WAITER_CARD_BORDER}
                  className="flex h-[36px] cursor-pointer items-center rounded-full px-3 text-[12px] font-medium whitespace-nowrap text-[#09090B]"
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        ) : results.length === 0 ? (
          <div className="py-12 text-center text-[13px] text-[#71717A]">
            Tidak ada menu untuk &quot;{trimmed}&quot;.
          </div>
        ) : (
          results.map((item, idx) => {
            const isHighlighted = idx === 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setDetailItem(item)}
                style={
                  isHighlighted
                    ? {
                        background:
                          "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #2563EB 0%, rgba(37,99,235,0.10) 100%) border-box",
                        border: "1px solid transparent",
                      }
                    : WAITER_CARD_BORDER
                }
                className="flex h-[76px] w-full cursor-pointer items-center justify-between gap-2 rounded-[12px] py-2 pr-3 pl-2 text-left transition active:scale-[0.99]"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="relative size-[60px] shrink-0 overflow-hidden rounded-[8px] bg-[#F4F4F5]">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      unoptimized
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
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-[14px] font-semibold text-[#09090B] tabular-nums">
                    {item.priceShort}
                  </span>
                  <span
                    style={isHighlighted ? WAITER_BLUE_BORDER : WAITER_CARD_BORDER}
                    className="flex size-[32px] items-center justify-center rounded-[8px]"
                  >
                    <ChevronRight
                      className={isHighlighted ? "size-4 text-[#2563EB]" : "size-4 text-[#09090B]"}
                    />
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>

      <WaiterMenuDetailDrawer
        isOpen={Boolean(detailItem)}
        item={detailItem}
        tableCode="T-04"
        onClose={() => setDetailItem(null)}
        onAddToTable={({ item, spice }) => {
          setDetailItem(null);
          toast.success(`${item.name} (${spice}) ditambahkan ke Meja T-04.`);
          router.push("/waiter/order" as Route);
        }}
      />
    </WaiterMobileShell>
  );
}
