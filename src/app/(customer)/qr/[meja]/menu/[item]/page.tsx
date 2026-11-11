"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useParams } from "next/navigation";
import { ChevronLeft, Minus, Plus, ShoppingCart } from "lucide-react";

import { MOCK_CUSTOMER_MENU } from "@/features/customer/data/mock-menu";
import { CustomModifierDrawer } from "@/features/customer/components/custom-modifier-drawer";

// Standard Portion Options (Small, Medium, Big) matching Figcraft Frame 2
const SIZE_OPTIONS: { id: string; label: string; priceDelta: number }[] = [
  { id: "size-small", label: "Small", priceDelta: -8000 },
  { id: "size-medium", label: "Medium", priceDelta: 0 },
  { id: "size-big", label: "Big", priceDelta: 16000 },
];

export default function ItemDetailPage() {
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-04";
  const itemSlug = (params?.item as string) || "butter-chicken";

  // Find dish by slug, fallback to Butter Chicken if not found
  const menuItem = MOCK_CUSTOMER_MENU.find((m) => m.slug === itemSlug) || MOCK_CUSTOMER_MENU[0];

  // Default initial quantity is 1 for fresh dish selection
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string>("size-medium");
  const [isCustomDrawerOpen, setIsCustomDrawerOpen] = useState<boolean>(false);

  // Calculate dynamic price based on size delta & quantity
  const activeSize = SIZE_OPTIONS.find((s) => s.id === selectedSize) || SIZE_OPTIONS[1];
  const unitPrice = Math.max(menuItem.price + activeSize.priceDelta, 5000);
  const totalPrice = unitPrice * quantity;

  const handleMinus = () => {
    if (quantity > 1) {
      setQuantity((q) => q - 1);
    }
  };

  const handlePlus = () => {
    setQuantity((q) => q + 1);
  };

  const handleAddToCart = () => {
    // Open Frame 3 Kustomisasi & Modifier drawer bottom sheet directly on page
    setIsCustomDrawerOpen(true);
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] text-[#09090B]">
      {/* 1. Header Navigation Bar (Without fake status bar) */}
      <header className="relative flex items-center justify-between px-4 pt-4 pb-2">
        <Link
          href={`/qr/${tableParam}/menu` as Route}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Menu"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Details</h1>
        {/* Right spacer for symmetry */}
        <div className="size-9" />
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-5 pt-1 pb-28">
        {/* 2. Info Row: Title & Stepper */}
        <div className="flex items-start justify-between gap-3 pt-2">
          {/* Title Stack */}
          <div className="flex flex-col">
            <span className="text-[12px] font-normal text-[#71717A]">
              Your Orders · Meja {tableParam}
            </span>
            <h2 className="mt-0.5 text-[24px] font-semibold tracking-tight text-[#09090B]">
              {menuItem.name}
            </h2>
          </div>

          {/* Qty Stack with Stepper */}
          <div className="flex flex-col items-center">
            <span className="text-[11px] font-medium text-[#71717A]">Qty</span>
            <div className="mt-1 flex h-[34px] items-center gap-2.5 rounded-full border border-[#E4E4E7] bg-white px-2.5 shadow-2xs">
              <button
                type="button"
                onClick={handleMinus}
                className="flex size-5 items-center justify-center font-semibold text-zinc-700 transition-colors hover:text-black active:scale-90"
                aria-label="Kurangi Jumlah"
              >
                <Minus className="size-3.5" />
              </button>
              <span className="min-w-[14px] text-center font-mono text-[13.5px] font-semibold text-[#09090B]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={handlePlus}
                className="flex size-5 items-center justify-center font-semibold text-zinc-800 transition-colors hover:text-black active:scale-90"
                aria-label="Tambah Jumlah"
              >
                <Plus className="size-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 3. Circular Food Dish Plate (Center Hero) */}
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

        {/* 4. White Content Sheet: About the food */}
        <section className="mt-2 space-y-3">
          <h3 className="text-[17px] font-semibold tracking-tight text-[#09090B]">
            About the food
          </h3>
          <p className="text-[13px] leading-relaxed text-[#52525B]">
            {menuItem.detailedStory || menuItem.description}
          </p>

          {/* Size Pills (Small, Medium, Big) */}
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
                        ? "border border-amber-500/40 border-t-white/40 bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                        : "border border-[#E4E4E7] bg-white text-[#09090B] hover:bg-zinc-50"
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

      {/* 5. Sticky Bottom Action Dock (358 x 58px) */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="pointer-events-auto flex h-[58px] w-full items-center justify-between rounded-[16px] border border-[#E4E4E7] bg-white px-4 shadow-[0_8px_24px_rgba(0,0,0,0.1)]">
          {/* Left: Price Stack */}
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-[#71717A]">Harga</span>
            <span className="font-mono text-[18px] font-semibold text-[#09090B] tabular-nums">
              Rp {totalPrice.toLocaleString("id-ID")}
            </span>
          </div>

          {/* Right: Amber Button (#F59E0B) */}
          <button
            type="button"
            onClick={handleAddToCart}
            className="flex h-[44px] items-center justify-center gap-2 rounded-[12px] border border-amber-500/40 border-t-white/30 bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-5 text-[13.5px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all hover:brightness-105 active:scale-95"
          >
            <ShoppingCart className="size-4" />
            <span>Tambah Pesanan</span>
          </button>
        </div>
      </div>

      {/* Frame 3 Kustomisasi & Modifier Drawer Bottom Sheet */}
      <CustomModifierDrawer
        tableParam={tableParam}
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
