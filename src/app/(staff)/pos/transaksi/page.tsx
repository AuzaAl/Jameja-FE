"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft, Search, Printer } from "lucide-react";
import { toast } from "sonner";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";
import { PosQuickViewOrderDrawer } from "@/features/pos/components/modals/pos-quick-view-order-drawer";
import { PosPaymentModal } from "@/features/pos/components/modals/pos-payment-modal";

type OperationalTab = "open-bills" | "history";
type HistoryFilter = "all" | "my-tables" | "lunas" | "void";

interface ReceiptItemLine {
  label: string;
  amountRp: number;
}

interface PosOrderRecord {
  id: string;
  orderCode: string;
  tableChannel: string;
  tableShort: string;
  timeWib: string;
  paymentLabel: string;
  paymentShort: string;
  staffName: string;
  guestName: string;
  isMyTable: boolean;
  totalRp: number;
  subtotalRp: number;
  itemCount: number;
  discountPercent: number;
  discountRp: number;
  serviceAndTaxRp: number;
  status: "lunas" | "void" | "open-bill";
  items: ReceiptItemLine[];
}

const HISTORY_ORDERS: PosOrderRecord[] = [
  {
    id: "JM-8492",
    orderCode: "#JM-8492",
    tableChannel: "Meja T-04 · Dine In",
    tableShort: "Meja T-04",
    timeWib: "12:04 WIB",
    paymentLabel: "QRIS",
    paymentShort: "QRIS",
    staffName: "Ana R.",
    guestName: "Bpk. Hendra",
    isMyTable: true,
    totalRp: 665280,
    subtotalRp: 640000,
    itemCount: 7,
    discountPercent: 10,
    discountRp: 64000,
    serviceAndTaxRp: 89280,
    status: "lunas",
    items: [
      { label: "1× Chicken Kadai", amountRp: 145000 },
      { label: "2× Garlic Naan", amountRp: 70000 },
      { label: "1× Paneer Tikka + 4 item lain", amountRp: 425000 },
    ],
  },
  {
    id: "JM-8491",
    orderCode: "#JM-8491",
    tableChannel: "Meja T-09 · Dine In",
    tableShort: "Meja T-09",
    timeWib: "11:52 WIB",
    paymentLabel: "Tunai",
    paymentShort: "Tunai",
    staffName: "Kasir #01",
    guestName: "Ibu Rina",
    isMyTable: false,
    totalRp: 412500,
    subtotalRp: 357143,
    itemCount: 4,
    discountPercent: 0,
    discountRp: 0,
    serviceAndTaxRp: 55357,
    status: "lunas",
    items: [
      { label: "2× Butter Chicken", amountRp: 240000 },
      { label: "2× Mango Lassi", amountRp: 90000 },
      { label: "1× Basmati Rice", amountRp: 27143 },
    ],
  },
  {
    id: "JM-8490",
    orderCode: "#JM-8490",
    tableChannel: "Counter · Pickup",
    tableShort: "Counter",
    timeWib: "11:38 WIB",
    paymentLabel: "Kartu EDC",
    paymentShort: "Kartu EDC",
    staffName: "Kasir #01",
    guestName: "Sdr. Kevin",
    isMyTable: false,
    totalRp: 285000,
    subtotalRp: 246753,
    itemCount: 3,
    discountPercent: 0,
    discountRp: 0,
    serviceAndTaxRp: 38247,
    status: "lunas",
    items: [
      { label: "1× Chicken Biryani", amountRp: 135000 },
      { label: "2× Garlic Naan", amountRp: 70000 },
      { label: "1× Masala Chai", amountRp: 41753 },
    ],
  },
  {
    id: "JM-8489",
    orderCode: "#JM-8489",
    tableChannel: "Meja T-02 · Dine In",
    tableShort: "Meja T-02",
    timeWib: "11:20 WIB",
    paymentLabel: "QRIS",
    paymentShort: "QRIS",
    staffName: "Ana R.",
    guestName: "Bpk. Surya",
    isMyTable: true,
    totalRp: 540000,
    subtotalRp: 467532,
    itemCount: 6,
    discountPercent: 0,
    discountRp: 0,
    serviceAndTaxRp: 72468,
    status: "lunas",
    items: [
      { label: "1× Tandoori Chicken Platter", amountRp: 215000 },
      { label: "2× Butter Chicken", amountRp: 180000 },
      { label: "3× Minuman & Dessert", amountRp: 72532 },
    ],
  },
  {
    id: "JM-8488",
    orderCode: "#JM-8488",
    tableChannel: "Delivery · GrabFood",
    tableShort: "Delivery",
    timeWib: "11:05 WIB",
    paymentLabel: "QRIS",
    paymentShort: "QRIS",
    staffName: "Kasir #01",
    guestName: "Order #GF-402",
    isMyTable: false,
    totalRp: 198000,
    subtotalRp: 171429,
    itemCount: 3,
    discountPercent: 0,
    discountRp: 0,
    serviceAndTaxRp: 26571,
    status: "lunas",
    items: [
      { label: "1× Vegetable Pakoras", amountRp: 65000 },
      { label: "1× Dal Makhani", amountRp: 75000 },
      { label: "1× Garlic Naan", amountRp: 31429 },
    ],
  },
  {
    id: "JM-8487",
    orderCode: "#JM-8487",
    tableChannel: "Meja T-06 · Dine In",
    tableShort: "Meja T-06",
    timeWib: "10:48 WIB",
    paymentLabel: "Tunai",
    paymentShort: "Tunai",
    staffName: "Void PIN",
    guestName: "Tamu Meja T-06",
    isMyTable: false,
    totalRp: 320000,
    subtotalRp: 277056,
    itemCount: 4,
    discountPercent: 0,
    discountRp: 0,
    serviceAndTaxRp: 42944,
    status: "void",
    items: [
      { label: "2× Mutton Biryani", amountRp: 190000 },
      { label: "2× Mango Lassi", amountRp: 87056 },
    ],
  },
  {
    id: "JM-8486",
    orderCode: "#JM-8486",
    tableChannel: "Meja T-01 · Dine In",
    tableShort: "Meja T-01",
    timeWib: "10:30 WIB",
    paymentLabel: "Kartu EDC",
    paymentShort: "Kartu EDC",
    staffName: "Ana R.",
    guestName: "Ibu Dewi",
    isMyTable: true,
    totalRp: 780000,
    subtotalRp: 675325,
    itemCount: 8,
    discountPercent: 0,
    discountRp: 0,
    serviceAndTaxRp: 104675,
    status: "lunas",
    items: [
      { label: "2× Family Feast Combo", amountRp: 450000 },
      { label: "4× Garlic Naan", amountRp: 140000 },
      { label: "2× Gulab Jamun", amountRp: 85325 },
    ],
  },
];

