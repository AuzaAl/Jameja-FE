"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { ChevronLeft, ShoppingCart } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { QuantityStepper } from "@/components/shared/quantity-stepper";
import { fetchQrMenu, mapQrCategoriesToCustomerMenu } from "@/features/customer/api";
import { MOCK_CUSTOMER_MENU } from "@/features/customer/data/mock-menu";
import { CustomModifierDrawer } from "@/features/customer/components/custom-modifier-drawer";
import { queryKeys } from "@/lib/query-keys";

const SIZE_OPTIONS: { id: string; label: string; priceDelta: number }[] = [
  { id: "size-small", label: "Small", priceDelta: -8000 },
  { id: "size-medium", label: "Medium", priceDelta: 0 },
  { id: "size-big", label: "Big", priceDelta: 16000 },
];

export interface ItemDetailViewProps {
  tableId: string;
  itemSlug: string;
}

export function ItemDetailView({ tableId, itemSlug }: ItemDetailViewProps) {
  const menuQuery = useQuery({
    queryKey: queryKeys.menu.list({ search: tableId }),
    queryFn: () => fetchQrMenu(tableId),
    retry: false,
  });

  const liveItems = useMemo(
    () => mapQrCategoriesToCustomerMenu(menuQuery.data?.categories ?? []),
    [menuQuery.data],
  );

  const menuItem =
    liveItems.find((m) => m.slug === itemSlug || m.id === itemSlug) ||
    MOCK_CUSTOMER_MENU.find((m) => m.slug === itemSlug) ||
    liveItems[0] ||
    MOCK_CUSTOMER_MENU[0];

  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string>("size-medium");
  const [isCustomDrawerOpen, setIsCustomDrawerOpen] = useState<boolean>(false);

  const activeSize = SIZE_OPTIONS.find((s) => s.id === selectedSize) || SIZE_OPTIONS[1];
  const unitPrice = Math.max(menuItem.price + activeSize.priceDelta, 5000);
  const totalPrice = unitPrice * quantity;

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] text-[#09090B]">
      <header className="relative flex items-center justify-between px-4 pt-4 pb-2">
        <Link
          href={`/qr/${tableId}/menu` as Route}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Menu"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Details</h1>
        <div className="size-9" />
      </header>

      <main className="flex-1 px-5 pt-1 pb-28">
        <div className="flex items-start justify-between gap-3 pt-2">
          <div className="flex flex-col">
            <span className="text-[12px] font-normal text-[#71717A]">
              Your Orders · Meja {tableId}
            </span>
            <h2 className="mt-0.5 text-[24px] font-semibold tracking-tight text-[#09090B]">
              {menuItem.name}
            </h2>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-[11px] font-medium text-[#71717A]">Qty</span>
            <QuantityStepper
              min={1}
              value={quantity}
              onChange={setQuantity}
              className="mt-1 bg-white shadow-2xs"
            />
          </div>
        </div>

        <div className="relative my-6 flex justify-center">
          <div className="relative size-[215px] overflow-hidden rounded-full border-4 border-white shadow-[0_16px_36px_rgba(0,0,0,0.14)]">
            {menuItem.image ? (
              <Image
                src={menuItem.image}
                alt={menuItem.name}
                fill
                priority
                sizes="215px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-tr from-amber-100 via-orange-50 to-white text-6xl select-none">
                🍛
              </div>
            )}
          </div>
        </div>

        <section className="mt-2 space-y-3">
          <h3 className="text-[17px] font-semibold tracking-tight text-[#09090B]">
            About the food
          </h3>
          <p className="text-[13px] leading-relaxed text-[#52525B]">
            {menuItem.detailedStory || menuItem.description}
          </p>

          <div className="pt-2">
            <div className="flex w-full items-center gap-2.5">
              {SIZE_OPTIONS.map((size) => {
                const isActive = selectedSize === size.id;
                return (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => setSelectedSize(size.id)}
                    className={`h-[38px] flex-1 rounded-full text-[13px] font-semibold transition-all active:scale-95 ${
                      isActive
                        ? "border-specular-status bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] [--specular-color:#F59E0B]"
                        : "border-specular-neutral bg-white text-[#09090B] hover:bg-zinc-50"
                    }`}
                  >
                    {size.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex h-[58px] w-full items-center justify-between rounded-[16px] bg-white px-4 shadow-[0_8px_24px_rgba(0,0,0,0.1)]">
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-[#71717A]">Harga</span>
            <span className="font-mono text-[18px] font-semibold text-[#09090B] tabular-nums">
              Rp {totalPrice.toLocaleString("id-ID")}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsCustomDrawerOpen(true)}
            className="border-specular-status flex h-[44px] items-center justify-center gap-2 rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-5 text-[13.5px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-95"
          >
            <ShoppingCart className="size-4" />
            <span>Tambah Pesanan</span>
          </button>
        </div>
      </div>

      <CustomModifierDrawer
        tableParam={tableId}
        isOpen={isCustomDrawerOpen}
        onClose={() => setIsCustomDrawerOpen(false)}
        menuItem={menuItem}
        quantity={quantity}
        sizeId={selectedSize}
        sizePriceDelta={activeSize.priceDelta}
        sizeName={activeSize.label}
      />
    </div>
  );
}
