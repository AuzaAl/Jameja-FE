"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Bookmark, Minus, Plus, Sliders, Check, Flame, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { AmberButton } from "@/features/customer/components/amber-button";
import { HairlineDivider } from "@/features/customer/components/hairline-divider";
import { MOCK_CUSTOMER_MENU } from "@/features/customer/data/mock-menu";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import type { CustomerModifierOption } from "@/features/customer/types";

export default function ItemDetailPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";
  const itemSlug = (params?.item as string) || "butter-chicken";

  const menuItem = MOCK_CUSTOMER_MENU.find((m) => m.slug === itemSlug) || MOCK_CUSTOMER_MENU[0];

  const addToCart = useCustomerStore((s) => s.addToCart);

  // State
  const [quantity, setQuantity] = useState(1);
  const [selectedPortion, setSelectedPortion] = useState<CustomerModifierOption>(
    menuItem.portionOptions?.[0] || { id: "p-reg", name: "Reguler", priceDelta: 0 },
  );
  const [selectedSpicyLevel, setSelectedSpicyLevel] = useState<number>(1);
  const [selectedModifiers, setSelectedModifiers] = useState<CustomerModifierOption[]>([]);
  const [specialNotes, setSpecialNotes] = useState<string>("");
  const [isCustomDrawerOpen, setIsCustomDrawerOpen] = useState(false);

  // Calculations
  const modifierDelta = selectedModifiers.reduce((acc, m) => acc + m.priceDelta, 0);
  const unitPrice = menuItem.price + selectedPortion.priceDelta + modifierDelta;
  const totalPrice = unitPrice * quantity;

  const toggleModifier = (mod: CustomerModifierOption) => {
    setSelectedModifiers((prev) => {
      const exists = prev.some((m) => m.id === mod.id);
      if (exists) {
        return prev.filter((m) => m.id !== mod.id);
      }
      return [...prev, mod];
    });
  };

  const handleAddToCart = () => {
    addToCart({
      menuItem,
      portion: selectedPortion,
      spicyLevel: selectedSpicyLevel,
      selectedModifiers,
      specialNotes,
      quantity,
    });

    toast.success(`${quantity}x ${menuItem.name} ditambahkan`, {
      description: `Porsi ${selectedPortion.name} masuk ke keranjang`,
    });

    router.push(`/qr/${tableParam}/menu` as Route);
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28">
      {/* 1. Hero Dark Header Area (Screen 4 Hero Dark Header) */}
      <div className="relative h-[240px] w-full bg-[#09090B] px-4 pt-3 pb-6 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]">
        {/* iOS Status Bar */}
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <span className="font-semibold tracking-tight">9:41</span>
          <span className="font-mono text-[10px] text-zinc-400">Meja {tableParam}</span>
        </div>

        {/* Nav Row */}
        <div className="mt-3 flex items-center justify-between">
          <Link
            href={`/qr/${tableParam}/menu` as Route}
            className="flex size-9 items-center justify-center rounded-xl bg-[#18181B] text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition-colors hover:text-white active:scale-95"
            aria-label="Kembali ke Menu"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <span className="text-[14px] font-semibold tracking-tight text-white">
            Detail Hidangan
          </span>
          <button
            type="button"
            className="flex size-9 items-center justify-center rounded-xl bg-[#18181B] text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition-colors hover:text-white active:scale-95"
            aria-label="Bookmark"
          >
            <Bookmark className="size-4" />
          </button>
        </div>

        {/* Floating Dish Illustration / Plate (Food Dish Plate) */}
        <div className="absolute -bottom-14 left-1/2 flex size-36 -translate-x-1/2 items-center justify-center rounded-full border-4 border-white bg-gradient-to-tr from-amber-100 via-orange-50 to-white text-5xl shadow-[0_12px_32px_rgba(0,0,0,0.18),0_2px_8px_rgba(0,0,0,0.08)] select-none">
          {menuItem.category === "Minuman" ? "🧋" : menuItem.category === "Roti" ? "🫓" : "🍛"}
        </div>
      </div>

      {/* 2. White Content Sheet */}
      <main className="mt-16 flex-1 space-y-4 px-4">
        {/* Title, Category & Price Header */}
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.03),inset_0_1px_0_rgba(255,255,255,0.8)]">
          <div className="flex items-center justify-between">
            <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#78350F]">
              {menuItem.category}
            </span>
            <div className="flex items-center gap-1 text-[12px] font-semibold text-[#F59E0B]">
              <span>★ 4.9</span>
              <span className="font-normal text-zinc-400">(120+ ulasan)</span>
            </div>
          </div>

          <h1 className="mt-2 text-[18px] font-semibold tracking-tight text-[#09090B]">
            {menuItem.name}
          </h1>

          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono text-[20px] font-semibold text-[#F59E0B]">
              Rp {unitPrice.toLocaleString("id-ID")}
            </span>
            {selectedPortion.priceDelta > 0 && (
              <span className="text-[12px] text-zinc-500">
                (Termasuk porsi {selectedPortion.name})
              </span>
            )}
          </div>
        </div>

        {/* Story & Description Box */}
        <div className="space-y-2 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
          <h2 className="text-[13px] font-semibold tracking-wider text-zinc-500 uppercase">
            Cerita Rasa & Bahan
          </h2>
          <p className="text-[13px] leading-relaxed text-zinc-600">
            {menuItem.detailedStory || menuItem.description}
          </p>
        </div>

        {/* Portion Selector Pills */}
        {menuItem.portionOptions && menuItem.portionOptions.length > 0 && (
          <div className="space-y-2.5 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-semibold tracking-tight text-[#09090B]">
                Pilihan Ukuran Porsi
              </h3>
              <span className="text-[11px] font-medium text-zinc-400">Wajib pilih 1</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {menuItem.portionOptions.map((portion) => {
                const isSelected = selectedPortion.id === portion.id;
                return (
                  <button
                    key={portion.id}
                    type="button"
                    onClick={() => setSelectedPortion(portion)}
                    className={`flex flex-col items-start rounded-xl p-3 text-left transition-all active:scale-95 ${
                      isSelected
                        ? "border border-[#F59E0B] bg-[#FFFBEB] ring-1 ring-[#F59E0B]/30"
                        : "border border-zinc-200/80 bg-white hover:border-zinc-300"
                    }`}
                  >
                    <span
                      className={`text-[13px] font-semibold ${
                        isSelected ? "text-[#78350F]" : "text-[#09090B]"
                      }`}
                    >
                      {portion.name}
                    </span>
                    <span className="mt-0.5 font-mono text-[11.5px] font-medium text-zinc-500">
                      {portion.priceDelta === 0
                        ? "Standar"
                        : `+Rp ${portion.priceDelta.toLocaleString("id-ID")}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Spicy Level Selector (if applicable) */}
        {menuItem.spicyLevels && menuItem.spicyLevels.length > 0 && (
          <div className="space-y-2.5 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
            <div className="flex items-center gap-1.5">
              <Flame className="size-4 text-orange-500" />
              <h3 className="text-[13px] font-semibold tracking-tight text-[#09090B]">
                Tingkat Kepedasan
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {menuItem.spicyLevels.map((lvl) => {
                const isSelected = selectedSpicyLevel === lvl.level;
                return (
                  <button
                    key={lvl.level}
                    type="button"
                    onClick={() => setSelectedSpicyLevel(lvl.level)}
                    className={`rounded-xl px-3 py-2 text-left text-[12px] font-semibold transition-all active:scale-95 ${
                      isSelected
                        ? "border border-[#09090B] bg-[#09090B] text-white shadow-2xs"
                        : "border border-zinc-200/80 bg-white text-zinc-700 hover:border-zinc-300"
                    }`}
                  >
                    {lvl.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Screen 6 Trigger: Kustomisasi & Modifier Button */}
        {menuItem.modifierGroups && menuItem.modifierGroups.length > 0 && (
          <button
            type="button"
            onClick={() => setIsCustomDrawerOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl border border-dashed border-[#F59E0B] bg-[#FFFBEB] p-4 text-left transition-colors hover:bg-amber-100/50 active:scale-98"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#78350F]">
                <Sliders className="size-4" />
              </div>
              <div>
                <span className="text-[13.5px] font-semibold text-[#78350F]">
                  Kustomisasi Topping & Ekstra
                </span>
                <p className="text-[11.5px] text-zinc-500">
                  {selectedModifiers.length > 0
                    ? `${selectedModifiers.length} topping terpilih`
                    : "Pilih mentega, keju melt, daging ekstra"}
                </p>
              </div>
            </div>
            <span className="text-[12px] font-semibold text-[#F59E0B]">
              {selectedModifiers.length > 0 ? "Ubah" : "+ Pilih"}
            </span>
          </button>
        )}

        {/* Special Instructions Input */}
        <div className="space-y-2 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
          <label
            htmlFor="specialNotes"
            className="text-[13px] font-semibold tracking-tight text-[#09090B]"
          >
            Catatan Khusus untuk Dapur (Opsional)
          </label>
          <textarea
            id="specialNotes"
            rows={2}
            value={specialNotes}
            onChange={(e) => setSpecialNotes(e.target.value)}
            placeholder="Misal: Kurangi pedas, pisahkan kuah sambal, jangan pakai daun ketumbar..."
            className="w-full rounded-xl border border-zinc-200/80 bg-[#F4F4F5] p-3 text-[12.5px] text-[#09090B] placeholder:text-zinc-400 focus:border-[#F59E0B] focus:outline-none"
          />
        </div>
      </main>

      {/* 3. Screen 6 Drawer Modal: Kustomisasi & Modifier Sheet */}
      {isCustomDrawerOpen && menuItem.modifierGroups && (
        <div className="backdrop-blur-2xs fixed inset-0 z-50 flex items-end justify-center bg-black/60">
          <div className="max-h-[85vh] w-full max-w-md animate-in overflow-y-auto rounded-t-[24px] bg-white p-5 shadow-2xl duration-200 slide-in-from-bottom">
            {/* Grab Handle */}
            <div className="mx-auto h-1 w-9 rounded-full bg-zinc-300" />

            <div className="mt-3 flex items-center justify-between">
              <div>
                <h3 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
                  Pilih Topping & Ekstra
                </h3>
                <p className="text-[12px] text-zinc-500">Untuk {menuItem.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsCustomDrawerOpen(false)}
                className="text-[13px] font-semibold text-zinc-500 hover:text-black"
              >
                Selesai
              </button>
            </div>

            <HairlineDivider className="my-3.5" />

            {/* Modifier Checklist */}
            <div className="space-y-2">
              {menuItem.modifierGroups[0]?.options.map((option) => {
                const isChecked = selectedModifiers.some((m) => m.id === option.id);
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => toggleModifier(option)}
                    className={`flex w-full items-center justify-between rounded-xl p-3 text-left transition-all active:scale-98 ${
                      isChecked
                        ? "border border-[#F59E0B] bg-[#FFFBEB]"
                        : "border border-zinc-200/80 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex size-5 items-center justify-center rounded-md border ${
                          isChecked
                            ? "border-[#F59E0B] bg-[#F59E0B] text-white"
                            : "border-zinc-300 bg-white"
                        }`}
                      >
                        {isChecked && <Check className="size-3.5" />}
                      </div>
                      <span className="text-[13px] font-semibold text-[#09090B]">
                        {option.name}
                      </span>
                    </div>
                    <span className="font-mono text-[12px] font-semibold text-[#F59E0B]">
                      +Rp {option.priceDelta.toLocaleString("id-ID")}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              <AmberButton onClick={() => setIsCustomDrawerOpen(false)}>
                Simpan Pilihan (+Rp {modifierDelta.toLocaleString("id-ID")})
              </AmberButton>
            </div>
          </div>
        </div>
      )}

      {/* 4. Sticky Bottom Action Dock */}
      <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-zinc-200/80 bg-white/95 px-4 pt-3 pb-5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md">
        <div className="flex items-center gap-3">
          {/* Stepper Quantity */}
          <div className="flex h-12 items-center rounded-xl border border-zinc-200/80 bg-white px-2 shadow-2xs">
            <button
              type="button"
              disabled={quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="flex size-8 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 active:scale-90 disabled:opacity-30"
              aria-label="Kurangi Jumlah"
            >
              <Minus className="size-3.5" />
            </button>
            <span className="w-8 text-center font-mono text-[15px] font-semibold text-[#09090B]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="flex size-8 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 active:scale-90"
              aria-label="Tambah Jumlah"
            >
              <Plus className="size-3.5" />
            </button>
          </div>

          {/* Primary Add to Cart CTA Button */}
          <div className="flex-1">
            <AmberButton onClick={handleAddToCart} icon={<ShoppingBag className="size-4" />}>
              Tambah · Rp {totalPrice.toLocaleString("id-ID")}
            </AmberButton>
          </div>
        </div>
      </div>
    </div>
  );
}