const OPEN_BILL_ORDERS: PosOrderRecord[] = [
  {
    id: "A-118",
    orderCode: "#A-118",
    tableChannel: "Meja T-04 · Dine In",
    tableShort: "Meja T-04",
    timeWib: "12:18 WIB",
    paymentLabel: "Open Bill",
    paymentShort: "Open Bill",
    staffName: "Ana R.",
    guestName: "Bpk. Hendra",
    isMyTable: true,
    totalRp: 554400,
    subtotalRp: 480000,
    itemCount: 6,
    discountPercent: 0,
    discountRp: 0,
    serviceAndTaxRp: 74400,
    status: "open-bill",
    items: [
      { label: "1× Butter Chicken", amountRp: 145000 },
      { label: "2× Garlic Naan", amountRp: 70000 },
      { label: "1× Vegetable Pakoras + 2 item lain", amountRp: 265000 },
    ],
  },
  {
    id: "A-117",
    orderCode: "#A-117",
    tableChannel: "Meja T-07 · Dine In",
    tableShort: "Meja T-07",
    timeWib: "12:12 WIB",
    paymentLabel: "Open Bill",
    paymentShort: "Open Bill",
    staffName: "Ana R.",
    guestName: "Ibu Laras",
    isMyTable: true,
    totalRp: 346500,
    subtotalRp: 300000,
    itemCount: 4,
    discountPercent: 0,
    discountRp: 0,
    serviceAndTaxRp: 46500,
    status: "open-bill",
    items: [
      { label: "1× Chicken Tikka Masala", amountRp: 140000 },
      { label: "1× Dal Makhani", amountRp: 90000 },
      { label: "2× Mango Lassi", amountRp: 70000 },
    ],
  },
  {
    id: "A-116",
    orderCode: "#A-116",
    tableChannel: "Meja T-11 · Dine In",
    tableShort: "Meja T-11",
    timeWib: "12:05 WIB",
    paymentLabel: "Open Bill",
    paymentShort: "Open Bill",
    staffName: "Kasir #01",
    guestName: "Tamu VIP",
    isMyTable: false,
    totalRp: 890000,
    subtotalRp: 770563,
    itemCount: 9,
    discountPercent: 0,
    discountRp: 0,
    serviceAndTaxRp: 119437,
    status: "open-bill",
    items: [
      { label: "3× Chicken Biryani", amountRp: 405000 },
      { label: "2× Paneer Tikka", amountRp: 240000 },
      { label: "4× Minuman Segar", amountRp: 125563 },
    ],
  },
  {
    id: "A-115",
    orderCode: "#A-115",
    tableChannel: "Meja T-03 · Dine In",
    tableShort: "Meja T-03",
    timeWib: "11:58 WIB",
    paymentLabel: "Open Bill",
    paymentShort: "Open Bill",
    staffName: "Ana R.",
    guestName: "Bpk. Dimas",
    isMyTable: true,
    totalRp: 231000,
    subtotalRp: 200000,
    itemCount: 3,
    discountPercent: 0,
    discountRp: 0,
    serviceAndTaxRp: 31000,
    status: "open-bill",
    items: [
      { label: "1× Butter Chicken", amountRp: 130000 },
      { label: "2× Garlic Naan", amountRp: 70000 },
    ],
  },
  {
    id: "A-114",
    orderCode: "#A-114",
    tableChannel: "Meja T-08 · Dine In",
    tableShort: "Meja T-08",
    timeWib: "11:45 WIB",
    paymentLabel: "Open Bill",
    paymentShort: "Open Bill",
    staffName: "Kasir #01",
    guestName: "Grup Kantor",
    isMyTable: false,
    totalRp: 615000,
    subtotalRp: 532468,
    itemCount: 7,
    discountPercent: 0,
    discountRp: 0,
    serviceAndTaxRp: 82532,
    status: "open-bill",
    items: [
      { label: "2× Chicken Kadai", amountRp: 290000 },
      { label: "3× Garlic Naan", amountRp: 105000 },
      { label: "2× Basmati Rice + Minuman", amountRp: 137468 },
    ],
  },
];

