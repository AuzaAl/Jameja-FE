"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Printer, CheckCircle2, AlertTriangle, X } from "lucide-react";
import { toast } from "sonner";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";

const TARGET_CASH_RP = 6240000;

interface RevenueRow {
  title: string;
  subtitle: string;
  amount: string;
  isDanger?: boolean;
}

const PAYMENT_METHOD_ROWS: RevenueRow[] = [
  { title: "Tunai (Cash Drawer)", subtitle: "18 transaksi", amount: "Rp 5.740.000" },
  { title: "QRIS / E-Wallet", subtitle: "16 transaksi", amount: "Rp 5.980.000" },
  { title: "Kartu EDC (Debit / Kredit)", subtitle: "8 transaksi", amount: "Rp 3.100.000" },
  { title: "Lainnya / Voucher", subtitle: "0 transaksi", amount: "Rp 0" },
];

const TAX_AND_VOID_ROWS: RevenueRow[] = [
  { title: "Total PB1 Restoran (10%)", subtitle: "Pajak daerah terkumpul", amount: "Rp 1.347.273" },
  {
    title: "Total Service Charge (5%)",
    subtitle: "Biaya layanan operasional",
    amount: "Rp 673.636",
  },
  {
    title: "Void & Refund (Otorisasi PIN)",
    subtitle: "2 transaksi dibatalkan",
    amount: "-Rp 320.000",
    isDanger: true,
  },
];

function formatRp(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = `Rp ${abs.toLocaleString("id-ID")}`;
  return amount < 0 ? `-${formatted}` : formatted;
}

