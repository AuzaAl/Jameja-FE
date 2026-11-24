"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { toast } from "sonner";

import { useCustomerStore } from "@/features/customer/store/customer-store";
import type { CustomerMenuItem, CustomerModifierOption } from "@/features/customer/types";

export const TOPPING_OPTIONS: { id: string; name: string; priceDelta: number; tag: string }[] = [
  { id: "top-mentega", name: "Mentega Kari Gurih", priceDelta: 6000, tag: "+Rp 6k" },
  { id: "top-keju", name: "Keju Melt Panas", priceDelta: 10000, tag: "+Rp 10k" },
  { id: "top-tandoori", name: "Ekstra Tandoori 3pcs", priceDelta: 15000, tag: "+Rp 15k" },
  { id: "top-krim", name: "Krim Kental Asli", priceDelta: 5000, tag: "+Rp 5k" },
  { id: "top-canai", name: "Roti Canai Garing", priceDelta: 10000, tag: "+Rp 10k" },
];

export const OPTIONAL_DRINKS: { id: string; name: string; priceDelta: number; label: string }[] = [
  { id: "drink-mango", name: "Mango Lassi", priceDelta: 22000, label: "Mango Lassi · +22k" },
  { id: "drink-chai", name: "Masala Chai", priceDelta: 16000, label: "Masala Chai · +16k" },
  { id: "drink-teh", name: "Es Teh Manis", priceDelta: 10000, label: "Es Teh · +10k" },
];

interface CustomModifierDrawerProps {
  tableParam: string;
  isOpen: boolean;
  onClose: () => void;
  menuItem: CustomerMenuItem;
  quantity?: number;
  sizeId?: string;
  sizePriceDelta?: number;
  sizeName?: string;
}

