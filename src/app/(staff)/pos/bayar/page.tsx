"use client";

import { useState, useMemo, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Users, CheckCircle2, Wallet, CreditCard, QrCode, Smartphone } from "lucide-react";
import { toast } from "sonner";

type PaymentMethodType = "cash" | "qris" | "card" | "ewallet";

const BILL_TOTAL = 50.65;

interface OrderItemRow {
  name: string;
  qty: number;
  subtitle: string;
  price: number;
  served?: boolean;
}

const ORDERED_ITEMS: OrderItemRow[] = [
  {
    name: "Gulab Jamun",
    qty: 1,
    subtitle: "$8.50 · Dessert manis tradisional",
    price: 8.5,
    served: true,
  },
  {
    name: "Garlic Naan",
    qty: 2,
    subtitle: "$3.50 · Fresh dari tandoor dapur",
    price: 7.0,
    served: true,
  },
  {
    name: "Vegetable Pakoras",
    qty: 1,
    subtitle: "$12.00 · Goreng renyah, saus mint",
    price: 12.0,
    served: true,
  },
  {
    name: "Chicken Kadai",
    qty: 1,
    subtitle: "$16.50 · Tingkat pedas: Sedang",
    price: 16.5,
    served: true,
  },
  {
    name: "Mango Lassi",
    qty: 1,
    subtitle: "$4.65 · Minuman dingin segar",
    price: 4.65,
    served: true,
  },
  {
    name: "Basmati Rice",
    qty: 2,
    subtitle: "2x porsi · $3.00 / porsi",
    price: 6.0,
    served: false,
  },
  {
    name: "Mineral Water",
    qty: 2,
    subtitle: "2x botol 600ml · $1.50 / porsi",
    price: 3.0,
    served: false,
  },
];

const PRESETS = [
  { label: "$50.65 Pas", value: 50.65 },
  { label: "$60.00", value: 60.0 },
  { label: "$70.00", value: 70.0 },
  { label: "$100.00", value: 100.0 },
];

function BayarKasirContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tableParam = searchParams.get("meja") || "04";

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>("cash");
  const [cashGiven, setCashGiven] = useState<number>(60.0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const changeAmount = useMemo(() => {
    return Math.max(0, Math.round((cashGiven - BILL_TOTAL + Number.EPSILON) * 100) / 100);
  }, [cashGiven]);

  function handleConfirmPayment() {
    setIsProcessing(true);
    toast.success("Pembayaran Berhasil Dikonfirmasi!", {
      description: `Tagihan Meja ${tableParam} sebesar $${BILL_TOTAL.toFixed(2)} telah lunas.`,
    });
    setTimeout(() => {
      setIsProcessing(false);
      router.push("/pos/order/baru");
    }, 1200);
  }

  function handlePrintTempReceipt() {
    toast.info("Mencetak Struk Sementara...", {
      description: `Struk Meja ${tableParam} dikirim ke printer thermal kasir.`,
    });
  }

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-white select-none dark:bg-zinc-950">
      {/* Window Title Bar (52px) */}
      <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-5 dark:border-zinc-800 dark:bg-zinc-900">
        {/* Leading: Logo button + Divider + Breadcrumb */}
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
            POS / Bayar Kasir · Meja {tableParam}
          </span>
        </div>

        {/* Trailing: Circular Profile Avatar (26px) */}
        <div className="relative size-[26px] shrink-0 overflow-hidden rounded-full border border-[#E4E4E7] shadow-2xs dark:border-zinc-700">
          <Image
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
            alt="Staff Avatar"
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      </header>

      {/* Main Content Area: Left (Order Review Area) + Right (Payment Terminal Panel) */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Order Review Area */}
        <main className="flex flex-1 flex-col overflow-y-auto bg-[#FAFAFA] p-5 xl:p-6 dark:bg-zinc-950/60">
          {/* Review Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[18px] font-semibold text-[#18181B] dark:text-zinc-100">
                Konfirmasi Pesanan &amp; Tagihan Meja {tableParam}
              </h1>
              <p className="mt-0.5 text-[12px] font-medium text-[#71717A] dark:text-zinc-400">
                Order ID: #JM-8492 · Sesi Buka: 12:04 PM (42 Menit) · Waiter: Ana R.
              </p>
            </div>

            {/* Status Badges */}
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-medium text-[#92400E] dark:bg-amber-950/40 dark:text-amber-400">
                <Users className="size-3.5" />
                <span>Terisi</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-medium text-[#166534] dark:bg-emerald-950/40 dark:text-emerald-400">
                <CheckCircle2 className="size-3.5" />
                <span>Siap Saji</span>
              </span>
            </div>
          </div>

          {/* Review Body Grid: Items List Card + Bill & Receipt Column */}
          <div className="mt-4 flex flex-1 flex-col gap-4 xl:flex-row">
            {/* Items List Card (580px) */}
            <div className="flex flex-1 flex-col rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-2xs xl:max-w-[580px] xl:p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="text-[14px] font-semibold text-[#18181B] dark:text-zinc-100">
                Daftar Menu yang Dipesan ({ORDERED_ITEMS.length} Item)
              </h2>

              <div className="mt-3 flex flex-1 flex-col gap-3 overflow-y-auto">
                {ORDERED_ITEMS.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex h-[49px] items-center justify-between rounded-lg border border-[#F4F4F5] bg-[#FAFAFA] px-3 py-2 transition dark:border-zinc-800/80 dark:bg-zinc-800/50"
                  >
                    {/* Left: Item Name & Subtitle */}
                    <div className="flex flex-col">
                      <span className="text-[13px] font-semibold text-[#18181B] dark:text-zinc-200">
                        {item.name} {item.qty > 0 ? `(${item.qty}x)` : ""}
                      </span>
                      <span className="text-[11px] font-normal text-[#71717A] dark:text-zinc-400">
                        {item.subtitle}
                      </span>
                    </div>

                    {/* Right: Price & Status */}
                    <div className="flex flex-col items-end">
                      <span className="text-[13px] font-semibold text-[#09090B] dark:text-zinc-100">
                        ${item.price.toFixed(2)}
                      </span>
                      {item.served && (
                        <span className="text-[10px] font-medium text-[#059669] dark:text-emerald-400">
                          Disajikan ✓
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bill & Receipt Column (360px) */}
            <div className="flex w-full shrink-0 flex-col gap-3.5 xl:w-[360px]">
              {/* Cost Summary Card (360px) */}
              <div className="flex flex-col gap-3 rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-2xs xl:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="text-[14px] font-semibold text-[#18181B] dark:text-zinc-100">
                  Rincian Biaya &amp; Pajak
                </h2>

                <div className="space-y-2 text-[12px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#71717A] dark:text-zinc-400">
                      Subtotal Menu (5 Item)
                    </span>
                    <span className="font-medium text-[#18181B] dark:text-zinc-200">$48.65</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#71717A] dark:text-zinc-400">Diskon Member (10%)</span>
                    <span className="font-medium text-[#059669] dark:text-emerald-400">-$4.86</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#71717A] dark:text-zinc-400">Service Charge (5%)</span>
                    <span className="font-medium text-[#71717A] dark:text-zinc-300">+$2.19</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#71717A] dark:text-zinc-400">Pajak PB1 Resto (11%)</span>
                    <span className="font-medium text-[#71717A] dark:text-zinc-300">+$4.67</span>
                  </div>
                </div>

                {/* Total Box */}
                <div className="flex items-center justify-between rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] px-4 py-3 dark:border-zinc-800 dark:bg-zinc-800/80">
                  <div className="flex flex-col">
                    <span className="text-[13px] font-semibold text-[#18181B] dark:text-zinc-100">
                      Total Tagihan
                    </span>
                    <span className="text-[10px] text-[#71717A] dark:text-zinc-400">
                      Sudah termasuk PB1 &amp; Service
                    </span>
                  </div>
                  <span className="text-[20px] font-semibold text-[#18181B] dark:text-zinc-100">
                    $50.65
                  </span>
                </div>

                {/* Info Banner */}
                <div className="flex flex-col gap-0.5 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2.5 dark:border-blue-900/40 dark:bg-blue-950/30">
                  <span className="text-[11px] font-medium text-[#2563EB] dark:text-blue-400">
                    ℹ Info Kasir:
                  </span>
                  <p className="text-[11px] leading-relaxed text-[#1D4ED8] dark:text-blue-300">
                    Pelanggan menunjukkan kartu Member Gold (#MBR-9021). Diskon 10% otomatis
                    diaplikasikan.
                  </p>
                </div>
              </div>

              {/* Dine-In Receipt Ticket Showcase */}
              <div className="relative flex flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] dark:border-zinc-800 dark:bg-zinc-900/60">
                {/* Receipt Top */}
                <div className="flex flex-col gap-3 p-5 pb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-semibold text-[#09090B] dark:text-zinc-100">
                      JaMeja Resto · Tagihan Meja
                    </span>
                    <span className="rounded-[4px] border border-[#E4E4E7] bg-white px-2 py-0.5 text-[11px] font-medium text-[#18181B] shadow-2xs dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                      Dine-In · Meja T-04
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[12px] text-[#71717A] dark:text-zinc-400">
                    <span>Order #8421 · 2 Tamu</span>
                    <span>07 Nov 2026, 12:45</span>
                  </div>
                </div>

                {/* Notch Divider Row 1 */}
                <div className="relative flex h-4 items-center">
                  {/* Left Cutout */}
                  <div className="-ml-[1px] h-4 w-2 rounded-r-full border-y border-r border-[#E4E4E7] bg-[#FAFAFA] dark:border-zinc-800 dark:bg-zinc-950" />
                  {/* Hairline Divider */}
                  <div className="flex-1 border-t border-dashed border-[#E4E4E7] dark:border-zinc-800" />
                  {/* Right Cutout */}
                  <div className="-mr-[1px] h-4 w-2 rounded-l-full border-y border-l border-[#E4E4E7] bg-[#FAFAFA] dark:border-zinc-800 dark:bg-zinc-950" />
                </div>

                {/* Receipt Items */}
                <div className="space-y-2 p-5 py-4 text-[12px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#18181B] dark:text-zinc-200">
                      1x Paneer Fiesta Delight (Cheese Burst)
                    </span>
                    <span className="font-medium text-[#18181B] dark:text-zinc-200">$29.90</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#18181B] dark:text-zinc-200">
                      1x Butter Chicken (Extra Gravy)
                    </span>
                    <span className="font-medium text-[#18181B] dark:text-zinc-200">$20.90</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#18181B] dark:text-zinc-200">
                      2x Garlic Naan (Butter Brushed)
                    </span>
                    <span className="font-medium text-[#18181B] dark:text-zinc-200">$7.74</span>
                  </div>

                  <div className="my-1 border-t border-dashed border-[#E4E4E7] dark:border-zinc-800" />

                  <div className="flex items-center justify-between text-[#71717A] dark:text-zinc-400">
                    <span>Subtotal</span>
                    <span className="font-medium text-[#18181B] dark:text-zinc-200">$54.20</span>
                  </div>
                  <div className="flex items-center justify-between text-[#71717A] dark:text-zinc-400">
                    <span>Service Charge (3%)</span>
                    <span>$1.63</span>
                  </div>
                  <div className="flex items-center justify-between text-[#71717A] dark:text-zinc-400">
                    <span>Pajak PB1 (5%)</span>
                    <span>$2.71</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[13px] font-semibold text-[#18181B] dark:text-zinc-100">
                      Total Pembayaran
                    </span>
                    <span className="text-[14px] font-semibold text-[#18181B] dark:text-zinc-100">
                      $58.54
                    </span>
                  </div>
                </div>

                {/* Notch Divider Row 2 */}
                <div className="relative flex h-4 items-center">
                  {/* Left Cutout */}
                  <div className="-ml-[1px] h-4 w-2 rounded-r-full border-y border-r border-[#E4E4E7] bg-[#FAFAFA] dark:border-zinc-800 dark:bg-zinc-950" />
                  {/* Hairline Divider */}
                  <div className="flex-1 border-t border-dashed border-[#E4E4E7] dark:border-zinc-800" />
                  {/* Right Cutout */}
                  <div className="-mr-[1px] h-4 w-2 rounded-l-full border-y border-l border-[#E4E4E7] bg-[#FAFAFA] dark:border-zinc-800 dark:bg-zinc-950" />
                </div>

                {/* Receipt Barcode */}
                <div className="flex flex-col items-center justify-center p-4 pb-5">
                  {/* Thermal Barcode Lines */}
                  <div className="flex h-[30px] w-[133px] items-center justify-center gap-[2px] overflow-hidden">
                    {[
                      2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1, 3, 1, 2, 3, 1, 2, 4, 1, 2, 1,
                      3, 2, 1, 2, 3, 1, 2, 1, 4, 2, 1, 2, 1, 3, 1, 2,
                    ].map((w, i) => (
                      <span
                        key={i}
                        className="h-full bg-[#09090B] dark:bg-zinc-100"
                        style={{ width: `${w}px` }}
                      />
                    ))}
                  </div>
                  <span className="mt-1.5 text-[10px] font-semibold tracking-[0.15em] text-[#09090B] dark:text-zinc-200">
                    JM-8421-2026-T04
                  </span>
                </div>

                {/* Scalloped Tear Edge */}
                <div className="relative flex h-2 w-full overflow-hidden leading-none">
                  <svg
                    className="w-full text-[#E4E4E7] dark:text-zinc-800"
                    height="8"
                    viewBox="0 0 358 8"
                    preserveAspectRatio="none"
                    fill="none"
                  >
                    <path
                      d="M0,0 
                         Q9,8 18,0 Q27,8 36,0 Q45,8 54,0 Q63,8 72,0 Q81,8 90,0 
                         Q99,8 108,0 Q117,8 126,0 Q135,8 144,0 Q153,8 162,0 Q171,8 180,0 
                         Q189,8 198,0 Q207,8 216,0 Q225,8 234,0 Q243,8 252,0 Q261,8 270,0 
                         Q279,8 288,0 Q297,8 306,0 Q315,8 324,0 Q333,8 342,0 Q351,8 358,0"
                      stroke="currentColor"
                      strokeWidth="1"
                      fill="transparent"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Right: Payment Terminal Panel (400px) */}
        <aside className="flex w-[400px] shrink-0 flex-col justify-between overflow-y-auto border-l border-[#E4E4E7] bg-white p-4 xl:p-5 dark:border-zinc-800 dark:bg-zinc-900">
          {/* Top section: Head + Payment Methods + Cash Calculator */}
          <div className="space-y-3.5">
            {/* Terminal Head */}
            <div>
              <h2 className="text-[16px] font-semibold text-[#18181B] dark:text-zinc-100">
                Pilih Metode Pembayaran
              </h2>
              <p className="mt-0.5 text-[12px] font-medium text-[#71717A] dark:text-zinc-400">
                Tagihan: ${BILL_TOTAL.toFixed(2)} · Kasir #01
              </p>
            </div>

            {/* Payment Methods (4 Cards) */}
            <div className="space-y-2">
              {/* Method 1: Bayar Tunai di Kasir */}
              <button
                type="button"
                onClick={() => setPaymentMethod("cash")}
                className={`flex h-[56px] w-full items-center justify-between rounded-xl p-[9px_12px] text-left transition active:scale-[0.99] ${
                  paymentMethod === "cash"
                    ? "border-[1.2px] border-amber-500 bg-[#FFFBEB] dark:border-amber-500/80 dark:bg-amber-950/20"
                    : "border border-[#E4E4E7] bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-800">
                    <Wallet className="size-4 text-[#18181B] dark:text-zinc-200" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[14px] font-semibold text-[#09090B] dark:text-zinc-100">
                      Bayar Tunai di Kasir
                    </span>
                    <span className="text-[11px] text-[#71717A] dark:text-zinc-400">
                      Bawa bukti order ini ke kasir
                    </span>
                  </div>
                </div>

                {/* Radio Indicator */}
                <div
                  className={`flex size-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                    paymentMethod === "cash"
                      ? "border-amber-500"
                      : "border-[#D4D4D8] dark:border-zinc-700"
                  }`}
                >
                  {paymentMethod === "cash" && <div className="size-2 rounded-full bg-amber-500" />}
                </div>
              </button>

              {/* Method 2: QRIS / Kode QR */}
              <button
                type="button"
                onClick={() => setPaymentMethod("qris")}
                className={`flex h-[56px] w-full items-center justify-between rounded-xl p-[9px_12px] text-left transition active:scale-[0.99] ${
                  paymentMethod === "qris"
                    ? "border-[1.2px] border-amber-500 bg-[#FFFBEB] dark:border-amber-500/80 dark:bg-amber-950/20"
                    : "border border-[#E4E4E7] bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-800">
                    <QrCode className="size-4 text-[#18181B] dark:text-zinc-200" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[14px] font-semibold text-[#09090B] dark:text-zinc-100">
                      QRIS / Kode QR
                    </span>
                    <span className="text-[11px] text-[#71717A] dark:text-zinc-400">
                      Verifikasi otomatis instan
                    </span>
                  </div>
                </div>

                <div
                  className={`flex size-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                    paymentMethod === "qris"
                      ? "border-amber-500"
                      : "border-[#D4D4D8] dark:border-zinc-700"
                  }`}
                >
                  {paymentMethod === "qris" && <div className="size-2 rounded-full bg-amber-500" />}
                </div>
              </button>

              {/* Method 3: Kartu Debit / Kredit (EDC) */}
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`flex h-[56px] w-full items-center justify-between rounded-xl p-[9px_12px] text-left transition active:scale-[0.99] ${
                  paymentMethod === "card"
                    ? "border-[1.2px] border-amber-500 bg-[#FFFBEB] dark:border-amber-500/80 dark:bg-amber-950/20"
                    : "border border-[#E4E4E7] bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-800">
                    <CreditCard className="size-4 text-[#18181B] dark:text-zinc-200" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[14px] font-semibold text-[#09090B] dark:text-zinc-100">
                      Kartu Debit / Kredit (EDC)
                    </span>
                    <span className="text-[11px] text-[#71717A] dark:text-zinc-400">
                      Mesin EDC dibawa pelayan ke meja
                    </span>
                  </div>
                </div>

                <div
                  className={`flex size-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                    paymentMethod === "card"
                      ? "border-amber-500"
                      : "border-[#D4D4D8] dark:border-zinc-700"
                  }`}
                >
                  {paymentMethod === "card" && <div className="size-2 rounded-full bg-amber-500" />}
                </div>
              </button>

              {/* Method 4: E-Wallet (GoPay, OVO, DANA) */}
              <button
                type="button"
                onClick={() => setPaymentMethod("ewallet")}
                className={`flex h-[56px] w-full items-center justify-between rounded-xl p-[9px_12px] text-left transition active:scale-[0.99] ${
                  paymentMethod === "ewallet"
                    ? "border-[1.2px] border-amber-500 bg-[#FFFBEB] dark:border-amber-500/80 dark:bg-amber-950/20"
                    : "border border-[#E4E4E7] bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-800">
                    <Smartphone className="size-4 text-[#18181B] dark:text-zinc-200" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[14px] font-semibold text-[#09090B] dark:text-zinc-100">
                      E-Wallet (GoPay, OVO, DANA)
                    </span>
                    <span className="text-[11px] text-[#71717A] dark:text-zinc-400">
                      Buka aplikasi dompet digital instan
                    </span>
                  </div>
                </div>

                <div
                  className={`flex size-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                    paymentMethod === "ewallet"
                      ? "border-amber-500"
                      : "border-[#D4D4D8] dark:border-zinc-700"
                  }`}
                >
                  {paymentMethod === "ewallet" && (
                    <div className="size-2 rounded-full bg-amber-500" />
                  )}
                </div>
              </button>
            </div>

            {/* Cash Calculator Box */}
            <div className="flex flex-col gap-2.5 rounded-[10px] border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 xl:p-4 dark:border-zinc-800 dark:bg-zinc-800/40">
              <span className="text-[12px] font-semibold text-[#52525B] dark:text-zinc-300">
                Nominal Uang Tunai Diterima
              </span>

              {/* Preset Buttons */}
              <div className="grid grid-cols-4 gap-1.5">
                {PRESETS.map((p) => {
                  const isSelected = cashGiven === p.value;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setCashGiven(p.value)}
                      className={`flex h-[30px] cursor-pointer items-center justify-center rounded-[6px] border text-[11px] font-medium transition active:scale-95 ${
                        isSelected
                          ? "border-[#18181B] bg-white font-semibold text-[#18181B] shadow-2xs dark:border-zinc-100 dark:bg-zinc-800 dark:text-zinc-100"
                          : "border-[#D4D4D8] bg-white text-[#18181B] hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300"
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              {/* Cash Input Display */}
              <div className="flex h-[44px] items-center justify-between rounded-lg border border-[#18181B] bg-white px-3.5 shadow-2xs dark:border-zinc-700 dark:bg-zinc-900">
                <span className="text-[12px] font-medium text-[#71717A] dark:text-zinc-400">
                  Diterima:
                </span>
                <div className="flex items-center">
                  <span className="text-[18px] font-semibold text-[#18181B] dark:text-zinc-100">
                    ${cashGiven.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Kembalian Result Pill */}
              <div className="flex h-[42px] items-center justify-between rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                <span className="text-[12px] font-semibold text-[#065F46] dark:text-emerald-400">
                  Kembalian Kasir:
                </span>
                <span className="text-[18px] font-semibold text-[#059669] dark:text-emerald-400">
                  ${changeAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Bottom section: Button Group */}
          <div className="mt-4 flex flex-col gap-2 pt-2">
            {/* Button Primary: Konfirmasi Bayar $50.65 */}
            <button
              type="button"
              onClick={handleConfirmPayment}
              disabled={isProcessing}
              className="flex h-[48px] w-full items-center justify-center rounded-[10px] bg-[#18181B] bg-gradient-to-r from-[#52525B] to-[#0A0A0A] text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99] disabled:opacity-50 dark:from-zinc-700 dark:to-zinc-900"
            >
              {isProcessing
                ? "Memproses Pembayaran..."
                : `Konfirmasi Bayar $${BILL_TOTAL.toFixed(2)}`}
            </button>

            {/* Button Secondary: Cetak Struk Sementara */}
            <button
              type="button"
              onClick={handlePrintTempReceipt}
              className="flex h-[40px] w-full items-center justify-center rounded-xl border border-[#E4E4E7] bg-white text-[14px] font-semibold text-[#18181B] shadow-2xs transition hover:bg-zinc-50 active:scale-[0.99] dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              Cetak Struk Sementara
            </button>

            {/* Button Ghost: Kembali ke Menu Order */}
            <Link
              href={`/pos/order/baru?meja=t-${tableParam}`}
              className="flex h-[36px] w-full items-center justify-center rounded-[10px] text-[14px] font-medium text-[#71717A] transition hover:bg-zinc-100 hover:text-zinc-900 active:scale-[0.99] dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              Kembali ke Menu Order
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function PosBayarPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-white text-xs text-zinc-500">
          Memuat Kasir Pembayaran...
        </div>
      }
    >
      <BayarKasirContent />
    </Suspense>
  );
}
