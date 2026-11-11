"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Receipt, AlertCircle, Filter, Download } from "lucide-react";
import { toast } from "sonner";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";

interface TransactionRow {
  id: string; // e.g. "JM-8492"
  orderId: string; // "#JM-8492"
  table: string; // "Meja 04 (Dine In)"
  time: string; // "12:45 PM"
  guestWaiter: string; // "Bpk. Hendra (Ana R.)"
  itemsSummary: string; // "5 item · Gulab Jamun, Garlic Naan x2..."
  paymentMethod: string; // "QRIS (BCA)"
  total: number; // 48.65
  status: "lunas" | "dibatalkan";
}

const MOCK_TRANSACTIONS: TransactionRow[] = [
  {
    id: "JM-8492",
    orderId: "#JM-8492",
    table: "Meja 04 (Dine In)",
    time: "12:45 PM",
    guestWaiter: "Bpk. Hendra (Ana R.)",
    itemsSummary: "5 item · Gulab Jamun, Garlic Naan x2...",
    paymentMethod: "QRIS (BCA)",
    total: 48.65,
    status: "lunas",
  },
  {
    id: "JM-8491",
    orderId: "#JM-8491",
    table: "Meja 12 (Dine In)",
    time: "12:30 PM",
    guestWaiter: "Ibu Rina (Budi S.)",
    itemsSummary: "3 item · Chicken Kadai, Basmati Rice...",
    paymentMethod: "Tunai (Cash)",
    total: 32.4,
    status: "lunas",
  },
  {
    id: "JM-8490",
    orderId: "#JM-8490",
    table: "Takeaway #14",
    time: "12:15 PM",
    guestWaiter: "Sdr. Kevin (Kasir 01)",
    itemsSummary: "2 item · Mango Lassi x2 (Takeaway)",
    paymentMethod: "E-Wallet (GoPay)",
    total: 14.2,
    status: "lunas",
  },
  {
    id: "JM-8489",
    orderId: "#JM-8489",
    table: "Meja 02 (Dine In)",
    time: "11:58 AM",
    guestWaiter: "Bpk. Surya (Ana R.)",
    itemsSummary: "8 item · Family Feast, Butter Chicken...",
    paymentMethod: "Kartu Mandiri",
    total: 92.1,
    status: "lunas",
  },
  {
    id: "JM-8488",
    orderId: "#JM-8488",
    table: "Meja 07 (Dine In)",
    time: "11:40 AM",
    guestWaiter: "Tamu Meja 07 (Budi S.)",
    itemsSummary: "4 item · Vegetable Pakoras x2, Tea...",
    paymentMethod: "—",
    total: 28.5,
    status: "dibatalkan",
  },
  {
    id: "JM-8487",
    orderId: "#JM-8487",
    table: "Meja 09 (Dine In)",
    time: "11:25 AM",
    guestWaiter: "Tamu Meja 09 (Ana R.)",
    itemsSummary: "3 item · Chicken Biryani, Mango Lassi",
    paymentMethod: "QRIS (Shopee)",
    total: 36.8,
    status: "lunas",
  },
  {
    id: "JM-8486",
    orderId: "#JM-8486",
    table: "Meja 03 (Dine In)",
    time: "11:10 AM",
    guestWaiter: "Ibu Dewi (Budi S.)",
    itemsSummary: "5 item · Mutton Biryani, Garlic Naan x2...",
    paymentMethod: "Kartu BCA",
    total: 64.5,
    status: "lunas",
  },
  {
    id: "JM-8485",
    orderId: "#JM-8485",
    table: "Meja 11 (Dine In)",
    time: "10:55 AM",
    guestWaiter: "Tamu Meja 11 (Ana R.)",
    itemsSummary: "2 item · Paneer Tikka, Mango Lassi",
    paymentMethod: "QRIS BCA",
    total: 22.0,
    status: "lunas",
  },
  {
    id: "JM-8484",
    orderId: "#JM-8484",
    table: "Takeaway #04",
    time: "10:42 AM",
    guestWaiter: "Rian H. (Kasir)",
    itemsSummary: "3 item · Chicken Tandoori, Roti Canai",
    paymentMethod: "GoPay",
    total: 31.5,
    status: "lunas",
  },
  {
    id: "JM-8483",
    orderId: "#JM-8483",
    table: "Meja 05 (Dine In)",
    time: "10:30 AM",
    guestWaiter: "Keluarga Gunawan (Budi S.)",
    itemsSummary: "6 item · Family Tandoor Set, Teh Tarik x4",
    paymentMethod: "Tunai",
    total: 88.0,
    status: "lunas",
  },
  {
    id: "JM-8482",
    orderId: "#JM-8482",
    table: "Meja 01 (Dine In)",
    time: "10:15 AM",
    guestWaiter: "Bpk. Aditya (Ana R.)",
    itemsSummary: "2 item · Gulab Jamun x2, Masala Tea",
    paymentMethod: "ShopeePay",
    total: 16.5,
    status: "lunas",
  },
  {
    id: "JM-8481",
    orderId: "#JM-8481",
    table: "Meja 08 (Dine In)",
    time: "09:50 AM",
    guestWaiter: "Tamu Meja 08 (Budi S.)",
    itemsSummary: "4 item · Butter Chicken, Naan x2, Lassi",
    paymentMethod: "Kartu Mandiri",
    total: 44.8,
    status: "lunas",
  },
];