export function CustomModifierDrawer({
  tableParam,
  isOpen,
  onClose,
  menuItem,
  quantity = 1,
  sizeId = "size-medium",
  sizePriceDelta = 0,
  sizeName = "Medium",
}: CustomModifierDrawerProps) {
  const router = useRouter();
  const addToCart = useCustomerStore((s) => s.addToCart);

  // States matching Figcraft Frame 3: "Keju Melt Panas" selected + "Mango Lassi" companion drink
  const [selectedToppings, setSelectedToppings] = useState<string[]>(["top-keju"]);
  const [selectedDrink, setSelectedDrink] = useState<string | null>("drink-mango");

  const toppingsPrice = useMemo(() => {
    return selectedToppings.reduce((sum, topId) => {
      const top = TOPPING_OPTIONS.find((t) => t.id === topId);
      return sum + (top?.priceDelta || 0);
    }, 0);
  }, [selectedToppings]);

  // Base dish unit price + portion delta
  const baseUnitPrice = Math.max(menuItem.price + sizePriceDelta, 5000);
  // Total calculated for item matching Figcraft Frame 3 (Rp 64.000 for 1 portion with Keju Melt +10k)
  const totalItemPrice = (baseUnitPrice + toppingsPrice) * quantity;

  if (!isOpen) return null;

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

    // 1. Add main dish with modifiers
    addToCart({
      menuItem,
      portion: {
        id: sizeId,
        name: sizeName,
        priceDelta: sizePriceDelta,
      },
      selectedModifiers: selectedMods,
      quantity,
    });

    // 2. Add companion drink if chosen
    if (selectedDrink) {
      const drinkOption = OPTIONAL_DRINKS.find((d) => d.id === selectedDrink);
      if (drinkOption) {
        addToCart({
          menuItem: {
            id: `drink-${drinkOption.id}`,
            slug: `drink-${drinkOption.id}`,
            name: drinkOption.name,
            category: "Minuman",
            price: drinkOption.priceDelta,
            description: "Minuman pendamping segar.",
          },
          quantity: 1,
        });
      }
    }

    toast.success(`Kustomisasi ${menuItem.name} tersimpan!`, {
      description: "Pesanan berhasil ditambahkan ke keranjang.",
    });

    // Close drawer and navigate to Cart (Frame 4)
    onClose();
    router.push(`/qr/${tableParam}/cart` as Route);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end antialiased">
      {/* Dimmed Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Main Drawer Sheet (rounded-t-[32px] matching Figcraft Frame 3) */}
      <div className="relative z-10 mx-auto w-full max-w-md animate-in overflow-hidden rounded-t-[32px] bg-white px-5 pt-3 pb-8 shadow-[0_-16px_40px_rgba(0,0,0,0.35)] duration-250 ease-out slide-in-from-bottom">
        {/* Top Grab Pill Handle */}
        <div className="flex justify-center pb-2">
          <div className="h-1 w-10 rounded-full bg-[#D4D4D8]" />
        </div>

        {/* Peeking Circular Food Plate on Right Edge (exact node 17179878978) */}
        <div className="pointer-events-none absolute top-[44px] -right-[60px] size-[200px] overflow-hidden rounded-full border-4 border-white shadow-[0_12px_36px_rgba(0,0,0,0.18)]">
          <Image
            src="/images/butter-chicken-plate.png"
            alt={menuItem.name}
            fill
            priority
            sizes="200px"
            className="object-cover"
          />
        </div>

        {/* Sub Title Stack */}
        <div className="pt-1">
          <span className="text-[12px] font-normal text-[#71717A]">Select topping for</span>
          <h2 className="mt-0.5 text-[20px] font-semibold tracking-tight text-[#09090B]">
            {menuItem.name}
          </h2>
        </div>

        {/* Toppings Vertical Stack (Left Half, width 210px) */}
        <div className="mt-3.5 flex w-[210px] flex-col gap-2">
          {TOPPING_OPTIONS.map((top) => {
            const isSelected = selectedToppings.includes(top.id);
            return (
              <button
                key={top.id}
                type="button"
                onClick={() => toggleTopping(top.id)}
                className={`flex h-[37px] w-full items-center justify-between rounded-full px-4 text-[13px] font-semibold transition-all active:scale-95 ${
                  isSelected
                    ? "border-specular-status bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] [--specular-color:#F59E0B]"
                    : "border-specular-neutral bg-white text-[#09090B] hover:bg-zinc-50"
                }`}
              >
                <span>{top.name}</span>
                <span>{top.tag}</span>
              </button>
            );
          })}
        </div>

        {/* Optional Drinks Section */}
        <div className="mt-5">
          <h3 className="text-[14px] font-semibold text-[#09090B]">Optional drinks</h3>
          <div className="mt-2.5 no-scrollbar flex items-center gap-2.5 overflow-x-auto pb-1">
            {OPTIONAL_DRINKS.map((drink) => {
              const isSelected = selectedDrink === drink.id;
              return (
                <button
                  key={drink.id}
                  type="button"
                  onClick={() => toggleDrink(drink.id)}
                  className={`h-[36px] shrink-0 rounded-full px-4 text-[12.5px] font-semibold transition-all active:scale-95 ${
                    isSelected
                      ? "border-specular-status bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] [--specular-color:#F59E0B]"
                      : "border-specular-neutral bg-white text-[#09090B] hover:bg-zinc-50"
                  }`}
                >
                  {drink.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sheet Action Dock */}
        <div className="border-specular-neutral mt-6 flex h-[58px] w-full items-center justify-between rounded-[16px] bg-white px-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
          {/* Left: Total Item Price Stack */}
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-[#71717A]">Total Item</span>
            <span className="font-mono text-[20px] font-semibold text-[#09090B] tabular-nums">
              Rp {totalItemPrice.toLocaleString("id-ID")}
            </span>
          </div>

          {/* Right: Amber Button Simpan Kustomisasi */}
          <button
            type="button"
            onClick={handleSaveCustomization}
            className="border-specular-status flex h-[44px] items-center justify-center rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-6 text-[14px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-95"
          >
            Simpan Kustomisasi
          </button>
        </div>
      </div>
    </div>
  );
}
