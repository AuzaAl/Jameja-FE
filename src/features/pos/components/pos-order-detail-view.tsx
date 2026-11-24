"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Users, CheckCircle2, Clock, Receipt, ChefHat, Zap } from "lucide-react";
import { toast } from "sonner";
import { QuantityStepper } from "@/components/shared/quantity-stepper";

interface OrderDetailItem {
  id: string;
  name: string;
  pricePerPortion: number;
  note: string;
  status: "preparing" | "ready" | "paid";
  qty: number;
  totalPrice: number;
}

const INITIAL_ORDER_ITEMS: OrderDetailItem[] = [
  {
    id: "item-1",
    name: "Gulab Jamun",
    pricePerPortion: 8.5,
    note: "Catatan: Extra syrup manis, sajikan hangat",
    status: "preparing",
    qty: 1,
    totalPrice: 8.5,
  },
  {
    id: "item-2",
    name: "Garlic Naan",
    pricePerPortion: 3.5,
    note: "Catatan: Tandur kering, potong 4 bagian",
    status: "ready",
    qty: 3,
    totalPrice: 7.0,
  },
  {
    id: "item-3",
    name: "Vegetable Pakoras",
    pricePerPortion: 12.0,
    note: "Catatan: Saus mint & asam jawa terpisah",
    status: "paid",
    qty: 1,
    totalPrice: 12.0,
  },
  {
    id: "item-4",
    name: "Chicken Kadai",
    pricePerPortion: 16.5,
    note: "Catatan: Level 2 (Pedas sedang), tanpa ketumbar",
    status: "preparing",
    qty: 1,
    totalPrice: 16.5,
  },
  {
    id: "item-5",
    name: "Mango Lassi",
    pricePerPortion: 4.65,
    note: "Catatan: Less ice (es sedikit, manis normal)",
    status: "paid",
    qty: 1,
    totalPrice: 4.65,
  },
  {
    id: "item-6",
    name: "Paneer Tikka",
    pricePerPortion: 14.5,
    note: "Catatan: Tingkat kepedasan sedang, sajikan dengan mint chutney",
    status: "preparing",
    qty: 1,
    totalPrice: 14.5,
  },
  {
    id: "item-7",
    name: "Basmati Rice",
    pricePerPortion: 3.0,
    note: "Catatan: Porsi hangat langsung dari warmer dapur",
    status: "ready",
    qty: 3,
    totalPrice: 6.0,
  },
];

const QUICK_ADD_OPTIONS = [
  { name: "Basmati Rice", price: 3.0 },
  { name: "Plain Naan", price: 2.5 },
  { name: "Mineral Water", price: 1.5 },
  { name: "Sambal Matah", price: 1.0 },
];

const VOID_REASONS = [
  "Pelanggan membatalkan pesanan (Walk-out)",
  "Salah input nomor meja / double order",
  "Bahan makanan habis di dapur",
];

interface PosOrderDetailViewProps {
  rawOrderId?: string;
}