function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export default function PosTransaksiPage() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<OperationalTab>("history");
  const [activeFilter, setActiveFilter] = useState<HistoryFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>("JM-8492");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  // Keyboard shortcut: ⌘B / Ctrl+B to toggle POS sidebar
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setIsSidebarOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const sourceList = activeTab === "history" ? HISTORY_ORDERS : OPEN_BILL_ORDERS;

  const filteredList = useMemo(() => {
    let result = sourceList;
    if (activeFilter === "my-tables") {
      result = result.filter((o) => o.isMyTable);
    } else if (activeFilter === "lunas") {
      result = result.filter((o) => o.status === "lunas");
    } else if (activeFilter === "void") {
      result = result.filter((o) => o.status === "void");
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (o) =>
          o.orderCode.toLowerCase().includes(q) ||
          o.tableChannel.toLowerCase().includes(q) ||
          o.guestName.toLowerCase().includes(q) ||
          o.staffName.toLowerCase().includes(q),
      );
    }
    return result;
  }, [sourceList, activeFilter, searchQuery]);

  const selectedOrder =
    filteredList.find((o) => o.id === selectedId) || filteredList[0] || sourceList[0];

  const handleSwitchTab = (tab: OperationalTab) => {
    setActiveTab(tab);
    setActiveFilter("all");
    const first = tab === "history" ? HISTORY_ORDERS[0] : OPEN_BILL_ORDERS[0];
    if (first) setSelectedId(first.id);
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white font-sans antialiased select-none">
      {/* Collapsible POS Navigation Sidebar */}
      <PosSidebarNavigation
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeItem="orders"
      />

      {/* Main Window Shell */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white">
        {/* 1. Window Title Bar (52px) */}
        <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-[#E4E4E7]/80 bg-white px-5">
          {/* Leading */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              title="Toggle Sidebar Navigasi (⌘B)"
              className="flex h-[26.4px] w-[28px] cursor-pointer items-center justify-center rounded-[8px] bg-[#18181B] transition hover:opacity-90 active:scale-95"
            >
              <Image
                src="/images/auth/JamejaLogo.png"
                alt="JaMeja"
                width={20}
                height={20}
                className="size-5 object-contain"
              />
            </button>
            <span className="h-[14px] w-[1px] bg-[#E4E4E7]" />
            <span className="text-[13px] font-normal text-[#71717A]">POS / Riwayat Transaksi</span>
          </div>

          {/* Right Avatar */}
          <div className="flex size-[26px] items-center justify-center overflow-hidden rounded-full bg-[#18181B] text-[10px] font-semibold text-white ring-1 ring-black/10">
            <Image
              src="/images/server-avatar.png"
              alt="Kasir"
              width={26}
              height={26}
              className="size-full object-cover"
            />
          </div>
        </header>

        {/* 2. Main Content Split Area (padding 24px, gap 24px, bg #F8F8FA) */}
        <main className="flex min-h-0 flex-1 flex-col gap-6 overflow-hidden bg-[#F8F8FA] p-6 lg:flex-row">
          {/* LEFT COLUMN: Orders & History Feed (flex-1) */}
          <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
            {/* Header Row (40px) */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
              {/* Header Left */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => router.push("/pos")}
                  aria-label="Kembali ke POS"
                  className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-white text-[#09090B] transition hover:bg-zinc-50 active:scale-95"
                  style={{
                    border: "1px solid transparent",
                    backgroundImage:
                      "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                    backgroundOrigin: "border-box",
                    backgroundClip: "padding-box, border-box",
                  }}
                >
                  <ChevronLeft className="size-4.5 text-[#09090B]" />
                </button>

                <h1 className="text-[20px] font-semibold tracking-tight text-[#09090B]">
                  Daftar Order &amp; Riwayat
                </h1>

                {/* Operational Mode Tabs */}
                <div className="flex h-[37px] items-center gap-1 rounded-[10px] bg-[#F4F4F5] p-1">
                  <button
                    type="button"
                    onClick={() => handleSwitchTab("open-bills")}
                    className={`flex h-[29px] cursor-pointer items-center rounded-[8px] px-3 text-[12px] transition ${
                      activeTab === "open-bills"
                        ? "bg-[#EFF6FF] font-semibold text-[#2563EB]"
                        : "font-medium text-[#64748B] hover:text-[#09090B]"
                    }`}
                    style={
                      activeTab === "open-bills"
                        ? {
                            border: "1px solid transparent",
                            backgroundImage:
                              "linear-gradient(#EFF6FF, #EFF6FF), linear-gradient(to bottom, #2563EB 0%, rgba(37, 99, 235, 0.1) 100%)",
                            backgroundOrigin: "border-box",
                            backgroundClip: "padding-box, border-box",
                          }
                        : undefined
                    }
                  >
                    Open Bills (5)
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSwitchTab("history")}
                    className={`flex h-[29px] cursor-pointer items-center rounded-[8px] px-3 text-[12px] transition ${
                      activeTab === "history"
                        ? "bg-[#EFF6FF] font-semibold text-[#2563EB]"
                        : "font-medium text-[#64748B] hover:text-[#09090B]"
                    }`}
                    style={
                      activeTab === "history"
                        ? {
                            border: "1px solid transparent",
                            backgroundImage:
                              "linear-gradient(#EFF6FF, #EFF6FF), linear-gradient(to bottom, #2563EB 0%, rgba(37, 99, 235, 0.1) 100%)",
                            backgroundOrigin: "border-box",
                            backgroundClip: "padding-box, border-box",
                          }
                        : undefined
                    }
                  >
                    Riwayat Selesai (42)
                  </button>
                </div>
              </div>

              {/* Search Input (280x40) */}
              <div
                className="flex h-10 w-full items-center gap-2 rounded-[10px] bg-white px-3 sm:w-[280px]"
                style={{
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }}
              >
                <Search className="size-4 shrink-0 text-[#71717A]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari #Order atau meja..."
                  className="w-full bg-transparent text-[13px] text-[#09090B] outline-none placeholder:text-[#71717A]"
                />
              </div>
            </div>

            {/* Filter Bar (49px) */}
            <div
              className="flex min-h-[49px] shrink-0 flex-wrap items-center justify-between gap-2 rounded-[12px] bg-white px-4 py-2.5"
              style={{
                border: "1px solid transparent",
                backgroundImage:
                  "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                backgroundOrigin: "border-box",
                backgroundClip: "padding-box, border-box",
              }}
            >
              {/* Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    {
                      id: "all",
                      label: activeTab === "history" ? "Semua · 42" : "Semua · 5",
                    },
                    { id: "my-tables", label: "Meja Saya (Waiter)" },
                    ...(activeTab === "history"
                      ? [
                          { id: "lunas" as const, label: "Lunas · 40" },
                          { id: "void" as const, label: "Void · 2" },
                        ]
                      : []),
                  ] as Array<{ id: HistoryFilter; label: string }>
                ).map((pill) => {
                  const isActive = activeFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setActiveFilter(pill.id)}
                      className={`inline-flex h-[27px] cursor-pointer items-center rounded-full px-3 text-[12px] transition ${
                        isActive
                          ? "bg-[#EFF6FF] font-semibold text-[#2563EB]"
                          : "bg-[#F4F4F5] font-medium text-[#71717A] hover:bg-zinc-200/70 hover:text-[#18181B]"
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              {/* Shift Total */}
              <span className="shrink-0 text-[13px] font-medium text-[#18181B] tabular-nums">
                Total Shift: Rp 14.820.000
              </span>
            </div>

            {/* Transaction Feed Card (flex-1 scrollable) */}
            <div
              className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto rounded-[16px] bg-white p-3"
              style={{
                border: "1px solid transparent",
                backgroundImage:
                  "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                backgroundOrigin: "border-box",
                backgroundClip: "padding-box, border-box",
              }}
            >
              {filteredList.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
                  <p className="text-[14px] font-semibold text-[#09090B]">
                    Tidak ada order yang cocok
                  </p>
                  <p className="mt-1 text-[12px] text-[#71717A]">
                    Coba ubah kata kunci pencarian atau pilih filter lainnya.
                  </p>
                </div>
              ) : (
                filteredList.map((tx) => {
                  const isSelected = selectedOrder?.id === tx.id;
                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => setSelectedId(tx.id)}
                      className={`flex h-[68px] w-full shrink-0 cursor-pointer items-center justify-between gap-3 rounded-[12px] px-4 py-3 text-left transition ${
                        isSelected ? "bg-[#EFF6FF]" : "bg-white hover:bg-[#F8F8FA]"
                      }`}
                      style={
                        isSelected
                          ? {
                              border: "1px solid transparent",
                              backgroundImage:
                                "linear-gradient(#EFF6FF, #EFF6FF), linear-gradient(to bottom, #2563EB 0%, rgba(37, 99, 235, 0.1) 100%)",
                              backgroundOrigin: "border-box",
                              backgroundClip: "padding-box, border-box",
                            }
                          : { border: "1px solid transparent" }
                      }
                    >
                      {/* Tx Left */}
                      <div className="flex min-w-0 flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[14px] font-semibold tabular-nums ${
                              isSelected ? "text-[#2563EB]" : "text-[#09090B]"
                            }`}
                          >
                            {tx.orderCode}
                          </span>
                          <span className="truncate text-[13px] font-medium text-[#18181B]">
                            {tx.tableChannel}
                          </span>
                        </div>
                        <span className="truncate text-[12px] font-normal text-[#71717A]">
                          {tx.timeWib} · {tx.paymentLabel} · {tx.staffName}
                        </span>
                      </div>

                      {/* Tx Right */}
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="text-[14px] font-semibold text-[#09090B] tabular-nums">
                          {formatRp(tx.totalRp)}
                        </span>

                        {tx.status === "lunas" ? (
                          <span className="inline-flex h-[23px] min-w-[55px] items-center justify-center rounded-full bg-[#ECFDF5] px-2.5 text-[12px] font-semibold text-[#065F46]">
                            Lunas
                          </span>
                        ) : tx.status === "void" ? (
                          <span className="inline-flex h-[23px] min-w-[46px] items-center justify-center rounded-full bg-[#FFE4E6] px-2.5 text-[12px] font-semibold text-[#9F1239]">
                            Void
                          </span>
                        ) : (
                          <span className="inline-flex h-[23px] items-center justify-center rounded-full bg-[#EFF6FF] px-2.5 text-[12px] font-semibold text-[#2563EB]">
                            Open Bill
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* RIGHT COLUMN: Live E-Receipt Inspector (380px) */}
          {selectedOrder && (
            <aside className="flex w-full shrink-0 flex-col gap-4 overflow-y-auto lg:w-[380px]">
              {/* E-Receipt Card (380x371) */}
              <div
                className="flex shrink-0 flex-col gap-3 rounded-[16px] bg-white p-6"
                style={{
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }}
              >
                {/* Receipt Eyebrow */}
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold tracking-wide text-[#71717A] uppercase">
                    E-RECEIPT RESMI
                  </span>
                  {selectedOrder.status === "lunas" ? (
                    <span className="inline-flex h-[23px] items-center rounded-full bg-[#ECFDF5] px-2.5 text-[12px] font-semibold text-[#065F46]">
                      Lunas
                    </span>
                  ) : selectedOrder.status === "void" ? (
                    <span className="inline-flex h-[23px] items-center rounded-full bg-[#FFE4E6] px-2.5 text-[12px] font-semibold text-[#9F1239]">
                      Void
                    </span>
                  ) : (
                    <span className="inline-flex h-[23px] items-center rounded-full bg-[#EFF6FF] px-2.5 text-[12px] font-semibold text-[#2563EB]">
                      Open Bill
                    </span>
                  )}
                </div>

                {/* Order Number & Meta */}
                <div className="flex flex-col gap-1">
                  <h2 className="text-[18px] font-semibold tracking-tight text-[#09090B]">
                    Order {selectedOrder.orderCode}
                  </h2>
                  <p className="text-[12px] font-normal text-[#71717A]">
                    {selectedOrder.tableShort} · {selectedOrder.guestName} · {selectedOrder.timeWib}
                  </p>
                </div>

                <div className="h-[1px] w-full bg-[#E4E4E7]" />

                {/* Item Lines */}
                <div className="flex flex-col gap-2.5 text-[12px]">
                  {selectedOrder.items.map((item) => (
                    <div key={item.label} className="flex items-center justify-between gap-2">
                      <span className="truncate text-[#64748B]">{item.label}</span>
                      <span className="shrink-0 font-medium text-[#09090B] tabular-nums">
                        {formatRp(item.amountRp)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="h-[1px] w-full bg-[#E4E4E7]" />

                {/* Financial Summary */}
                <div className="flex flex-col gap-2.5 text-[12px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#64748B]">
                      Subtotal ({selectedOrder.itemCount} item)
                    </span>
                    <span className="font-medium text-[#09090B] tabular-nums">
                      {formatRp(selectedOrder.subtotalRp)}
                    </span>
                  </div>

                  {selectedOrder.discountRp > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-[#64748B]">
                        Diskon Member ({selectedOrder.discountPercent}%)
                      </span>
                      <span className="font-medium text-[#2563EB] tabular-nums">
                        -{formatRp(selectedOrder.discountRp)}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-[#64748B]">Service 5% + PB1 10%</span>
                    <span className="font-medium text-[#09090B] tabular-nums">
                      {formatRp(selectedOrder.serviceAndTaxRp)}
                    </span>
                  </div>
                </div>

                <div className="h-[1px] w-full bg-[#E4E4E7]" />

                {/* Total Lunas Row */}
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#09090B]">
                    {selectedOrder.status === "open-bill"
                      ? "Total Tagihan"
                      : selectedOrder.status === "void"
                        ? "Total Void"
                        : `Total Lunas (${selectedOrder.paymentShort})`}
                  </span>
                  <span className="text-[20px] font-semibold text-[#09090B] tabular-nums">
                    {formatRp(selectedOrder.totalRp)}
                  </span>
                </div>
              </div>

              {/* Primary CTA: Cetak Ulang Struk (380x48) */}
              <button
                type="button"
                onClick={() => {
                  if (selectedOrder.status === "open-bill") {
                    setIsPaymentModalOpen(true);
                  } else {
                    toast.success(
                      `Struk ${selectedOrder.orderCode} berhasil dikirim ulang ke Printer Kasir 80mm.`,
                    );
                  }
                }}
                className="flex h-12 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[12px] text-[15px] font-semibold text-white shadow-sm transition hover:opacity-95 active:scale-[0.99]"
                style={{
                  background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                }}
              >
                <Printer className="size-4 text-white" />
                <span>
                  {selectedOrder.status === "open-bill"
                    ? "Bayar Tagihan Sekarang"
                    : "Cetak Ulang Struk"}
                </span>
              </button>

              {/* Secondary Actions (2 buttons, 44px height) */}
              <div className="grid shrink-0 grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(true)}
                  className="flex h-[44px] cursor-pointer items-center justify-center rounded-[10px] bg-white text-[13px] font-semibold text-[#09090B] transition hover:bg-zinc-50 active:scale-[0.98]"
                  style={{
                    border: "1px solid transparent",
                    backgroundImage:
                      "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                    backgroundOrigin: "border-box",
                    backgroundClip: "padding-box, border-box",
                  }}
                >
                  Detail Drawer
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toast.warning(
                      `Pengajuan Void untuk ${selectedOrder.orderCode} memerlukan otorisasi PIN Manager.`,
                    );
                  }}
                  className="flex h-[44px] cursor-pointer items-center justify-center rounded-[10px] bg-white text-[13px] font-semibold text-[#9F1239] transition hover:bg-rose-50/70 active:scale-[0.98]"
                  style={{
                    border: "1px solid transparent",
                    backgroundImage:
                      "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                    backgroundOrigin: "border-box",
                    backgroundClip: "padding-box, border-box",
                  }}
                >
                  Ajukan Void
                </button>
              </div>
            </aside>
          )}
        </main>
      </div>

      {/* Drawer · Quick-View Order */}
      {selectedOrder && isDrawerOpen && (
        <PosQuickViewOrderDrawer
          isOpen
          onClose={() => setIsDrawerOpen(false)}
          orderCode={selectedOrder.orderCode}
          tableLabel={selectedOrder.tableChannel}
          tableShort={selectedOrder.tableShort}
          cashierTimeLabel={`${selectedOrder.staffName} · ${selectedOrder.timeWib.replace(" WIB", "")}`}
          totalRp={selectedOrder.totalRp}
          onEditInOrderBuilder={() => {
            router.push("/pos/order/baru");
          }}
          onPayNow={() => {
            setIsDrawerOpen(false);
            setIsPaymentModalOpen(true);
          }}
          onPrintBill={() =>
            toast.success(`Bill ${selectedOrder.orderCode} dikirim ke printer kasir.`)
          }
          onVoidOrder={() =>
            toast.warning(`Otorisasi PIN Manager diperlukan untuk Void ${selectedOrder.orderCode}.`)
          }
        />
      )}

      {/* Modal · Pembayaran */}
      {selectedOrder && isPaymentModalOpen && (
        <PosPaymentModal
          isOpen
          onClose={() => setIsPaymentModalOpen(false)}
          orderCode={selectedOrder.orderCode}
          tableLabel={selectedOrder.tableChannel}
          guestInfo={`${selectedOrder.guestName} · 4 Tamu`}
          itemCount={selectedOrder.itemCount}
          subtotalRp={selectedOrder.subtotalRp}
          discountPercent={selectedOrder.discountPercent}
          onConfirmPaid={({ method, totalPaidRp }) => {
            toast.success(
              `Pembayaran ${selectedOrder.orderCode} (${method.toUpperCase()}) ${formatRp(totalPaidRp)} lunas!`,
            );
          }}
        />
      )}
    </div>
  );
}
