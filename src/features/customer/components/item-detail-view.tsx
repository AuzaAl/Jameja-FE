"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { ChevronLeft, ShoppingCart, UtensilsCrossed } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { QuantityStepper } from "@/components/shared/quantity-stepper";
import { fetchQrMenu, mapQrCategoriesToCustomerMenu } from "@/features/customer/api";
import { useQrRoute } from "@/features/customer/qr-context";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";

export interface ItemDetailViewProps {
  tableId: string;
  itemSlug: string;
}

export function ItemDetailView({ tableId, itemSlug }: ItemDetailViewProps) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableId);
  const { isExpiredOrInvalid, effectiveToken } = useQrSessionGuard(tableId);
  const addToCart = useCustomerStore((s) => s.addToCart);

  const menuQuery = useQuery({
    queryKey: ["qr-menu", effectiveToken],
    queryFn: () => fetchQrMenu(effectiveToken),
    enabled: Boolean(effectiveToken) && !isExpiredOrInvalid,
    retry: false,
  });

  const liveItems = useMemo(
    () => mapQrCategoriesToCustomerMenu(menuQuery.data?.categories ?? []),
    [menuQuery.data],
  );

  const menuItem = liveItems.find((m) => m.slug === itemSlug || m.id === itemSlug) ?? null;
  const tableCode = menuQuery.data?.table.code ?? qrRoute.tableCode;

  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  if (isExpiredOrInvalid) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
        Sesi meja berakhir. Mengalihkan...
      </div>
    );
  }

  if (menuQuery.isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
        Memuat detail menu...
      </div>
    );
  }

  if (!menuItem) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#FAFAFA] px-6 text-center">
        <h1 className="text-[17px] font-semibold text-[#09090B]">Menu Tidak Ditemukan</h1>
        <p className="mt-1 text-[13px] text-[#71717A]">
          Hidangan ini mungkin sudah tidak tersedia di daftar menu.
        </p>
        <Link
          href={qrRoute.buildPath("menu") as Route}
          className="mt-4 inline-flex h-[42px] items-center justify-center rounded-xl bg-[#18181B] px-5 text-[13px] font-semibold text-white"
        >
          Kembali ke Menu
        </Link>
      </div>
    );
  }

  const totalPrice = menuItem.price * quantity;

  const handleAdd = () => {
    if (menuItem.isSoldOut) return;
    addToCart({
      menuItem,
      quantity,
      specialNotes: notes.trim(),
    });
    toast.success(`${quantity}× ${menuItem.name} ditambahkan ke keranjang`);
    router.push(qrRoute.buildPath("menu") as Route);
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B]">
      <header className="relative flex h-14 items-center justify-between bg-white px-4">
        <Link
          href={qrRoute.buildPath("menu") as Route}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Menu"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Detail Hidangan</h1>
        <div className="size-9" />
      </header>

      <main className="flex-1 px-4 pt-4">
        <div className="border-specular-neutral overflow-hidden rounded-[18px] bg-white shadow-2xs">
          <div className="relative aspect-[16/10] w-full bg-zinc-100">
            {menuItem.image ? (
              <Image
                src={menuItem.image}
                alt={menuItem.name}
                fill
                priority
                sizes="(max-width: 448px) 100vw, 448px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-zinc-400">
                <UtensilsCrossed className="size-10" />
              </div>
            )}
          </div>

          <div className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <span className="text-[12px] font-medium text-[#71717A]">
                  {menuItem.category} · Meja {tableCode}
                </span>
                <h2 className="mt-0.5 text-[20px] font-semibold tracking-tight text-[#09090B]">
                  {menuItem.name}
                </h2>
              </div>

              <QuantityStepper
                min={1}
                value={quantity}
                onChange={setQuantity}
                className="shrink-0 bg-white"
              />
            </div>

            {menuItem.description && (
              <p className="mt-2.5 text-[13px] leading-relaxed text-[#52525B]">
                {menuItem.description}
              </p>
            )}

            <div className="mt-4">
              <label
                htmlFor="item-notes"
                className="mb-1.5 block text-[12px] font-semibold text-[#18181B]"
              >
                Catatan untuk Dapur / Bar (Opsional)
              </label>
              <textarea
                id="item-notes"
                rows={2}
                maxLength={200}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: tidak pedas, pisah saus, sedikit es..."
                className="w-full resize-none rounded-[10px] border border-[#D4D4D8] bg-white px-3 py-2 text-[13px] text-[#09090B] transition outline-none placeholder:text-[#A1A1AA] focus:border-[#09090B] focus:ring-2 focus:ring-[#09090B]/10"
              />
            </div>
          </div>
        </div>
      </main>

      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex min-h-[62px] w-full items-center justify-between gap-2.5 rounded-[16px] bg-white px-4 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.1)]">
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[11px] font-medium text-[#71717A]">Subtotal</span>
            <span className="truncate font-mono text-[18px] font-semibold text-[#09090B] tabular-nums">
              Rp {totalPrice.toLocaleString("id-ID")}
            </span>
          </div>

          <button
            type="button"
            disabled={menuItem.isSoldOut}
            onClick={handleAdd}
            className="border-specular-status flex h-[44px] shrink-0 items-center justify-center gap-2 rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-5 text-[13.5px] font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-95 disabled:opacity-50"
          >
            <ShoppingCart className="size-4 shrink-0" />
            <span>{menuItem.isSoldOut ? "Stok Habis" : "Tambah ke Keranjang"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
