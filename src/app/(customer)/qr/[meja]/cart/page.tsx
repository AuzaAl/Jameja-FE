"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  AlertCircle,
  ChefHat,
  Tag,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";

import { AmberButton } from "@/features/customer/components/amber-button";
import { HairlineDivider } from "@/features/customer/components/hairline-divider";
import { useCustomerStore } from "@/features/customer/store/customer-store";

export default function CartPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  const {
    cart,
    updateCartQty,
    removeFromCart,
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

  const [voucherInput, setVoucherInput] = useState("");
  const [isSoldOutModalOpen, setIsSoldOutModalOpen] = useState(false);
  const [soldOutItemName, setSoldOutItemName] = useState("");

  const itemCount = getCartItemCount();
  const subtotal = getCartSubtotal();
  const pb1 = getCartPb1Tax();
  const service = getCartServiceCharge();
  const grandTotal = getCartGrandTotal();

  const handleApplyVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!voucherInput.trim()) return;

    const success = applyVoucher(voucherInput);
    if (success) {
      toast.success("Voucher diskon Rp 15.000 berhasil diterapkan!");
      setVoucherInput("");
    } else {
      toast.error("Kode voucher tidak valid. Gunakan: JAMEJA15");
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;

    // Simulate sold-out check safety guard if requested
    const soldOutItem = cart.find((i) => i.menuItem.isSoldOut);
    if (soldOutItem) {
      setSoldOutItemName(soldOutItem.menuItem.name);
      setIsSoldOutModalOpen(true);
      return;
    }

    submitOrderToKitchen();
    toast.success("Pesanan berhasil dikirim ke KDS Dapur!", {
      description: "Koki segera memasak hidangan untuk Meja " + tableParam,
    });

    router.push(`/qr/${tableParam}/status` as Route);
  };

  // -------------------------------------------------------------
  // Screen 8: State Keranjang Kosong (Empty Cart Screen)
  // -------------------------------------------------------------
  if (cart.length === 0) {
    return (
      <div className="flex min-h-dvh flex-col bg-[#FAFAFA] pb-24">
        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200/80 bg-white px-4 py-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <Link
              href={`/qr/${tableParam}/menu` as Route}
              className="flex size-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 active:scale-95"
              aria-label="Kembali ke Menu"
            >
              <ArrowLeft className="size-4" />
            </Link>
            <h1 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
              Keranjang Pesanan
            </h1>
          </div>
          <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#78350F]">
            Meja {tableParam}
          </span>
        </header>

        {/* Empty State Content */}
        <main className="flex flex-1 flex-col items-center justify-center px-4 py-8">
          <div className="w-full rounded-2xl border border-zinc-200/80 bg-white p-6 text-center shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
            <div className="mx-auto flex size-20 items-center justify-center rounded-full border border-amber-200/60 bg-[#FFFBEB] text-[#F59E0B]">
              <ShoppingBag className="size-9" />
            </div>

            <h2 className="mt-4 text-[17px] font-semibold tracking-tight text-[#09090B]">
              Keranjang Anda Masih Kosong
            </h2>
            <p className="mt-1 text-[13px] text-zinc-500">
              Belum ada hidangan yang dipilih untuk Meja {tableParam}. Pilih menu lezat favorit
              Anda!
            </p>

            <HairlineDivider className="my-5" />

            <div className="space-y-2">
              <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                Rekomendasi Cepat Meja {tableParam}:
              </span>
              <div className="flex flex-wrap justify-center gap-1.5">
                {["Butter Chicken Masala", "Garlic Butter Naan", "Mango Lassi Dingin"].map(
                  (rec) => (
                    <Link
                      key={rec}
                      href={`/qr/${tableParam}/menu` as Route}
                      className="rounded-full border border-zinc-200/80 bg-zinc-50 px-3 py-1.5 text-[12px] font-semibold text-zinc-700 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
                    >
                      {rec}
                    </Link>
                  ),
                )}
              </div>
            </div>
          </div>
        </main>

        {/* Bottom CTA to Menu */}
        <div className="fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
          <div className="flex h-[62px] w-full items-center justify-center rounded-2xl border border-zinc-200/80 bg-white p-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
            <Link href={`/qr/${tableParam}/menu` as Route} className="w-full">
              <AmberButton icon={<ArrowRight className="size-4" />}>
                Jelajahi Menu Utama
              </AmberButton>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // Screen 7: Keranjang Pesanan dengan Isi Items
  // -------------------------------------------------------------
  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA] pb-32">
      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200/80 bg-white px-4 py-3 shadow-2xs">
        <div className="flex items-center gap-3">
          <Link
            href={`/qr/${tableParam}/menu` as Route}
            className="flex size-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 active:scale-95"
            aria-label="Kembali ke Menu"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div>
            <h1 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
              Keranjang Pesanan
            </h1>
            <p className="text-[11px] text-zinc-500">{itemCount} hidangan siap dikirim</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (confirm("Kosongkan keranjang pesanan?")) {
              clearCart();
            }
          }}
          className="text-[12px] font-semibold text-rose-600 hover:underline"
        >
          Kosongkan
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 space-y-3.5 px-4 py-3.5">
        {/* KOT Kitchen Notification Strip */}
        <div className="flex items-center gap-2.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3 text-[12px] text-[#047857]">
          <ChefHat className="size-4 shrink-0 text-[#10B981]" />
          <span>
            Pesanan akan langsung dikirim ke Kitchen Display System (KDS) dan dimasak koki.
          </span>
        </div>

        {/* Cart Item Cards List */}
        <div className="space-y-2.5">
          {cart.map((item) => (
            <div
              key={item.cartItemId}
              className="space-y-2 rounded-2xl border border-zinc-200/80 bg-white p-3.5 shadow-[0_2px_8px_rgba(0,0,0,0.02)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-[14px] font-semibold text-[#09090B]">
                    {item.menuItem.name}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-500">
                    <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-medium text-zinc-700">
                      {item.portion.name}
                    </span>
                    {item.spicyLevel !== undefined && (
                      <span className="rounded bg-orange-50 px-1.5 py-0.5 font-medium text-orange-700">
                        Level {item.spicyLevel}
                      </span>
                    )}
                    {item.selectedModifiers.map((mod) => (
                      <span
                        key={mod.id}
                        className="rounded bg-amber-50 px-1.5 py-0.5 font-medium text-amber-800"
                      >
                        +{mod.name}
                      </span>
                    ))}
                  </div>

                  {item.specialNotes && (
                    <p className="mt-1.5 rounded-lg bg-[#F4F4F5] p-1.5 text-[11.5px] text-zinc-500 italic">
                      &ldquo;{item.specialNotes}&rdquo;
                    </p>
                  )}
                </div>

                {/* Price */}
                <span className="shrink-0 font-mono text-[14px] font-semibold text-[#09090B]">
                  Rp {item.totalItemPrice.toLocaleString("id-ID")}
                </span>
              </div>

              {/* Stepper & Delete Row */}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => removeFromCart(item.cartItemId)}
                  className="flex items-center gap-1 text-[11.5px] font-medium text-zinc-400 transition-colors hover:text-rose-600"
                >
                  <Trash2 className="size-3.5" />
                  <span>Hapus</span>
                </button>

                {/* Stepper */}
                <div className="flex h-9 items-center rounded-lg border border-zinc-200/80 bg-zinc-50 px-1.5 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.cartItemId, -1)}
                    className="flex size-7 items-center justify-center rounded text-zinc-600 hover:bg-white active:scale-90"
                    aria-label="Kurangi"
                  >
                    <Minus className="size-3" />
                  </button>
                  <span className="w-7 text-center font-mono text-[13.5px] font-semibold text-[#09090B]">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.cartItemId, 1)}
                    className="flex size-7 items-center justify-center rounded text-zinc-600 hover:bg-white active:scale-90"
                    aria-label="Tambah"
                  >
                    <Plus className="size-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add More Items Button */}
        <Link
          href={`/qr/${tableParam}/menu` as Route}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-zinc-200/80 bg-white text-[13px] font-semibold text-zinc-700 shadow-2xs hover:bg-zinc-50 active:scale-98"
        >
          <Plus className="size-4 text-[#F59E0B]" />
          <span>Tambah Menu Lainnya</span>
        </Link>

        {/* Voucher Promo Box */}
        <div className="space-y-2.5 rounded-2xl border border-zinc-200/80 bg-white p-3.5 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#09090B]">
            <Tag className="size-3.5 text-[#F59E0B]" />
            <span>Kupon / Voucher Promo</span>
          </div>

          {activeVoucher ? (
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-[#ECFDF5] p-2.5 text-[12px]">
              <div>
                <span className="font-semibold text-[#047857]">{activeVoucher.label}</span>
                <p className="font-mono text-[11px] text-emerald-600">
                  Potongan Rp {activeVoucher.discountAmount.toLocaleString("id-ID")}
                </p>
              </div>
              <button
                type="button"
                onClick={removeVoucher}
                className="font-semibold text-rose-600 hover:underline"
              >
                Hapus
              </button>
            </div>
          ) : (
            <form onSubmit={handleApplyVoucher} className="flex gap-2">
              <input
                type="text"
                placeholder="Masukkan kode: JAMEJA15"
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value)}
                className="flex-1 rounded-xl border border-zinc-200 bg-[#F4F4F5] px-3 py-2 text-[12.5px] uppercase placeholder:text-zinc-400 placeholder:normal-case focus:border-[#F59E0B] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#09090B] px-4 py-2 text-[12.5px] font-semibold text-white transition-transform active:scale-95"
              >
                Pakai
              </button>
            </form>
          )}
        </div>

        {/* Price Breakdown Card */}
        <div className="space-y-2 rounded-2xl border border-zinc-200/80 bg-white p-4 text-[12.5px] shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <h3 className="pb-1 font-semibold text-[#09090B]">Ringkasan Tagihan</h3>
          <div className="flex items-center justify-between text-zinc-600">
            <span>Subtotal ({itemCount} item)</span>
            <span className="font-mono font-medium text-[#09090B]">
              Rp {subtotal.toLocaleString("id-ID")}
            </span>
          </div>

          {activeVoucher && (
            <div className="flex items-center justify-between font-medium text-[#10B981]">
              <span>Diskon ({activeVoucher.code})</span>
              <span className="font-mono">
                - Rp {activeVoucher.discountAmount.toLocaleString("id-ID")}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-zinc-600">
            <span>Pajak Resto (PB1 10%)</span>
            <span className="font-mono font-medium text-[#09090B]">
              Rp {pb1.toLocaleString("id-ID")}
            </span>
          </div>

          <div className="flex items-center justify-between text-zinc-600">
            <span>Service Charge (5%)</span>
            <span className="font-mono font-medium text-[#09090B]">
              Rp {service.toLocaleString("id-ID")}
            </span>
          </div>

          <HairlineDivider className="my-2" />

          <div className="flex items-baseline justify-between pt-0.5">
            <span className="font-semibold text-[#09090B]">Total Estimasi</span>
            <span className="font-mono text-[17px] font-semibold text-[#F59E0B]">
              Rp {grandTotal.toLocaleString("id-ID")}
            </span>
          </div>
        </div>
      </main>

      {/* Screen 9: Sold-Out Guard Checkout Modal */}
      {isSoldOutModalOpen && (
        <div className="backdrop-blur-2xs fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm animate-in rounded-2xl bg-white p-5 text-center shadow-2xl duration-150 zoom-in-95">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <AlertCircle className="size-7" />
            </div>
            <h3 className="mt-3 text-[16px] font-semibold text-[#09090B]">Stok Hidangan Habis</h3>
            <p className="mt-1 text-[12.5px] leading-normal text-zinc-600">
              Maaf, hidangan{" "}
              <strong className="font-semibold text-[#09090B]">{soldOutItemName}</strong> baru saja
              habis di dapur koki. Silakan hapus item untuk melanjutkan order.
            </p>
            <div className="mt-4">
              <AmberButton onClick={() => setIsSoldOutModalOpen(false)}>
                Kembali ke Keranjang
              </AmberButton>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Checkout Dock */}
      <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-zinc-200/80 bg-white/95 px-4 pt-3 pb-5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md">
        <AmberButton onClick={handleCheckout} icon={<ChefHat className="size-4" />}>
          Kirim Pesanan ke Dapur (KOT) · Rp {grandTotal.toLocaleString("id-ID")}
        </AmberButton>
      </div>
    </div>
  );
}