export default function PosTutupShiftPage() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [actualCash, setActualCash] = useState<number>(TARGET_CASH_RP);
  const [isEditingCash, setIsEditingCash] = useState(false);
  const [cashInputStr, setCashInputStr] = useState(String(TARGET_CASH_RP));
  const [isPinVerified, setIsPinVerified] = useState(true);
  const [isClosing, setIsClosing] = useState(false);

  const cashDiff = actualCash - TARGET_CASH_RP;
  const isBalanced = cashDiff === 0;
  const isOver = cashDiff > 0;

  function handleSaveCash() {
    const parsed = Number(cashInputStr.replace(/[^\d]/g, ""));
    if (!Number.isNaN(parsed)) {
      setActualCash(parsed);
    }
    setIsEditingCash(false);
  }

  function handlePrintXReport() {
    toast.success("X-Report shift pagi dikirim ke printer kasir #01.");
  }

  function handleCloseShiftZReport() {
    if (!isPinVerified) {
      toast.error("Verifikasi PIN Supervisor terlebih dahulu.");
      return;
    }
    setIsClosing(true);
    toast.success("Shift Pagi ditutup & Z-Report berhasil dicetak!");
    setTimeout(() => {
      setIsClosing(false);
      router.push("/pos");
    }, 800);
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white font-sans antialiased select-none dark:bg-zinc-950">
      {/* Left Sidebar (Updated 5-Item POS Sidebar with Tutup Shift active) */}
      <PosSidebarNavigation
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeItem="shift"
        subtitle="Tutup Shift"
      />

      {/* Content Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#F8F8FA] dark:bg-zinc-950">
        {/* Window Title Bar (52px) */}
        <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-6 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-3">
            {!isSidebarOpen && (
              <>
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(true)}
                  title="Buka Sidebar Navigasi"
                  className="flex h-[26.5px] w-[28px] cursor-pointer items-center justify-center overflow-hidden rounded-[6px] bg-[#131415] transition hover:opacity-90"
                >
                  <Image
                    src="/images/auth/JamejaLogo.png"
                    alt="JaMeja"
                    width={26}
                    height={26}
                    className="size-[26px] object-contain"
                  />
                </button>
                <span className="h-[14px] w-px bg-[#E4E4E7]" />
              </>
            )}
            <span className="text-[13px] font-medium text-[#5F7261] dark:text-zinc-400">
              POS · Tutup Shift
            </span>
          </div>

          <div className="flex size-[26px] items-center justify-center rounded-full bg-[#18181B] text-[10.5px] font-semibold text-white">
            AR
          </div>
        </header>

        {/* Main Content (Figcraft node 30064778179, #F8F8FA, p-6, gap-5) */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-5">
            {/* 1. Shift Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-[20px] font-semibold tracking-tight text-[#09090B] dark:text-zinc-100">
                  Tutup Shift &amp; Rekonsiliasi Kas
                </h1>
                <span className="inline-flex h-[27px] items-center rounded-full bg-[#EFF6FF] px-3 text-[12px] font-semibold text-[#2563EB]">
                  Shift Pagi · Kasir #01 (Ana R.)
                </span>
              </div>

              <button
                type="button"
                onClick={handlePrintXReport}
                style={{
                  background:
                    "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
                }}
                className="flex h-[40px] cursor-pointer items-center gap-2 rounded-[12px] border border-transparent px-5 text-[14px] font-semibold text-[#18181B] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:bg-[#FAFAFA] active:scale-[0.99]"
              >
                <Printer className="size-4 text-[#71717A]" />
                <span>Cetak X-Report</span>
              </button>
            </div>

            {/* 2. Shift KPI Strip (3 Cards) */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {/* KPI 1: Modal Awal */}
              <div
                style={{
                  background:
                    "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
                }}
                className="flex flex-col gap-1.5 rounded-[16px] border border-transparent px-5 py-4"
              >
                <span className="text-[12px] font-medium text-[#64748B]">
                  Modal Awal (Opening Float)
                </span>
                <span className="text-[24px] leading-tight font-semibold tracking-tight text-[#09090B] tabular-nums">
                  Rp 500.000
                </span>
                <span className="text-[12px] font-normal text-[#71717A]">
                  Dibuka 08:00 WIB oleh Ana R.
                </span>
              </div>

              {/* KPI 2: Total Omzet */}
              <div
                style={{
                  background:
                    "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
                }}
                className="flex flex-col gap-1.5 rounded-[16px] border border-transparent px-5 py-4"
              >
                <span className="text-[12px] font-medium text-[#64748B]">
                  Total Omzet Shift (42 Order)
                </span>
                <span className="text-[24px] leading-tight font-semibold tracking-tight text-[#09090B] tabular-nums">
                  Rp 14.820.000
                </span>
                <span className="text-[12px] font-normal text-[#71717A]">
                  40 Lunas · 2 Void terotorisasi
                </span>
              </div>

              {/* KPI 3: Target Kas Fisik di Laci (Highlighted Blue) */}
              <div
                style={{
                  background:
                    "linear-gradient(#EFF6FF, #EFF6FF) padding-box, linear-gradient(to bottom, #2563EB 0%, rgba(37,99,235,0.10) 100%) border-box",
                }}
                className="flex flex-col gap-1.5 rounded-[16px] border border-transparent px-5 py-4"
              >
                <span className="text-[12px] font-medium text-[#2563EB]">
                  Target Kas Fisik di Laci
                </span>
                <span className="text-[24px] leading-tight font-semibold tracking-tight text-[#09090B] tabular-nums">
                  Rp 6.240.000
                </span>
                <span className="text-[12px] font-normal text-[#71717A]">
                  Modal Rp 500rb + Tunai Rp 5.740.000
                </span>
              </div>
            </div>

            {/* 3. Reconciliation Workspace (Left 700fr / Right 400px) */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
              {/* Left: Rincian Omzet & Pajak Shift */}
              <section
                style={{
                  background:
                    "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
                }}
                className="flex flex-col gap-2 rounded-[16px] border border-transparent p-6"
              >
                <h2 className="text-[16px] font-semibold text-[#09090B]">
                  Rincian Omzet &amp; Pajak Shift
                </h2>
                <p className="text-[12px] font-normal text-[#71717A]">
                  Rekap otomatis seluruh transaksi POS dari 08:00 – 14:00 WIB
                </p>

                <div className="my-1.5 h-px w-full bg-[#E4E4E7]" />

                <div className="flex flex-col gap-1">
                  {PAYMENT_METHOD_ROWS.map((row) => (
                    <div key={row.title} className="flex items-center justify-between py-2.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[14px] font-medium text-[#09090B]">{row.title}</span>
                        <span className="text-[12px] font-normal text-[#71717A]">
                          {row.subtitle}
                        </span>
                      </div>
                      <span className="text-[15px] font-semibold text-[#09090B] tabular-nums">
                        {row.amount}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="my-1.5 h-px w-full bg-[#E4E4E7]" />

                <div className="flex flex-col gap-1">
                  {TAX_AND_VOID_ROWS.map((row) => (
                    <div key={row.title} className="flex items-center justify-between py-2.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[14px] font-medium text-[#09090B]">{row.title}</span>
                        <span className="text-[12px] font-normal text-[#71717A]">
                          {row.subtitle}
                        </span>
                      </div>
                      <span
                        className={`text-[15px] font-semibold tabular-nums ${
                          row.isDanger ? "text-[#9F1239]" : "text-[#09090B]"
                        }`}
                      >
                        {row.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Right: Hitung Kas Fisik Laci & Z-Report Card */}
              <section
                style={{
                  background:
                    "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
                }}
                className="flex flex-col justify-between gap-6 rounded-[16px] border border-transparent p-6"
              >
                <div className="flex flex-col gap-3.5">
                  <div>
                    <h2 className="text-[16px] font-semibold text-[#09090B]">
                      Hitung Kas Fisik Laci
                    </h2>
                    <p className="mt-1 text-[12px] font-normal text-[#71717A]">
                      Masukkan total uang fisik di laci sebelum cetak Z-Report.
                    </p>
                  </div>

                  {/* Cash Input Display */}
                  <div
                    style={{
                      background:
                        "linear-gradient(#F8F8FA, #F8F8FA) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
                    }}
                    className="flex min-h-[59px] items-center justify-between rounded-[12px] border border-transparent px-[18px] py-[14px]"
                  >
                    {isEditingCash ? (
                      <div className="flex flex-1 items-center gap-2">
                        <span className="text-[15px] font-semibold text-[#71717A]">Rp</span>
                        <input
                          type="text"
                          value={cashInputStr}
                          onChange={(e) => setCashInputStr(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSaveCash();
                            if (e.key === "Escape") setIsEditingCash(false);
                          }}
                          autoFocus
                          className="w-full bg-transparent text-[20px] font-semibold text-[#09090B] tabular-nums focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleSaveCash}
                          className="cursor-pointer rounded-md bg-[#2563EB] px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          Simpan
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingCash(false)}
                          className="cursor-pointer p-1 text-[#71717A] hover:text-[#09090B]"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="text-[24px] leading-tight font-semibold tracking-tight text-[#09090B] tabular-nums">
                          {formatRp(actualCash)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCashInputStr(String(actualCash));
                            setIsEditingCash(true);
                          }}
                          className="cursor-pointer text-[12px] font-semibold text-[#2563EB] hover:underline"
                        >
                          Ubah
                        </button>
                      </>
                    )}
                  </div>

                  {/* Pecahan breakdown */}
                  <p className="text-[12px] font-normal text-[#71717A]">
                    Pecahan: Rp 100rb (50) · Rp 50rb (20) · Rp 20rb (12)
                  </p>

                  {/* Selisih Kas Banner */}
                  <div
                    style={{
                      background: isBalanced
                        ? "linear-gradient(#ECFDF5, #ECFDF5) padding-box, linear-gradient(to bottom, #10B981 0%, rgba(16,185,129,0.10) 100%) border-box"
                        : isOver
                          ? "linear-gradient(#FFFBEB, #FFFBEB) padding-box, linear-gradient(to bottom, #F59E0B 0%, rgba(245,158,11,0.15) 100%) border-box"
                          : "linear-gradient(#FFF1F2, #FFF1F2) padding-box, linear-gradient(to bottom, #F43F5E 0%, rgba(244,63,94,0.15) 100%) border-box",
                    }}
                    className="flex min-h-[52px] items-center justify-between rounded-[12px] border border-transparent px-[18px] py-[14px]"
                  >
                    <span
                      className={`flex items-center gap-1.5 text-[13px] font-semibold ${
                        isBalanced ? "text-[#065F46]" : isOver ? "text-[#92400E]" : "text-[#9F1239]"
                      }`}
                    >
                      {isBalanced ? (
                        <CheckCircle2 className="size-4" />
                      ) : (
                        <AlertTriangle className="size-4" />
                      )}
                      <span>Selisih Kas</span>
                    </span>
                    <span
                      className={`text-[18px] font-semibold tabular-nums ${
                        isBalanced ? "text-[#065F46]" : isOver ? "text-[#92400E]" : "text-[#9F1239]"
                      }`}
                    >
                      {isBalanced
                        ? "Rp 0 (Seimbang)"
                        : `${cashDiff > 0 ? "+" : ""}${formatRp(cashDiff)}`}
                    </span>
                  </div>

                  {/* Supervisor Sign-off */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsPinVerified((prev) => !prev);
                      toast.info(
                        isPinVerified
                          ? "Verifikasi PIN Supervisor dibatalkan."
                          : "PIN Supervisor terverifikasi.",
                      );
                    }}
                    style={{
                      background:
                        "linear-gradient(#F8F8FA, #F8F8FA) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
                    }}
                    className="flex h-[42px] w-full cursor-pointer items-center justify-between rounded-[12px] border border-transparent px-4 transition hover:bg-[#F4F4F5]"
                  >
                    <span className="text-[13px] font-medium text-[#18181B]">PIN Supervisor</span>
                    <span
                      className={`text-[12px] font-semibold ${
                        isPinVerified ? "text-[#2563EB]" : "text-[#71717A]"
                      }`}
                    >
                      {isPinVerified ? "● ● ● ● ● ●  Terverifikasi" : "Klik untuk verifikasi"}
                    </span>
                  </button>
                </div>

                {/* Primary CTA: Tutup Shift & Cetak Z-Report */}
                <button
                  type="button"
                  disabled={isClosing || !isPinVerified}
                  onClick={handleCloseShiftZReport}
                  style={{
                    background:
                      "linear-gradient(135deg, #525252 0%, #0A0A0A 100%) padding-box, linear-gradient(to bottom, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.05) 100%) border-box",
                  }}
                  className="flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[10px] border border-transparent text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(10,10,10,0.18)] transition hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isClosing ? "Memproses Z-Report..." : "Tutup Shift & Cetak Z-Report"}
                </button>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
