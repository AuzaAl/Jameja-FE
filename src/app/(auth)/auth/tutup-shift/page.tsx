"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { clearSessionMarker } from "@/lib/auth-cookie";
import { cn } from "cn";

const EXPECTED_CASH = 2950000;
const INITIAL_MODAL = 500000;
const CASH_SALES = 2450000;
const NON_CASH_SALES = 4120000;

export default function TutupShiftPage() {
  const router = useRouter();
  const [actualCash, setActualCash] = useState<number>(EXPECTED_CASH);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const diff = actualCash - EXPECTED_CASH;

  function handleCloseShift(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    clearSessionMarker();
    setTimeout(() => {
      setIsSubmitting(false);
      router.push("/auth/login");
    }, 600);
  }

  return (
    <div className="grid min-h-dvh w-full bg-zinc-900 lg:grid-cols-[1.15fr_1fr]">
      {/* ── Sisi Kiri: Background Image ───────────────────────────── */}
      <div className="relative hidden h-full w-full overflow-hidden bg-zinc-900 lg:block">
        <Image
          src="/images/auth/bg-login.png"
          alt="Suasana restoran JaMeja"
          fill
          priority
          className="object-cover"
          sizes="55vw"
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
      </div>

      {/* ── Sisi Kanan: Form Card ──────────────────────────────────── */}
      <div className="relative z-10 flex min-h-dvh w-full flex-col justify-between bg-white px-8 py-10 shadow-2xl sm:px-12 sm:py-12 lg:rounded-l-[24px] lg:px-16">
        {/* Mobile placeholder */}
        <div className="relative mb-6 h-36 w-full overflow-hidden rounded-xl bg-zinc-900 lg:hidden">
          <Image
            src="/images/auth/bg-login.png"
            alt="Suasana restoran JaMeja"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>

        <div className="mx-auto flex w-full max-w-[388px] flex-1 flex-col justify-center">
          {/* Logo */}
          <div className="mb-4 flex justify-center">
            <Image
              src="/images/auth/JamejaLogo.png"
              alt="JaMeja Logo"
              width={52}
              height={52}
              priority
              className="size-[52px]"
            />
          </div>

          {/* Title Group */}
          <div className="mb-5 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">
              Rekonsiliasi &amp; Tutup Shift
            </h1>
            <p className="mt-1 text-[13px] font-normal text-[#71717A]">
              Verifikasi ringkasan penjualan dan hitung fisik uang di laci kasir.
            </p>
          </div>

          {/* Summary Grid */}
          <div className="mb-4 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5]/60 p-3.5 text-xs">
            <div className="flex justify-between py-1 text-[#71717A]">
              <span>Modal Awal</span>
              <span className="font-semibold text-[#09090B]">
                Rp {INITIAL_MODAL.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex justify-between py-1 text-[#71717A]">
              <span>Penjualan Tunai</span>
              <span className="font-semibold text-[#09090B]">
                Rp {CASH_SALES.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex justify-between py-1 text-[#71717A]">
              <span>Non-Tunai (QRIS / EDC)</span>
              <span className="font-semibold text-[#09090B]">
                Rp {NON_CASH_SALES.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="mt-2 flex justify-between border-t border-[#E4E4E7] pt-2 font-medium">
              <span className="text-[#09090B]">Ekspektasi Kas Laci</span>
              <span className="text-sm font-bold text-[#09090B]">
                Rp {EXPECTED_CASH.toLocaleString("id-ID")}
              </span>
            </div>
          </div>

          <form onSubmit={handleCloseShift} className="flex flex-col gap-3.5">
            {/* Input Kas Fisik Aktual */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="actualCash" className="text-[13px] font-medium text-[#09090B]">
                Uang Kas Fisik Dihitung
              </label>
              <div className="relative">
                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-[#71717A]">
                  Rp
                </span>
                <input
                  id="actualCash"
                  type="text"
                  value={actualCash.toLocaleString("id-ID")}
                  onChange={(e) => {
                    const num = parseInt(e.target.value.replace(/\D/g, "") || "0", 10);
                    setActualCash(num);
                  }}
                  className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-white pr-3 pl-10 text-right text-base font-bold text-[#09090B] focus:border-[#09090B] focus:ring-1 focus:ring-[#09090B] focus:outline-none"
                  required
                />
              </div>
            </div>

            {/* Selisih Badge */}
            <div
              className={cn(
                "flex items-center justify-between rounded-lg border p-2.5 text-xs font-medium",
                diff === 0
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : diff < 0
                    ? "border-red-200 bg-red-50 text-red-800"
                    : "border-blue-200 bg-blue-50 text-blue-800",
              )}
            >
              <div className="flex items-center gap-1.5">
                {diff === 0 ? (
                  <CheckCircle2 className="size-4 text-emerald-600" />
                ) : (
                  <AlertTriangle className="size-4" />
                )}
                <span>
                  {diff === 0 ? "Kas Sesuai (Seimbang)" : diff < 0 ? "Kas Kurang" : "Kas Lebih"}
                </span>
              </div>
              <span className="font-bold">
                {diff === 0 ? "Rp 0" : `${diff > 0 ? "+" : ""}Rp ${diff.toLocaleString("id-ID")}`}
              </span>
            </div>

            {/* Catatan Selisih / Penutupan */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="notes" className="text-[13px] font-medium text-[#09090B]">
                Catatan Penutupan
              </label>
              <input
                id="notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catatan kendala kas / selisih (jika ada)"
                className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-xs text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#09090B] focus:ring-1 focus:ring-[#09090B] focus:outline-none"
              />
            </div>

            {/* Actions */}
            <div className="mt-1 flex flex-col gap-2.5">
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-10 w-full rounded-lg bg-[#09090B] text-sm font-semibold text-white transition-colors hover:bg-[#09090B]/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Menutup Shift..." : "Tutup Shift & Cetak Laporan"}
              </button>
              <p className="text-center text-sm">
                <Link
                  href="/pos"
                  className="text-xs text-[#71717A] underline-offset-2 hover:text-[#09090B] hover:underline"
                >
                  Kembali ke Terminal POS
                </Link>
              </p>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-8 flex items-center justify-between text-xs text-[#71717A]">
          <span>Terkendala? Hubungi Supervisor</span>
          <span>Outlet Sudirman</span>
        </div>
      </div>
    </div>
  );
}
