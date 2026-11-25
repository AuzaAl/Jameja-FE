"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertTriangle } from "lucide-react";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clearSessionMarker } from "@/lib/auth-cookie";
import { cn } from "cn";

const EXPECTED_CASH = 2950000;
const INITIAL_MODAL = 500000;
const CASH_SALES = 2450000;
const NON_CASH_SALES = 4120000;

export function TutupShiftView() {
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
    <>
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
      <div className="border-specular-neutral mb-4 rounded-xl bg-[#F4F4F5]/60 p-3.5 text-xs">
        <div className="flex justify-between py-1 text-[#71717A]">
          <span>Modal Awal</span>
          <span className="font-semibold text-[#09090B] tabular-nums">
            Rp {INITIAL_MODAL.toLocaleString("id-ID")}
          </span>
        </div>
        <div className="flex justify-between py-1 text-[#71717A]">
          <span>Penjualan Tunai</span>
          <span className="font-semibold text-[#09090B] tabular-nums">
            Rp {CASH_SALES.toLocaleString("id-ID")}
          </span>
        </div>
        <div className="flex justify-between py-1 text-[#71717A]">
          <span>Non-Tunai (QRIS / EDC)</span>
          <span className="font-semibold text-[#09090B] tabular-nums">
            Rp {NON_CASH_SALES.toLocaleString("id-ID")}
          </span>
        </div>
        <div className="mt-2 flex justify-between border-t border-[#E4E4E7] pt-2 font-medium">
          <span className="text-[#09090B]">Ekspektasi Kas Laci</span>
          <span className="text-sm font-bold text-[#09090B] tabular-nums">
            Rp {EXPECTED_CASH.toLocaleString("id-ID")}
          </span>
        </div>
      </div>

      <form onSubmit={handleCloseShift} className="flex flex-col gap-3.5">
        {/* Input Kas Fisik Aktual */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="actualCash" className="text-[13px] font-medium text-[#09090B]">
              Uang Kas Fisik Dihitung
            </Label>
            <button
              type="button"
              onClick={() => setActualCash(EXPECTED_CASH)}
              className="cursor-pointer text-[11px] font-medium text-[#2563EB] hover:underline"
            >
              Samakan Ekspektasi
            </button>
          </div>
          <div className="relative">
            <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-[#71717A]">
              Rp
            </span>
            <Input
              id="actualCash"
              type="text"
              value={actualCash.toLocaleString("id-ID")}
              onChange={(e) => {
                const num = parseInt(e.target.value.replace(/\D/g, "") || "0", 10);
                setActualCash(num);
              }}
              className="h-10 rounded-lg border border-[#D4D4D8] bg-[#F8F8FA] pr-3 pl-10 text-right text-base font-bold text-[#09090B] tabular-nums transition-all focus-visible:border-[#71717A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#09090B]/10"
              required
            />
          </div>
        </div>

        {/* Selisih Badge */}
        <div
          className={cn(
            "flex items-center justify-between rounded-lg p-2.5 text-xs font-medium",
            diff === 0
              ? "border-specular-status bg-emerald-50 text-emerald-800 [--specular-color:#10B981]"
              : diff < 0
                ? "border-urgent-solid bg-red-50 text-red-800"
                : "border-specular-status bg-blue-50 text-blue-800 [--specular-color:#2563EB]",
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
          <span className="font-bold tabular-nums">
            {diff === 0 ? "Rp 0" : `${diff > 0 ? "+" : ""}Rp ${diff.toLocaleString("id-ID")}`}
          </span>
        </div>

        {/* Catatan Selisih / Penutupan */}
        <FormField
          id="notes"
          label="Catatan Penutupan"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Catatan kendala kas / selisih (jika ada)"
          inputClassName="h-10 bg-white px-3 text-xs text-[#09090B] placeholder:text-[#A1A1AA]"
        />

        {/* Actions */}
        <div className="mt-1 flex flex-col gap-2.5">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="border-specular-primary h-10 w-full rounded-lg bg-[#09090B] text-sm font-semibold text-white hover:bg-[#09090B]/90"
          >
            {isSubmitting ? "Menutup Shift..." : "Tutup Shift & Cetak Laporan"}
          </Button>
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
    </>
  );
}