const PERIOD_CHIPS = [
  { id: "today", label: "Hari Ini (48)" },
  { id: "yesterday", label: "Kemarin (92)" },
  { id: "7days", label: "7 Hari" },
  { id: "thisMonth", label: "Bulan Ini" },
];

export default function PosTransaksiPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeChip, setActiveChip] = useState("today");
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<"all" | "lunas" | "dibatalkan">("all");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Keyboard shortcut: ⌘B / Ctrl+B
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

  // Filtered rows
  const filteredTransactions = useMemo(() => {
    let result = MOCK_TRANSACTIONS;

    if (statusFilter !== "all") {
      result = result.filter((t) => t.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.orderId.toLowerCase().includes(q) ||
          t.table.toLowerCase().includes(q) ||
          t.guestWaiter.toLowerCase().includes(q) ||
          t.itemsSummary.toLowerCase().includes(q) ||
          t.paymentMethod.toLowerCase().includes(q),
      );
    }

    return result;
  }, [searchQuery, statusFilter]);

  function handleExportData() {
    toast.success("Mengekspor Data Transaksi...", {
      description: "File riwayat transaksi berhasil disiapkan untuk diunduh (CSV).",
    });
  }

  function handleFilterStatusToggle() {
    if (statusFilter === "all") {
      setStatusFilter("lunas");
      toast.info("Filter aktif: Hanya menampilkan transaksi Lunas");
    } else if (statusFilter === "lunas") {
      setStatusFilter("dibatalkan");
      toast.info("Filter aktif: Hanya menampilkan transaksi Dibatalkan");
    } else {
      setStatusFilter("all");
      toast.info("Filter direset: Menampilkan semua status");
    }
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#FAFAFA] font-sans antialiased select-none dark:bg-zinc-950">
      {/* 1. Left Collapsible POS Sidebar Navigation */}
      <PosSidebarNavigation
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeItem="orders"
      />

      {/* 2. Main Work Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Window Title Bar (52px) */}
        <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-5 dark:border-zinc-800 dark:bg-zinc-900">
          {/* Leading: Sidebar toggle button + Divider + Breadcrumb */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              title={isSidebarOpen ? "Tutup Sidebar Navigasi (⌘B)" : "Buka Sidebar Navigasi (⌘B)"}
              className="flex h-[26.35px] w-[28px] cursor-pointer items-center justify-center rounded-lg bg-[#18181B] text-white shadow-xs transition hover:opacity-90 active:scale-95 dark:bg-zinc-800"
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
            </button>

            <div className="h-3.5 w-px bg-[#E4E4E7] dark:bg-zinc-800" />

            <span className="text-[13px] font-normal text-[#71717A] dark:text-zinc-400">
              POS / Riwayat Transaksi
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

        {/* Main Content: Transaction History View (Fullscreen Scrollable) */}
        <main className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 xl:p-5">
          {/* 1. Toolbar Row (h: 40px) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Toolbar Left: Search + Filter Chips */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Search Input Field (300px) */}
              <div className="relative flex w-[300px] items-center">
                <Search className="pointer-events-none absolute left-3 size-4 text-[#71717A] dark:text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari order ID (#JM-...), meja..."
                  className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white pr-3 pl-9 text-xs text-[#18181B] shadow-2xs outline-hidden placeholder:text-[#A1A1AA] focus:border-[#71717A] focus:ring-1 focus:ring-[#71717A] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
              </div>

              {/* Filter Chips */}
              <div className="flex items-center gap-1.5">
                {PERIOD_CHIPS.map((chip) => {
                  const isActive = activeChip === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setActiveChip(chip.id)}
                      className={`h-[34px] cursor-pointer rounded-lg px-3.5 text-xs font-medium transition ${
                        isActive
                          ? "bg-[#18181B] text-white shadow-2xs dark:bg-zinc-100 dark:text-zinc-900"
                          : "bg-white text-[#52525B] hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Toolbar Right: Filter Status & Export Data */}
            <div className="flex items-center gap-2">
              {/* Filter Status Button */}
              <button
                type="button"
                onClick={handleFilterStatusToggle}
                className="flex h-[39px] cursor-pointer items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 text-[13px] font-semibold text-[#18181B] shadow-2xs transition hover:bg-zinc-50 active:scale-95 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Filter className="size-3.5 text-[#71717A] dark:text-zinc-400" />
                <span>
                  {statusFilter === "all"
                    ? "Filter Status"
                    : statusFilter === "lunas"
                      ? "Status: Lunas"
                      : "Status: Batal"}
                </span>
              </button>

              {/* Export Data Button */}
              <button
                type="button"
                onClick={handleExportData}
                className="flex h-[39px] cursor-pointer items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 text-[13px] font-semibold text-[#18181B] shadow-2xs transition hover:bg-zinc-50 active:scale-95 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Download className="size-3.5 text-[#71717A] dark:text-zinc-400" />
                <span>Export Data</span>
              </button>
            </div>
          </div>

          {/* 2. Stats Summary Row (4 Metric Cards) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {/* Card 1: Total Omset Hari Ini */}
            <div className="flex flex-col justify-between rounded-xl border border-[#E4E4E7] bg-white p-[14px_16px] shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
              <span className="text-[12px] font-medium text-[#71717A] dark:text-zinc-400">
                Total Omset Hari Ini
              </span>
              <div className="my-1 text-[22px] font-semibold text-[#18181B] dark:text-zinc-100">
                $1,842.50
              </div>
              <span className="text-[11px] font-medium text-[#10B981]">+12.4% vs kemarin</span>
            </div>

            {/* Card 2: Total Transaksi */}
            <div className="flex flex-col justify-between rounded-xl border border-[#E4E4E7] bg-white p-[14px_16px] shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
              <span className="text-[12px] font-medium text-[#71717A] dark:text-zinc-400">
                Total Transaksi
              </span>
              <div className="my-1 text-[22px] font-semibold text-[#18181B] dark:text-zinc-100">
                48 Pesanan
              </div>
              <span className="text-[11px] font-medium text-[#71717A] dark:text-zinc-400">
                Rata-rata $38.38 / meja
              </span>
            </div>

            {/* Card 3: Pembayaran Digital */}
            <div className="flex flex-col justify-between rounded-xl border border-[#E4E4E7] bg-white p-[14px_16px] shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
              <span className="text-[12px] font-medium text-[#71717A] dark:text-zinc-400">
                Pembayaran Digital
              </span>
              <div className="my-1 text-[22px] font-semibold text-[#18181B] dark:text-zinc-100">
                78.4%
              </div>
              <span className="text-[11px] font-medium text-[#6366F1]">38 QRIS &amp; E-Wallet</span>
            </div>

            {/* Card 4: Meja Sedang Aktif */}
            <div className="flex flex-col justify-between rounded-xl border border-[#E4E4E7] bg-white p-[14px_16px] shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
              <span className="text-[12px] font-medium text-[#71717A] dark:text-zinc-400">
                Meja Sedang Aktif
              </span>
              <div className="my-1 text-[22px] font-semibold text-[#18181B] dark:text-zinc-100">
                3 Meja
              </div>
              <span className="text-[11px] font-medium text-[#F59E0B]">Meja 04, 07, 12 aktif</span>
            </div>
          </div>

          {/* 3. Transaction Table Card */}
          <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
            {/* Scrollable Table Viewport */}
            <div className="flex-1 overflow-x-auto overflow-y-auto">
              <table className="w-full min-w-[1100px] border-collapse text-left text-xs">
                {/* Table Header */}
                <thead>
                  <tr className="h-10 border-b border-[#E4E4E7] bg-[#FAFAFA] text-[11px] font-semibold tracking-wider text-[#71717A] uppercase dark:border-zinc-800 dark:bg-zinc-800/60 dark:text-zinc-400">
                    <th className="px-5 py-2 font-semibold">ORDER ID</th>
                    <th className="px-3 py-2 font-semibold">MEJA / TIPE</th>
                    <th className="px-3 py-2 font-semibold">WAKTU</th>
                    <th className="px-3 py-2 font-semibold">TAMU / WAITER</th>
                    <th className="px-3 py-2 font-semibold">RINGKASAN ITEM</th>
                    <th className="px-3 py-2 font-semibold">METODE BAYAR</th>
                    <th className="px-3 py-2 font-semibold">TOTAL</th>
                    <th className="px-3 py-2 font-semibold">STATUS</th>
                    <th className="py-2 pr-5 pl-3 text-right font-semibold">AKSI</th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody className="divide-y divide-[#F4F4F5] dark:divide-zinc-800/80">
                  {filteredTransactions.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => router.push(`/pos/order/${item.id}`)}
                      className="h-[52px] cursor-pointer transition hover:bg-[#FAFAFA] dark:hover:bg-zinc-800/40"
                    >
                      {/* ORDER ID */}
                      <td className="px-5 py-3 text-[13px] font-semibold text-[#18181B] dark:text-zinc-100">
                        {item.orderId}
                      </td>

                      {/* MEJA / TIPE */}
                      <td className="px-3 py-3 text-[13px] font-normal text-[#18181B] dark:text-zinc-200">
                        {item.table}
                      </td>

                      {/* WAKTU */}
                      <td className="px-3 py-3 text-[12px] font-normal text-[#71717A] dark:text-zinc-400">
                        {item.time}
                      </td>

                      {/* TAMU / WAITER */}
                      <td className="px-3 py-3 text-[12px] font-normal text-[#18181B] dark:text-zinc-200">
                        {item.guestWaiter}
                      </td>

                      {/* RINGKASAN ITEM */}
                      <td className="max-w-[340px] truncate px-3 py-3 text-[12px] font-normal text-[#71717A] dark:text-zinc-400">
                        {item.itemsSummary}
                      </td>

                      {/* METODE BAYAR */}
                      <td className="px-3 py-3 text-[12px] font-normal text-[#18181B] dark:text-zinc-300">
                        {item.paymentMethod}
                      </td>

                      {/* TOTAL */}
                      <td className="px-3 py-3 text-[13px] font-semibold text-[#18181B] dark:text-zinc-100">
                        ${item.total.toFixed(2)}
                      </td>

                      {/* STATUS BADGE */}
                      <td className="px-3 py-3">
                        {item.status === "lunas" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F5] px-2.5 py-1 text-[11px] font-semibold text-[#52525B] dark:bg-zinc-800 dark:text-zinc-300">
                            <Receipt className="size-3 text-[#52525B] dark:text-zinc-400" />
                            <span>Lunas</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE4E6] px-2.5 py-1 text-[11px] font-semibold text-[#E11D48] dark:bg-rose-950/40 dark:text-rose-400">
                            <AlertCircle className="size-3 text-[#E11D48] dark:text-rose-400" />
                            <span>Dibatalkan</span>
                          </span>
                        )}
                      </td>

                      {/* AKSI BUTTON */}
                      <td className="py-3 pr-5 pl-3 text-right">
                        <Link
                          href={`/pos/order/${item.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex h-[32px] items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-[12px] font-semibold text-[#18181B] shadow-2xs transition hover:bg-zinc-50 active:scale-95 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                        >
                          Detail
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Table Footer Pagination */}
            <div className="flex h-[48px] shrink-0 items-center justify-between border-t border-[#E4E4E7] bg-white px-5 dark:border-zinc-800 dark:bg-zinc-900">
              {/* Counter Text */}
              <span className="text-[12px] font-normal text-[#71717A] dark:text-zinc-400">
                Menampilkan 1-12 dari 48 transaksi hari ini
              </span>

              {/* Pagination Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (currentPage > 1) setCurrentPage((p) => p - 1);
                  }}
                  disabled={currentPage === 1}
                  className="flex h-[32px] items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-3 text-[12px] font-semibold text-[#18181B] shadow-2xs transition hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                  ← Prev
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentPage(1)}
                  className={`flex size-[32px] items-center justify-center rounded-lg text-[12px] font-semibold transition ${
                    currentPage === 1
                      ? "bg-[#18181B] text-white shadow-2xs dark:bg-zinc-100 dark:text-zinc-900"
                      : "border border-[#E4E4E7] bg-white text-[#18181B] hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                  }`}
                >
                  1
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentPage(2)}
                  className={`flex size-[32px] items-center justify-center rounded-lg text-[12px] font-semibold transition ${
                    currentPage === 2
                      ? "bg-[#18181B] text-white shadow-2xs dark:bg-zinc-100 dark:text-zinc-900"
                      : "border border-[#E4E4E7] bg-white text-[#18181B] hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                  }`}
                >
                  2
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (currentPage < 2) setCurrentPage((p) => p + 1);
                  }}
                  disabled={currentPage === 2}
                  className="flex h-[32px] items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-3 text-[12px] font-semibold text-[#18181B] shadow-2xs transition hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