export function PosOrderDetailView({ rawOrderId = "JM-8492" }: PosOrderDetailViewProps) {
  const router = useRouter();
  const orderId = rawOrderId.startsWith("JM-") ? rawOrderId : `JM-${rawOrderId}`;
  const tableNumber = "04";

  const [items, setItems] = useState<OrderDetailItem[]>(INITIAL_ORDER_ITEMS);
  const [selectedVoidReason, setSelectedVoidReason] = useState<string>(VOID_REASONS[0]);
  const [voidNote, setVoidNote] = useState<string>("");
  const [isVoiding, setIsVoiding] = useState<boolean>(false);

  function handleUpdateQty(itemId: string, delta: number) {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const newQty = Math.max(1, item.qty + delta);
        return {
          ...item,
          qty: newQty,
          totalPrice: Math.round(newQty * item.pricePerPortion * 100) / 100,
        };
      }),
    );
  }

  function handleDeleteItem(itemId: string, itemName: string) {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
    toast.info(`${itemName} dihapus dari pesanan.`);
  }

  function handleQuickAdd(name: string, price: number) {
    setItems((prev) => {
      const newItem: OrderDetailItem = {
        id: `quick-${prev.length + 1}-${name.toLowerCase().replace(/\s+/g, "-")}`,
        name,
        pricePerPortion: price,
        note: "Catatan: Tambahan cepat dari kasir",
        status: "preparing",
        qty: 1,
        totalPrice: price,
      };
      return [...prev, newItem];
    });
    toast.success(`${name} ($${price.toFixed(2)}) ditambahkan ke pesanan.`);
  }

  function handlePrintKOT() {
    toast.info("Mencetak KOT Dapur...", {
      description: `Tiket pesanan Meja ${tableNumber} dikirim ke Kitchen Printer.`,
    });
  }

  function handleSaveChanges() {
    toast.success("Perubahan Pesanan Disimpan!", {
      description: `Seluruh update item Meja ${tableNumber} telah disinkronkan.`,
    });
  }

  function handleConfirmVoid() {
    setIsVoiding(true);
    toast.error("Pesanan Dibatalkan (Void)", {
      description: `Pesanan #${orderId} Meja ${tableNumber} berhasil dibatalkan. Alasan: ${selectedVoidReason}`,
    });
    setTimeout(() => {
      setIsVoiding(false);
      router.push("/pos");
    }, 1200);
  }

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-white select-none dark:bg-zinc-950">
      {/* Window Title Bar (52px) */}
      <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-3">
          <Link
            href="/pos"
            title="Kembali ke POS"
            className="flex h-[26.35px] w-[28px] items-center justify-center rounded-lg bg-[#18181B] text-white shadow-xs transition hover:opacity-90 active:scale-95 dark:bg-zinc-800"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 6h16" />
              <path d="M7 6v12" />
              <path d="M17 6v12" />
              <path d="M4 10h16" />
            </svg>
          </Link>

          <div className="h-3.5 w-px bg-[#E4E4E7] dark:bg-zinc-800" />

          <span className="text-[13px] font-normal text-[#71717A] dark:text-zinc-400">
            POS / Detail Order #{orderId} · Meja {tableNumber}
          </span>
        </div>

        <div className="border-specular-neutral relative size-[26px] shrink-0 overflow-hidden rounded-full shadow-2xs">
          <Image
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
            alt="Staff Avatar"
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Order Items Management Area */}
        <main className="flex flex-1 flex-col justify-between overflow-y-auto bg-[#FAFAFA] p-5 xl:p-6 dark:bg-zinc-950/60">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-[18px] font-semibold text-[#18181B] dark:text-zinc-100">
                  Item Pesanan: Meja {tableNumber}
                </h1>
                <p className="mt-0.5 text-[12px] font-medium text-[#71717A] dark:text-zinc-400">
                  Total {items.length} item · Dipesan 12:04 PM (Aktif 42 Menit)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/pos/order/baru?meja=t-${tableNumber}`}
                  className="border-specular-primary flex h-[36px] items-center justify-center rounded-[10px] bg-[#18181B] bg-gradient-to-r from-[#52525B] to-[#0A0A0A] px-4 text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-95 dark:from-zinc-700 dark:to-zinc-900"
                >
                  + Tambah Menu
                </Link>

                <button
                  type="button"
                  onClick={handlePrintKOT}
                  className="border-specular-neutral flex h-[36px] items-center justify-center rounded-xl bg-white px-5 text-[14px] font-semibold text-[#18181B] shadow-2xs transition hover:bg-zinc-50 active:scale-95 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                  Cetak KOT
                </button>

                <Link
                  href="/pos/meja/pindah-meja"
                  className="border-specular-neutral flex h-[36px] items-center justify-center rounded-xl bg-white px-5 text-[14px] font-semibold text-[#18181B] shadow-2xs transition hover:bg-zinc-50 active:scale-95 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                  Pindah Meja
                </Link>
              </div>
            </div>

            {/* Items Card Container */}
            <div className="border-specular-neutral flex flex-col gap-2.5 rounded-xl bg-white p-4 shadow-2xs xl:p-5 dark:bg-zinc-900">
              <div className="flex flex-col gap-2.5">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="border-specular-neutral flex h-[62px] items-center justify-between rounded-[10px] bg-[#FAFAFA] px-4 py-3 transition dark:bg-zinc-800/50"
                  >
                    <div className="flex flex-col justify-center">
                      <div className="flex items-center gap-2">
                        <span className="text-[14px] font-semibold text-[#18181B] dark:text-zinc-200">
                          {item.name}
                        </span>
                        <span className="text-[12px] font-normal text-[#71717A] tabular-nums dark:text-zinc-400">
                          · ${item.pricePerPortion.toFixed(2)} / porsi
                        </span>
                      </div>
                      <span className="text-[11px] font-medium text-[#0284C7] dark:text-sky-400">
                        📝 {item.note}
                      </span>
                    </div>

                    <div className="flex items-center">
                      {item.status === "preparing" && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-medium text-[#92400E] dark:bg-amber-950/40 dark:text-amber-400">
                          <Clock className="size-3.5" />
                          <span>Diproses</span>
                        </span>
                      )}
                      {item.status === "ready" && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-medium text-[#166534] dark:bg-emerald-950/40 dark:text-emerald-400">
                          <CheckCircle2 className="size-3.5" />
                          <span>Siap Saji</span>
                        </span>
                      )}
                      {item.status === "paid" && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F5] px-2.5 py-1 text-xs font-medium text-[#71717A] dark:bg-zinc-800 dark:text-zinc-400">
                          <Receipt className="size-3.5" />
                          <span>Lunas</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4">
                      <QuantityStepper
                        value={item.qty}
                        min={1}
                        size="md"
                        onChange={(nextQty) => handleUpdateQty(item.id, nextQty - item.qty)}
                      />

                      <div className="flex items-center gap-2.5">
                        <span className="w-12 text-right text-[14px] font-semibold text-[#18181B] tabular-nums dark:text-zinc-100">
                          ${item.totalPrice.toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id, item.name)}
                          title={`Hapus ${item.name}`}
                          className="flex size-7 items-center justify-center rounded-[6px] bg-[#FEE2E2] text-xs font-semibold text-[#DC2626] transition hover:bg-red-200 active:scale-95 dark:bg-red-950/40 dark:text-red-400"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-specular-neutral mt-1 flex flex-col gap-1 rounded-[10px] bg-[#FAFAFA] p-3 dark:bg-zinc-800/40">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#71717A] dark:text-zinc-400">
                  <ChefHat className="size-3.5" />
                  <span>Kitchen note</span>
                </div>
                <p className="text-[12px] leading-relaxed text-[#18181B] dark:text-zinc-200">
                  No onion in Butter Chicken. Extra spicy naan.
                </p>
              </div>
            </div>
          </div>

          <div className="border-specular-status mt-4 flex flex-wrap items-center gap-2 rounded-[10px] bg-[#F0FDF4] px-4 py-2.5 [--specular-color:#22C55E] dark:bg-emerald-950/30">
            <span className="flex items-center gap-1 text-[12px] font-semibold text-[#166534] dark:text-emerald-400">
              <Zap className="size-3.5 fill-current" />
              <span>Tambah Cepat:</span>
            </span>

            {QUICK_ADD_OPTIONS.map((opt) => (
              <button
                key={opt.name}
                type="button"
                onClick={() => handleQuickAdd(opt.name, opt.price)}
                className="border-specular-status rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-[#166534] tabular-nums shadow-2xs transition [--specular-color:#22C55E] hover:bg-emerald-50 active:scale-95 dark:bg-zinc-800 dark:text-emerald-300 dark:hover:bg-zinc-700"
              >
                + {opt.name} (${opt.price.toFixed(2)})
              </button>
            ))}
          </div>
        </main>

        {/* Right: Order Summary & Actions Area */}
        <aside className="flex w-[420px] shrink-0 flex-col gap-3.5 overflow-y-auto border-l border-[#E4E4E7] bg-white p-5 xl:w-[526px] xl:p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="border-specular-neutral flex flex-col gap-1.5 rounded-[10px] bg-[#FAFAFA] p-3 xl:p-4 dark:bg-zinc-800/40">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#18181B] dark:text-zinc-100">
                Informasi Meja &amp; Tamu
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-medium text-[#92400E] dark:bg-amber-950/40 dark:text-amber-400">
                <Users className="size-3.5" />
                <span>Terisi</span>
              </span>
            </div>
            <span className="text-[12px] font-medium text-[#27272A] dark:text-zinc-200">
              Tamu: Bpk. Hendra (Member #MBR-9021) · 4 Tamu
            </span>
            <span className="text-[11px] text-[#71717A] dark:text-zinc-400">
              Pelayan: Ana R. · Waktu Order: 12:04 PM
            </span>
          </div>

          <div className="border-specular-neutral flex flex-col gap-2 rounded-[10px] bg-[#FAFAFA] p-3 xl:p-4 dark:bg-zinc-800/40">
            <span className="text-[13px] font-semibold text-[#18181B] dark:text-zinc-100">
              Ringkasan Pembayaran
            </span>

            <div className="space-y-1.5 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-[#71717A] dark:text-zinc-400">Subtotal 5 Item</span>
                <span className="font-medium text-[#18181B] tabular-nums dark:text-zinc-200">
                  $48.65
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#71717A] dark:text-zinc-400">Diskon Member 10%</span>
                <span className="font-medium text-[#059669] tabular-nums dark:text-emerald-400">
                  -$4.86
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#71717A] dark:text-zinc-400">Service Charge 5%</span>
                <span className="font-medium text-[#71717A] tabular-nums dark:text-zinc-300">
                  +$2.19
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#71717A] dark:text-zinc-400">Pajak Resto PB1 11%</span>
                <span className="font-medium text-[#71717A] tabular-nums dark:text-zinc-300">
                  +$4.67
                </span>
              </div>
            </div>

            <div className="mt-1 flex items-center justify-between border-t border-[#E4E4E7] pt-2 dark:border-zinc-700">
              <span className="text-[14px] font-semibold text-[#18181B] dark:text-zinc-100">
                Total Akhir
              </span>
              <span className="text-[20px] font-semibold text-[#18181B] tabular-nums dark:text-zinc-100">
                $50.65
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Link
              href={`/pos/bayar?meja=${tableNumber}`}
              className="border-specular-primary flex h-[48px] w-full items-center justify-center rounded-[10px] bg-[#18181B] bg-gradient-to-r from-[#52525B] to-[#0A0A0A] text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99] dark:from-zinc-700 dark:to-zinc-900"
            >
              Lanjut ke Pembayaran ($50.65)
            </Link>

            <button
              type="button"
              onClick={handleSaveChanges}
              className="border-specular-neutral flex h-[40px] w-full items-center justify-center rounded-xl bg-white text-[14px] font-semibold text-[#18181B] shadow-2xs transition hover:bg-zinc-50 active:scale-[0.99] dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              Simpan Perubahan Order
            </button>
          </div>

          <div className="border-urgent-solid flex flex-col gap-2.5 rounded-xl bg-[#FEF2F2] p-3.5 xl:p-4 dark:bg-red-950/20">
            <div>
              <span className="text-[13px] font-semibold text-[#991B1B] dark:text-red-300">
                ⚠️ Batalkan Pesanan Meja {tableNumber}
              </span>
              <p className="mt-0.5 text-[11px] text-[#B91C1C] dark:text-red-400">
                Pilih alasan pembatalan resmi untuk pencatatan void audit kasir:
              </p>
            </div>

            <div className="space-y-2 text-[12px]">
              {VOID_REASONS.map((reason) => {
                const isSelected = selectedVoidReason === reason;
                return (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setSelectedVoidReason(reason)}
                    className="flex w-full cursor-pointer items-center gap-2 text-left transition"
                  >
                    <div
                      className={`flex size-3.5 shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                        isSelected ? "border-[#DC2626]" : "border-[#FCA5A5]"
                      }`}
                    >
                      {isSelected && <div className="size-1.5 rounded-full bg-[#DC2626]" />}
                    </div>
                    <span className="text-[#991B1B] dark:text-red-300">{reason}</span>
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={voidNote}
              onChange={(e) => setVoidNote(e.target.value)}
              placeholder="Catatan void: Tamu ada urusan mendesak..."
              className="border-urgent-solid h-9 w-full rounded-md bg-white px-3 text-xs text-[#991B1B] shadow-2xs outline-hidden placeholder:text-[#F87171] focus-visible:ring-2 focus-visible:ring-[#F43F5E]/25 dark:bg-zinc-900 dark:text-red-200"
            />

            <button
              type="button"
              onClick={handleConfirmVoid}
              disabled={isVoiding}
              className="flex h-[38px] w-full items-center justify-center rounded-lg bg-[#DC2626] text-[13px] font-semibold text-white shadow-xs transition hover:bg-[#B91C1C] active:scale-[0.99] disabled:opacity-50"
            >
              {isVoiding ? "Membatalkan Pesanan..." : "Konfirmasi Void Pesanan"}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
