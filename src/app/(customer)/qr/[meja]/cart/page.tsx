"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter, useParams } from "next/navigation";
import { ChevronLeft, Trash2, Minus, Plus, Tag, ShoppingBag, ArrowRight } from "lucide-react";
import { toast } from "sonner";

import { useCustomerStore } from "@/features/customer/store/customer-store";

export default function CartPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-04";

  const {
    cart,
    updateCartQty,
    clearCart,
    activeVoucher,
    applyVoucher,
    removeVoucher,
    getCartItemCount,
    getCartSubtotal,
    getCartPb1Tax,
    getCartServiceCharge,
    getCartGrandTotal,
    submitOrderToKitchen,
  } = useCustomerStore();

  const distinctCount = cart.length;
  const itemCount = getCartItemCount();
  const subtotal = getCartSubtotal();
  const discountAmount = activeVoucher?.discountAmount || 0;
  const pb1 = getCartPb1Tax();
  const service = getCartServiceCharge();
  const grandTotal = getCartGrandTotal();

  const handleApplyVoucherCode = (code: string) => {
    const success = applyVoucher(code);
    if (success) {
      toast.success("Voucher diskon Rp 15.000 berhasil diterapkan!", {
        description: "Potongan harga langsung aktif pada total tagihan.",
      });
    } else {
      toast.error("Kode voucher tidak valid", {
        description: "Gunakan kode: JAMEJA15 atau HAPPYHOUR",
      });
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;

    submitOrderToKitchen();
    toast.success("Pesanan berhasil dikirim ke KDS Dapur!", {
      description: `Koki segera menyiapkan hidangan Meja ${tableParam}.`,
    });

    // Navigate to Frame 5 Status Pesanan (matching Figcraft interaction: dest 17179879093)
    router.push(`/qr/${tableParam}/status` as Route);
  };

  // Empty cart fallback
  if (cart.length === 0) {
    return (
      <div className="flex min-h-dvh flex-col bg-[#FAFAFA] text-[#09090B]">
        {/* Header */}
        <header className="relative flex items-center justify-between border-b border-zinc-100 bg-white px-4 pt-4 pb-2">
          <Link
            href={`/qr/${tableParam}/menu` as Route}
            className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
            aria-label="Kembali ke Menu"
          >
            <ChevronLeft className="size-6 text-[#09090B]" />
          </Link>
          <h1 className="text-[17px] font-semibold text-[#09090B]">Keranjang</h1>
          <div className="size-9" />
        </header>

        {/* Empty state content */}
        <main className="flex flex-1 flex-col items-center justify-center px-5 py-12 text-center">
          <div className="flex size-20 items-center justify-center rounded-full bg-amber-50 text-[#F59E0B]">
            <ShoppingBag className="size-9" />
          </div>
          <h2 className="mt-4 text-[18px] font-semibold text-[#09090B]">Keranjang Anda Kosong</h2>
          <p className="mt-1 max-w-[260px] text-[13px] text-zinc-500">
            Belum ada hidangan yang dipilih untuk Meja {tableParam}. Pilih menu lezat favorit Anda!
          </p>

          <Link
            href={`/qr/${tableParam}/menu` as Route}
            className="mt-6 flex h-[44px] items-center gap-2 rounded-[12px] bg-[#F59E0B] px-6 text-[13.5px] font-semibold text-white shadow-xs transition-transform active:scale-95"
          >
            <span>Lihat Menu Utama</span>
            <ArrowRight className="size-4" />
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B]">
      {/* 1. Header (Chevron back + Keranjang title, no fake status bar) */}
      <header className="relative flex items-center justify-between bg-white px-4 pt-4 pb-2">
        <Link
          href={`/qr/${tableParam}/menu` as Route}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Menu"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Keranjang</h1>
        <div className="size-9" />
      </header>

      {/* Main Content Area */}
      <main className="flex-1 space-y-3.5 px-4 pt-2">
        {/* 2. Summary Header: Count + Hapus Semua */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-[13px] font-normal text-[#A1A1AA]">
            {distinctCount} Hidangan Dipilih
          </span>
          <button
            type="button"
            onClick={() => {
              if (confirm("Kosongkan semua hidangan di keranjang?")) {
                clearCart();
                toast.info("Keranjang pesanan dikosongkan.");
              }
            }}
            className="flex items-center gap-1.5 text-[12px] font-medium text-[#EF4444] transition-opacity hover:opacity-80 active:scale-95"
          >
            <Trash2 className="size-3.5" />
            <span>Hapus Semua</span>
          </button>
        </div>

        {/* 3. Cart Items List */}
        <div className="space-y-2.5">
          {cart.map((item) => {
            // Construct modifier text (e.g. • Keju Melt Panas (+10k))
            const modText =
              item.selectedModifiers.length > 0
                ? `• ${item.selectedModifiers.map((m) => m.name).join(", ")}`
                : item.portion?.name
                  ? `• ${item.portion.name}`
                  : null;

            return (
              <div
                key={item.cartItemId}
                className="flex items-center justify-between rounded-[16px] border border-[#E4E4E7] bg-white p-3 shadow-2xs"
              >
                {/* Left: Thumbnail & Meta Stack */}
                <div className="flex min-w-0 items-center gap-3 pr-2">
                  <div className="relative size-[68px] shrink-0 overflow-hidden rounded-[12px] border border-zinc-100 bg-zinc-50">
                    {item.menuItem.image ? (
                      <Image
                        src={item.menuItem.image}
                        alt={item.menuItem.name}
                        fill
                        sizes="68px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-2xl select-none">
                        🍛
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col">
                    <h2 className="truncate text-[15px] font-semibold text-[#09090B]">
                      {item.menuItem.name}
                    </h2>
                    {modText && (
                      <span className="mt-0.5 truncate text-[12px] text-[#71717A]">{modText}</span>
                    )}
                    <span className="mt-1 font-mono text-[14px] font-semibold text-[#09090B] tabular-nums">
                      Rp {item.totalItemPrice.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>

                {/* Right: Rounded-full Capsule Stepper (60x27px #F4F4F5) */}
                <div className="flex h-[27px] shrink-0 items-center gap-2.5 rounded-full bg-[#F4F4F5] px-2.5">
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.cartItemId, -1)}
                    className="flex size-4 items-center justify-center text-[14px] font-semibold text-[#09090B] hover:text-black active:scale-90"
                    aria-label="Kurangi jumlah"
                  >
                    <Minus className="size-3" />
                  </button>
                  <span className="min-w-[10px] text-center font-mono text-[13px] font-semibold text-[#09090B] tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.cartItemId, 1)}
                    className="flex size-4 items-center justify-center text-[14px] font-semibold text-[#09090B] hover:text-black active:scale-90"
                    aria-label="Tambah jumlah"
                  >
                    <Plus className="size-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* 4. Voucher Bar (358x41px bg-[#FAFAFA]) */}
        <div className="flex h-[41px] w-full items-center justify-between rounded-[14px] border border-[#E4E4E7] bg-[#FAFAFA] px-3.5">
          <div className="flex items-center gap-2">
            <Tag className="size-4 text-[#71717A]" />
            <span className="text-[12px] font-medium tracking-wide text-[#71717A] uppercase">
              {activeVoucher ? activeVoucher.code : "KODE PROMO / VOUCHER"}
            </span>
          </div>

          {activeVoucher ? (
            <button
              type="button"
              onClick={removeVoucher}
              className="flex h-[23px] items-center rounded-[8px] bg-emerald-50 px-2.5 text-[11px] font-semibold text-[#059669] transition-transform active:scale-95"
            >
              Terpasang ✕
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleApplyVoucherCode("JAMEJA15")}
              className="flex h-[23px] items-center rounded-[8px] bg-[#FEF3C7] px-3 text-[11px] font-semibold text-[#D97706] transition-transform hover:bg-amber-100 active:scale-95"
            >
              Pakai
            </button>
          )}
        </div>

        {/* 5. Ticket Breakdown Card (Receipt-Style with Cutout Notches) */}
        <div className="relative overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white shadow-2xs">
          {/* Upper Summary Section */}
          <div className="space-y-2 px-4 pt-3.5 pb-3">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#71717A]">Subtotal ({itemCount} Item)</span>
              <span className="font-mono text-[13.5px] font-semibold text-[#18181B] tabular-nums">
                Rp {subtotal.toLocaleString("id-ID")}
              </span>
            </div>

            {activeVoucher && (
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#71717A]">{activeVoucher.label}</span>
                <span className="font-mono text-[13.5px] font-semibold text-[#059669] tabular-nums">
                  -Rp {discountAmount.toLocaleString("id-ID")}
                </span>
              </div>
            )}
          </div>

          {/* Notch Divider Row (Receipt Left & Right Cutout Notches) */}
          <div className="relative flex h-4 w-full items-center">
            {/* Left Notch */}
            <div className="absolute -left-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
            {/* Hairline Divider */}
            <div className="mx-3.5 w-full border-b border-[#E4E4E7]" />
            {/* Right Notch */}
            <div className="absolute -right-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
          </div>

          {/* Lower Summary Section */}
          <div className="space-y-2 px-4 pt-2.5 pb-3.5">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#71717A]">PB1 Resto (10%)</span>
              <span className="font-mono text-[13px] font-medium text-[#27272A] tabular-nums">
                Rp {pb1.toLocaleString("id-ID")}
              </span>
            </div>

            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#71717A]">Service Charge (5%)</span>
              <span className="font-mono text-[13px] font-medium text-[#27272A] tabular-nums">
                Rp {service.toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* 6. Sticky Bottom Action Dock (358 x 62px) */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="pointer-events-auto flex h-[62px] w-full items-center justify-between rounded-[16px] border border-[#E4E4E7] bg-white px-4 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          {/* Left: Total Tagihan Stack */}
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-[#71717A]">Total Tagihan</span>
            <span className="font-mono text-[20px] font-semibold text-[#09090B] tabular-nums">
              Rp {grandTotal.toLocaleString("id-ID")}
            </span>
          </div>

          {/* Right: Amber Button (#F59E0B) */}
          <button
            type="button"
            onClick={handleCheckout}
            className="flex h-[46px] min-w-[184px] items-center justify-center rounded-[12px] bg-[#F59E0B] px-5 text-[14px] font-semibold text-white shadow-xs transition-all hover:bg-[#D97706] active:scale-95"
          >
            Lanjut Pembayaran
          </button>
        </div>
      </div>
    </div>
  );
}
