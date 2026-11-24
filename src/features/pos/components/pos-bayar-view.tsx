"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Users, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { PaymentMethodSelector } from "@/components/shared/payment-method-selector";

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

const BARCODE_WIDTHS = [
  2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1, 3, 1, 2, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 2, 3, 1, 2,
  1, 4, 2, 1, 2, 1, 3, 1, 2,
];

interface PosBayarViewProps {
  tableParam?: string;
}

export function PosBayarView({ tableParam = "04" }: PosBayarViewProps) {
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState<string>("cash");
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
        {/* Left: Order Review Area */}
        <main className="flex flex-1 flex-col overflow-y-auto bg-[#FAFAFA] p-5 xl:p-6 dark:bg-zinc-950/60">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[18px] font-semibold text-[#18181B] dark:text-zinc-100">
                Konfirmasi Pesanan &amp; Tagihan Meja {tableParam}
              </h1>
              <p className="mt-0.5 text-[12px] font-medium text-[#71717A] dark:text-zinc-400">
                Order ID: #JM-8492 · Sesi Buka: 12:04 PM (42 Menit) · Waiter: Ana R.
              </p>
            </div>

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

          <div className="mt-4 flex flex-1 flex-col gap-4 xl:flex-row">
            {/* Items List Card */}
            <div className="border-specular-neutral flex flex-1 flex-col rounded-xl bg-white p-4 shadow-2xs xl:max-w-[580px] xl:p-5 dark:bg-zinc-900">
              <h2 className="text-[14px] font-semibold text-[#18181B] dark:text-zinc-100">
                Daftar Menu yang Dipesan ({ORDERED_ITEMS.length} Item)
              </h2>

              <div className="mt-3 flex flex-1 flex-col gap-3 overflow-y-auto">
                {ORDERED_ITEMS.map((item, idx) => (
                  <div
                    key={idx}
                    className="border-specular-neutral flex h-[49px] items-center justify-between rounded-lg bg-[#FAFAFA] px-3 py-2 transition dark:bg-zinc-800/50"
                  >
                    <div className="flex flex-col">
                      <span className="text-[13px] font-semibold text-[#18181B] dark:text-zinc-200">
                        {item.name} {item.qty > 0 ? `(${item.qty}x)` : ""}
                      </span>
                      <span className="text-[11px] font-normal text-[#71717A] dark:text-zinc-400">
                        {item.subtitle}
                      </span>
                    </div>

                    <div className="flex flex-col items-end">
                      <span className="text-[13px] font-semibold text-[#09090B] tabular-nums dark:text-zinc-100">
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

            {/* Bill & Receipt Column */}
            <div className="flex w-full shrink-0 flex-col gap-3.5 xl:w-[360px]">
              <div className="border-specular-neutral flex flex-col gap-3 rounded-xl bg-white p-4 shadow-2xs xl:p-5 dark:bg-zinc-900">
                <h2 className="text-[14px] font-semibold text-[#18181B] dark:text-zinc-100">
                  Rincian Biaya &amp; Pajak
                </h2>

                <div className="space-y-2 text-[12px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#71717A] dark:text-zinc-400">
                      Subtotal Menu (5 Item)
                    </span>
                    <span className="font-medium text-[#18181B] tabular-nums dark:text-zinc-200">
                      $48.65
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#71717A] dark:text-zinc-400">Diskon Member (10%)</span>
                    <span className="font-medium text-[#059669] tabular-nums dark:text-emerald-400">
                      -$4.86
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#71717A] dark:text-zinc-400">Service Charge (5%)</span>
                    <span className="font-medium text-[#71717A] tabular-nums dark:text-zinc-300">
                      +$2.19
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#71717A] dark:text-zinc-400">Pajak PB1 Resto (11%)</span>
                    <span className="font-medium text-[#71717A] tabular-nums dark:text-zinc-300">
                      +$4.67
                    </span>
                  </div>
                </div>

                <div className="border-specular-neutral flex items-center justify-between rounded-lg bg-[#F4F4F5] px-4 py-3 dark:bg-zinc-800/80">
                  <div className="flex flex-col">
                    <span className="text-[13px] font-semibold text-[#18181B] dark:text-zinc-100">
                      Total Tagihan
                    </span>
                    <span className="text-[10px] text-[#71717A] dark:text-zinc-400">
                      Sudah termasuk PB1 &amp; Service
                    </span>
                  </div>
                  <span className="text-[20px] font-semibold text-[#18181B] tabular-nums dark:text-zinc-100">
                    $50.65
                  </span>
                </div>

                <div className="border-specular-status flex flex-col gap-0.5 rounded-lg bg-[#EFF6FF] px-3 py-2.5 [--specular-color:#3B82F6] dark:bg-blue-950/30">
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
              <div className="border-specular-neutral relative flex flex-col overflow-hidden rounded-2xl bg-[#FAFAFA] dark:bg-zinc-900/60">
                <div className="flex flex-col gap-3 p-5 pb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-semibold text-[#09090B] dark:text-zinc-100">
                      JaMeja Resto · Tagihan Meja
                    </span>
                    <span className="border-specular-neutral rounded-[4px] bg-white px-2 py-0.5 text-[11px] font-medium text-[#18181B] shadow-2xs dark:bg-zinc-800 dark:text-zinc-200">
                      Dine-In · Meja T-04
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[12px] text-[#71717A] dark:text-zinc-400">
                    <span>Order #8421 · 2 Tamu</span>
                    <span>07 Nov 2026, 12:45</span>
                  </div>
                </div>

                <div className="relative flex h-4 items-center">
                  <div className="-ml-[1px] h-4 w-2 rounded-r-full border-y border-r border-[#E4E4E7] bg-[#FAFAFA] dark:border-zinc-800 dark:bg-zinc-950" />
                  <div className="flex-1 border-t border-dashed border-[#E4E4E7] dark:border-zinc-800" />
                  <div className="-mr-[1px] h-4 w-2 rounded-l-full border-y border-l border-[#E4E4E7] bg-[#FAFAFA] dark:border-zinc-800 dark:bg-zinc-950" />
                </div>

                <div className="space-y-2 p-5 py-4 text-[12px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#18181B] dark:text-zinc-200">
                      1x Paneer Fiesta Delight (Cheese Burst)
                    </span>
                    <span className="font-medium text-[#18181B] tabular-nums dark:text-zinc-200">
                      $29.90
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#18181B] dark:text-zinc-200">
                      1x Butter Chicken (Extra Gravy)
                    </span>
                    <span className="font-medium text-[#18181B] tabular-nums dark:text-zinc-200">
                      $20.90
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#18181B] dark:text-zinc-200">
                      2x Garlic Naan (Butter Brushed)
                    </span>
                    <span className="font-medium text-[#18181B] tabular-nums dark:text-zinc-200">
                      $7.74
                    </span>
                  </div>

                  <div className="my-1 border-t border-dashed border-[#E4E4E7] dark:border-zinc-800" />

                  <div className="flex items-center justify-between text-[#71717A] dark:text-zinc-400">
                    <span>Subtotal</span>
                    <span className="font-medium text-[#18181B] tabular-nums dark:text-zinc-200">
                      $54.20
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#71717A] dark:text-zinc-400">
                    <span>Service Charge (3%)</span>
                    <span className="tabular-nums">$1.63</span>
                  </div>
                  <div className="flex items-center justify-between text-[#71717A] dark:text-zinc-400">
                    <span>Pajak PB1 (5%)</span>
                    <span className="tabular-nums">$2.71</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[13px] font-semibold text-[#18181B] dark:text-zinc-100">
                      Total Pembayaran
                    </span>
                    <span className="text-[14px] font-semibold text-[#18181B] tabular-nums dark:text-zinc-100">
                      $58.54
                    </span>
                  </div>
                </div>

                <div className="relative flex h-4 items-center">
                  <div className="-ml-[1px] h-4 w-2 rounded-r-full border-y border-r border-[#E4E4E7] bg-[#FAFAFA] dark:border-zinc-800 dark:bg-zinc-950" />
                  <div className="flex-1 border-t border-dashed border-[#E4E4E7] dark:border-zinc-800" />
                  <div className="-mr-[1px] h-4 w-2 rounded-l-full border-y border-l border-[#E4E4E7] bg-[#FAFAFA] dark:border-zinc-800 dark:bg-zinc-950" />
                </div>

                <div className="flex flex-col items-center justify-center p-4 pb-5">
                  <div className="flex h-[30px] w-[133px] items-center justify-center gap-[2px] overflow-hidden">
                    {BARCODE_WIDTHS.map((w, i) => (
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

                <div className="relative flex h-2 w-full overflow-hidden leading-none">
                  <svg
                    className="w-full text-[#E4E4E7] dark:text-zinc-800"
                    height="8"
                    viewBox="0 0 358 8"
                    preserveAspectRatio="none"
                    fill="none"
                  >
                    <path
                      d="M0,0 Q9,8 18,0 Q27,8 36,0 Q45,8 54,0 Q63,8 72,0 Q81,8 90,0 Q99,8 108,0 Q117,8 126,0 Q135,8 144,0 Q153,8 162,0 Q171,8 180,0 Q189,8 198,0 Q207,8 216,0 Q225,8 234,0 Q243,8 252,0 Q261,8 270,0 Q279,8 288,0 Q297,8 306,0 Q315,8 324,0 Q333,8 342,0 Q351,8 358,0"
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

        {/* Right: Payment Terminal Panel */}
        <aside className="flex w-[400px] shrink-0 flex-col justify-between overflow-y-auto border-l border-[#E4E4E7] bg-white p-4 xl:p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="space-y-3.5">
            <div>
              <h2 className="text-[16px] font-semibold text-[#18181B] dark:text-zinc-100">
                Pilih Metode Pembayaran
              </h2>
              <p className="mt-0.5 text-[12px] font-medium text-[#71717A] tabular-nums dark:text-zinc-400">
                Tagihan: ${BILL_TOTAL.toFixed(2)} · Kasir #01
              </p>
            </div>

            <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} />

            {/* Cash Calculator Box */}
            <div className="border-specular-neutral flex flex-col gap-2.5 rounded-[10px] bg-[#FAFAFA] p-3.5 xl:p-4 dark:bg-zinc-800/40">
              <span className="text-[12px] font-semibold text-[#52525B] dark:text-zinc-300">
                Nominal Uang Tunai Diterima
              </span>

              <div className="grid grid-cols-4 gap-1.5">
                {PRESETS.map((p) => {
                  const isSelected = cashGiven === p.value;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setCashGiven(p.value)}
                      className={`flex h-[30px] cursor-pointer items-center justify-center rounded-[6px] text-[11px] font-medium tabular-nums transition active:scale-95 ${
                        isSelected
                          ? "border-specular-status bg-white font-semibold text-[#18181B] shadow-2xs [--specular-color:#09090B] dark:bg-zinc-800 dark:text-zinc-100 dark:[--specular-color:#FFFFFF]"
                          : "border-specular-neutral bg-white text-[#18181B] dark:bg-zinc-800/80 dark:text-zinc-300"
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              <div className="border-specular-neutral flex h-[44px] items-center justify-between rounded-lg bg-white px-3.5 shadow-2xs dark:bg-zinc-900">
                <span className="text-[12px] font-medium text-[#71717A] dark:text-zinc-400">
                  Diterima:
                </span>
                <div className="flex items-center">
                  <span className="text-[18px] font-semibold text-[#18181B] tabular-nums dark:text-zinc-100">
                    ${cashGiven.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="border-specular-status flex h-[42px] items-center justify-between rounded-lg bg-[#ECFDF5] px-3.5 [--specular-color:#10B981] dark:bg-emerald-950/30">
                <span className="text-[12px] font-semibold text-[#065F46] dark:text-emerald-400">
                  Kembalian Kasir:
                </span>
                <span className="text-[18px] font-semibold text-[#059669] tabular-nums dark:text-emerald-400">
                  ${changeAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 pt-2">
            <button
              type="button"
              onClick={handleConfirmPayment}
              disabled={isProcessing}
              className="border-specular-primary flex h-[48px] w-full items-center justify-center rounded-[10px] bg-[#18181B] bg-gradient-to-r from-[#52525B] to-[#0A0A0A] text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99] disabled:opacity-50 dark:from-zinc-700 dark:to-zinc-900"
            >
              {isProcessing
                ? "Memproses Pembayaran..."
                : `Konfirmasi Bayar $${BILL_TOTAL.toFixed(2)}`}
            </button>

            <button
              type="button"
              onClick={handlePrintTempReceipt}
              className="border-specular-neutral flex h-[40px] w-full items-center justify-center rounded-xl bg-white text-[14px] font-semibold text-[#18181B] shadow-2xs transition hover:bg-zinc-50 active:scale-[0.99] dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              Cetak Struk Sementara
            </button>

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
