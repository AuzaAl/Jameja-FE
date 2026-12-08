"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";
import { Search, Plus } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { fetchMenus } from "@/features/admin/menu/api";
import { addOrderItems, createOrder } from "@/features/pos/api";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "cn";
import { mapMenuDtoToWaiterItem, mapTablesToActiveWaiterOptions, useWaiterData } from "../api";
import {
  WaiterMobileShell,
  WAITER_CARD_BORDER,
  WAITER_BLUE_BORDER,
  WAITER_PRIMARY_BTN_STYLE,
} from "./waiter-mobile-shell";
import {
  WaiterMenuDetailDrawer,
  WaiterSwitchTableSheet,
  WaiterOrderSentSheet,
} from "./waiter-sheets";
import type { WaiterActiveTableOption, WaiterMenuCategory, WaiterMenuItem } from "../types";

const CATEGORIES: WaiterMenuCategory[] = ["All", "Mains", "Breads", "Drinks"];

export function WaiterOrderView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const initialSheet = searchParams.get("sheet");
  const mejaParam = searchParams.get("meja");

  const { tablesQuery, ordersQuery, readyCount, callCount } = useWaiterData();
  const menusQuery = useQuery({
    queryKey: queryKeys.menu.list(),
    queryFn: fetchMenus,
  });

  const tableOptions: WaiterActiveTableOption[] = useMemo(
    () => mapTablesToActiveWaiterOptions(tablesQuery.data ?? []),
    [tablesQuery.data],
  );

  const menuItems: WaiterMenuItem[] = useMemo(
    () =>
      (menusQuery.data ?? [])
        .filter((m) => m.is_available && !m.is_sold_out)
        .map(mapMenuDtoToWaiterItem),
    [menusQuery.data],
  );

  const [selectedTableCode, setSelectedTableCode] = useState<string | null>(
    mejaParam ? mejaParam.toUpperCase() : null,
  );

  const activeTable: WaiterActiveTableOption = useMemo(() => {
    const code = selectedTableCode ?? mejaParam?.toUpperCase();
    return (
      tableOptions.find((t) => t.code.toUpperCase() === code) ??
      tableOptions[0] ?? { code: "T-01", guests: 4, meta: "Main Dining" }
    );
  }, [tableOptions, selectedTableCode, mejaParam]);

  const [activeCategory, setActiveCategory] = useState<WaiterMenuCategory>("All");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [notesByMenuId, setNotesByMenuId] = useState<Record<string, string>>({});

  const [detailItem, setDetailItem] = useState<WaiterMenuItem | null>(
    initialSheet === "detail" ? (menuItems[0] ?? null) : null,
  );
  const [isSwitchTableOpen, setIsSwitchTableOpen] = useState<boolean>(
    initialSheet === "ganti-meja",
  );
  const [sentOrderInfo, setSentOrderInfo] = useState<{
    code: string;
    itemCount: number;
  } | null>(null);

  const visibleMenu =
    activeCategory === "All"
      ? menuItems
      : menuItems.filter((item) => item.category === activeCategory);

  const totalItems = Object.values(quantities).reduce((sum, q) => sum + q, 0);
  const subtotalRp = menuItems.reduce(
    (sum, item) => sum + item.priceRp * (quantities[item.id] || 0),
    0,
  );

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

  const submitOrderMutation = useMutation({
    mutationFn: async () => {
      const tableDto = (tablesQuery.data ?? []).find((t) => t.code === activeTable.code);
      if (!tableDto) {
        throw new Error("Pilih meja aktif terlebih dahulu.");
      }

      const itemsPayload = Object.entries(quantities)
        .filter(([, qty]) => qty > 0)
        .map(([menuId, qty]) => ({
          menu_id: Number(menuId),
          quantity: qty,
          notes: notesByMenuId[menuId] ?? null,
        }));

      if (itemsPayload.length === 0) {
        throw new Error("Pilih minimal 1 menu sebelum mengirim pesanan.");
      }

      const activeOrder = (ordersQuery.data ?? []).find(
        (ord) => ord.dining_table_id === tableDto.id,
      );

      if (activeOrder) {
        return addOrderItems(activeOrder.id, itemsPayload);
      }

      return createOrder({
        dining_table_id: tableDto.id,
        notes: `Waiter Order · Meja ${tableDto.code}`,
        items: itemsPayload,
      });
    },
    onSuccess: async (saved) => {
      const count = totalItems;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
      ]);
      setQuantities({});
      setNotesByMenuId({});
      setSentOrderInfo({ code: saved.code, itemCount: count });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  return (
    <WaiterMobileShell
      headerTitle="Bantu Order"
      headerMeta="Maks. 3 Tap"
      activeTab="order"
      readyCount={readyCount}
      callCount={callCount}
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            <div
              style={WAITER_BLUE_BORDER}
              className="flex h-[44px] items-center justify-between rounded-[12px] px-3.5"
            >
              <span className="text-[14px] font-semibold text-[#2563EB]">
                Meja {activeTable.code} · {activeTable.guests} Kursi
              </span>
              <button
                type="button"
                onClick={() => setIsSwitchTableOpen(true)}
                className="cursor-pointer text-[12px] font-semibold text-[#2563EB] hover:underline"
              >
                Ganti Meja
              </button>
            </div>

            <Link
              href={"/waiter/order/search" as Route}
              style={WAITER_CARD_BORDER}
              className="flex h-[44px] items-center gap-2 rounded-[12px] px-3.5 text-[12.5px] text-[#71717A] transition hover:bg-[#FAFAFA]"
            >
              <Search className="size-4 text-[#71717A]" />
              <span>Cari menu cepat...</span>
            </Link>
          </div>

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
                    "flex h-[34px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] px-3.5 text-[12px] transition",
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

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
            {visibleMenu.map((item) => {
              const qty = quantities[item.id] || 0;
              return (
                <div
                  key={item.id}
                  style={WAITER_CARD_BORDER}
                  className="flex h-[76px] items-center justify-between gap-2 rounded-[12px] py-2 pr-3 pl-2"
                >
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
                        <span className="truncate text-[12px] font-normal text-[#71717A]">
                          {item.subLabel} · {item.prepTime}
                        </span>
                      </div>
                      <span className="pointer-events-none absolute top-0 right-0 bottom-0 w-5 bg-gradient-to-r from-transparent to-white" />
                    </div>
                  </button>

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

        <div className="flex justify-end pt-2">
          <button
            type="button"
            disabled={totalItems === 0 || submitOrderMutation.isPending}
            onClick={() => submitOrderMutation.mutate()}
            style={WAITER_PRIMARY_BTN_STYLE}
            className="flex h-[48px] w-full shrink-0 cursor-pointer items-center justify-center rounded-[10px] px-6 text-[13.5px] font-semibold text-white tabular-nums shadow-xs transition hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 md:w-auto md:min-w-[320px]"
          >
            {submitOrderMutation.isPending
              ? "Mengirim ke Dapur & Bar..."
              : `Kirim ke Dapur & Bar · Rp ${subtotalRp.toLocaleString("id-ID")}`}
          </button>
        </div>
      </div>

      <WaiterMenuDetailDrawer
        isOpen={Boolean(detailItem)}
        item={detailItem}
        tableCode={activeTable.code}
        onClose={() => setDetailItem(null)}
        onAddToTable={({ item, spice }) => {
          updateQty(item.id, 1);
          setNotesByMenuId((prev) => ({ ...prev, [item.id]: spice }));
          setDetailItem(null);
          toast.success(`${item.name} (${spice}) ditambahkan ke Meja ${activeTable.code}.`);
        }}
      />

      <WaiterSwitchTableSheet
        isOpen={isSwitchTableOpen}
        options={tableOptions}
        selectedCode={activeTable.code}
        onClose={() => setIsSwitchTableOpen(false)}
        onConfirmSelect={(opt) => {
          setSelectedTableCode(opt.code);
          setIsSwitchTableOpen(false);
          toast.success(`Meja aktif diubah ke Meja ${opt.code}.`);
        }}
      />

      <WaiterOrderSentSheet
        isOpen={Boolean(sentOrderInfo)}
        orderNumber={sentOrderInfo?.code ?? "#JM-NEW"}
        tableCode={activeTable.code}
        itemCount={sentOrderInfo?.itemCount ?? 0}
        onClose={() => setSentOrderInfo(null)}
        onBackToTables={() => {
          setSentOrderInfo(null);
          router.push("/waiter/meja" as Route);
        }}
      />
    </WaiterMobileShell>
  );
}
