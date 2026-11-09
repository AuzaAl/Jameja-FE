"use client";

import { useState, useMemo, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { toast } from "sonner";

import { MOCK_CUSTOMER_MENU } from "@/features/customer/data/mock-menu";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import type { CustomerModifierOption } from "@/features/customer/types";

// Topping options matching Figcraft Frame 3 (3. Kustomisasi & Modifier)
const TOPPING_OPTIONS: { id: string; name: string; priceDelta: number; tag: string }[] = [
  { id: "top-mentega", name: "Mentega Kari Gurih", priceDelta: 6000, tag: "+Rp 6k" },
  { id: "top-keju", name: "Keju Melt Panas", priceDelta: 10000, tag: "+Rp 10k" },
  { id: "top-tandoori", name: "Ekstra Tandoori 3pcs", priceDelta: 15000, tag: "+Rp 15k" },
  { id: "top-krim", name: "Krim Kental Asli", priceDelta: 5000, tag: "+Rp 5k" },
  { id: "top-canai", name: "Roti Canai Garing", priceDelta: 10000, tag: "+Rp 10k" },
];

// Optional Drinks matching Figcraft Frame 3
const OPTIONAL_DRINKS: { id: string; name: string; priceDelta: number; label: string }[] = [
  { id: "drink-mango", name: "Mango Lassi", priceDelta: 22000, label: "Mango Lassi · +22k" },
  { id: "drink-chai", name: "Masala Chai", priceDelta: 16000, label: "Masala Chai · +16k" },
  { id: "drink-teh", name: "Es Teh Manis", priceDelta: 10000, label: "Es Teh · +10k" },
];

function CustomModifierContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();

  const tableParam = (params?.meja as string) || "T-04";
  const itemSlug = searchParams.get("item") || "butter-chicken";
  const qtyParam = Math.max(1, parseInt(searchParams.get("qty") || "1", 10));
  const sizeParam = searchParams.get("size") || "size-medium";

  // Find dish by slug, fallback to Butter Chicken
  const menuItem = MOCK_CUSTOMER_MENU.find((m) => m.slug === itemSlug) || MOCK_CUSTOMER_MENU[0];

  const addToCart = useCustomerStore((s) => s.addToCart);

  // States matching Figcraft image: "Keju Melt Panas" selected + "Mango Lassi" companion drink
  const [selectedToppings, setSelectedToppings] = useState<string[]>(["top-keju"]);
  const [selectedDrink, setSelectedDrink] = useState<string | null>("drink-mango");

  // Portion delta calculation
  const portionPriceDelta =
    sizeParam === "size-small" ? -8000 : sizeParam === "size-big" ? 16000 : 0;
  const portionName =
    sizeParam === "size-small" ? "Small" : sizeParam === "size-big" ? "Big" : "Medium";

  // Calculate dynamic total price
  const toppingsPrice = useMemo(() => {
    return selectedToppings.reduce((sum, topId) => {
      const top = TOPPING_OPTIONS.find((t) => t.id === topId);
      return sum + (top?.priceDelta || 0);
    }, 0);
  }, [selectedToppings]);

  const baseUnitPrice = Math.max(menuItem.price + portionPriceDelta, 5000);
  const totalItemPrice = (baseUnitPrice + toppingsPrice) * qtyParam;

  const toggleTopping = (topId: string) => {
    setSelectedToppings((prev) =>
      prev.includes(topId) ? prev.filter((id) => id !== topId) : [...prev, topId],
    );
  };

  const toggleDrink = (drinkId: string) => {
    setSelectedDrink((prev) => (prev === drinkId ? null : drinkId));
  };

  const handleSaveCustomization = () => {
    const selectedMods: CustomerModifierOption[] = selectedToppings
      .map((id) => {
        const top = TOPPING_OPTIONS.find((t) => t.id === id);
        return top ? { id: top.id, name: top.name, priceDelta: top.priceDelta } : null;
      })
      .filter((m): m is CustomerModifierOption => m !== null);

    // Add main customized dish
    addToCart({
      menuItem,
      portion: {
        id: sizeParam,
        name: portionName,
        priceDelta: portionPriceDelta,
      },
      selectedModifiers: selectedMods,
      quantity: qtyParam,
    });

    // If companion drink selected, also add drink to cart
    if (selectedDrink) {
      const drinkOption = OPTIONAL_DRINKS.find((d) => d.id === selectedDrink);
      if (drinkOption) {
        const drinkMenuItem = MOCK_CUSTOMER_MENU.find((m) =>
          m.name.toLowerCase().includes(drinkOption.name.toLowerCase()),
        );
        if (drinkMenuItem) {
          addToCart({
            menuItem: drinkMenuItem,
            quantity: 1,
          });
        }
      }
    }

    toast.success(`Kustomisasi ${menuItem.name} tersimpan`, {
      description: `Masuk ke keranjang Meja ${tableParam}`,
    });

    // Navigate to Frame 4 Cart (matching Figcraft Prototype destination: 17179879005)
    router.push(`/qr/${tableParam}/cart` as Route);
  };

  return (
    <div className="relative flex min-h-dvh flex-col justify-end bg-[#09090B] text-[#09090B] antialiased">
      {/* Top dark overlay backdrop header (dismiss back to detail) */}
      <Link
        href={`/qr/${tableParam}/menu/${itemSlug}` as Route}
        className="flex h-16 w-full items-center justify-between px-5 text-zinc-400 transition-colors hover:text-white"
        aria-label="Kembali ke Detail Hidangan"
      >
        <div className="flex items-center gap-1.5 text-xs font-medium">
          <ChevronLeft className="size-4" />
          <span>Kembali</span>
        </div>
      </Link>

      {/* Main White Sheet (390 x 780px rounded-t-[28px]) */}
      <div className="relative min-h-[calc(100dvh-64px)] w-full overflow-hidden rounded-t-[28px] bg-white px-5 pt-3 pb-28 shadow-[0_-12px_40px_rgba(0,0,0,0.5)]">
        {/* Top Grab Handle (Centered 40x4 pill matching Figcraft Grab Pill) */}
        <div className="flex justify-center pb-4">
          <div className="h-1 w-10 rounded-full bg-[#D4D4D8]" />
        </div>

        {/* Peeking Circular Food Plate on Right Edge (matching Figcraft node 17179878943 & photo) */}
        <div className="pointer-events-none absolute top-[68px] -right-[60px] size-[210px] overflow-hidden rounded-full border-4 border-white shadow-[0_12px_36px_rgba(0,0,0,0.18)]">
          {menuItem.image ? (
            <Image
              src={menuItem.image}
              alt={menuItem.name}
              fill
              sizes="210px"
              priority
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-tr from-amber-100 via-orange-50 to-white text-5xl select-none">
              🍛
            </div>
          )}
        </div>

        {/* Sub Title Stack (max-w-[215px] to prevent overlapping peeking plate) */}
        <div className="relative z-10 max-w-[215px] pt-0.5">
          <span className="text-[12px] font-normal text-[#71717A]">Select topping for</span>
          <h1 className="mt-0.5 text-[20px] font-semibold tracking-tight text-[#09090B]">
            {menuItem.name}
          </h1>
        </div>

        {/* Toppings Stack (210px wide vertical pills matching Figcraft) */}
        <div className="relative z-10 mt-4.5 max-w-[215px] space-y-2">
          {TOPPING_OPTIONS.map((top) => {
            const isSelected = selectedToppings.includes(top.id);
            return (
              <button
                key={top.id}
                type="button"
                onClick={() => toggleTopping(top.id)}
                className={`flex h-[38px] w-full items-center justify-between rounded-full px-3.5 text-[12px] transition-all active:scale-95 ${
                  isSelected
                    ? "bg-[#F59E0B] font-semibold text-white shadow-xs"
                    : "border border-[#E4E4E7] bg-white font-medium text-[#09090B] hover:bg-zinc-50"
                }`}
              >
                <span className="truncate pr-1">{top.name}</span>
                <span
                  className={`font-mono text-[11.5px] font-semibold tabular-nums ${
                    isSelected ? "text-white" : "text-[#09090B]"
                  }`}
                >
                  {top.tag}
                </span>
              </button>
            );
          })}
        </div>

        {/* Optional Drinks Section */}
        <div className="relative z-10 mt-7">
          <h2 className="text-[14px] font-semibold tracking-tight text-[#09090B]">
            Optional drinks
          </h2>
          <div className="mt-2.5 no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {OPTIONAL_DRINKS.map((drink) => {
              const isSelected = selectedDrink === drink.id;
              return (
                <button
                  key={drink.id}
                  type="button"
                  onClick={() => toggleDrink(drink.id)}
                  className={`flex h-[34px] shrink-0 items-center justify-center rounded-full px-3.5 text-[12px] font-semibold transition-all active:scale-95 ${
                    isSelected
                      ? "bg-[#F59E0B] text-white shadow-xs"
                      : "border border-[#E4E4E7] bg-white font-medium text-[#09090B] hover:bg-zinc-50"
                  }`}
                >
                  <span>{drink.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Dock (358 x 58px matching Figcraft Sheet Action Dock) */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="pointer-events-auto flex h-[58px] w-full items-center justify-between rounded-[16px] border border-[#E4E4E7] bg-white px-4 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          {/* Left: Total Item Price Stack */}
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-[#71717A]">Total Item</span>
            <span className="font-mono text-[19px] font-semibold text-[#09090B] tabular-nums">
              Rp {totalItemPrice.toLocaleString("id-ID")}
            </span>
          </div>

          {/* Right: Amber Button (#F59E0B) */}
          <button
            type="button"
            onClick={handleSaveCustomization}
            className="flex h-[44px] min-w-[176px] items-center justify-center rounded-[12px] bg-[#F59E0B] px-5 text-[14px] font-semibold text-white shadow-xs transition-all hover:bg-[#D97706] active:scale-95"
          >
            Simpan Kustomisasi
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CustomModifierPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#09090B] text-xs text-zinc-400">
          Memuat kustomisasi hidangan...
        </div>
      }
    >
      <CustomModifierContent />
    </Suspense>
  );
}
