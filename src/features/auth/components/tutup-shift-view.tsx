"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/features/auth/api";
import { useSession } from "@/features/auth/hooks";
import { shiftService } from "@/features/shifts/api";
import type { ApiErrorBody } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "cn";

export function TutupShiftView() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const activeShiftQuery = useQuery({
    queryKey: queryKeys.shifts.active(),
    queryFn: shiftService.active,
    retry: false,
  });

  const activeShift = activeShiftQuery.data;

  const reportQuery = useQuery({
    queryKey: activeShift
      ? [...queryKeys.shifts.detail(activeShift.id), "report"]
      : ["shifts", "none"],
    queryFn: () => shiftService.report(activeShift!.id),
    enabled: Boolean(activeShift?.id),
  });

  const summary = reportQuery.data?.summary;
  const initialModal = summary?.opening_cash ?? activeShift?.opening_cash ?? 0;
  const cashSales = summary?.cash_sales ?? 0;
  const nonCashSales = summary?.non_cash_sales ?? 0;
  const expectedCash = summary?.expected_cash ?? initialModal;

  const [actualCash, setActualCash] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [supervisorPin, setSupervisorPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { role } = useSession();
  const isSupervisorOrAdmin = role === "supervisor" || role === "admin";

  const effectiveActualCash = actualCash ?? expectedCash;
  const diff = effectiveActualCash - expectedCash;

  async function handleCloseShift(e: React.FormEvent) {
    e.preventDefault();
    if (!activeShift) return;

    if (!isSupervisorOrAdmin && !/^\d{4,8}$/.test(supervisorPin)) {
      setError("Masukkan 4–8 digit PIN Supervisor/Admin untuk menutup shift.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      let stepUpToken: string | undefined;
      if (!isSupervisorOrAdmin) {
        const verified = await authService.verifyPin({
          pin: supervisorPin,
          permission: "payments.process",
        });
        stepUpToken = verified.step_up_token;
      }

      await shiftService.close(activeShift.id, {
        counted_cash: effectiveActualCash,
        closing_notes: notes.trim() || null,
        step_up_token: stepUpToken,
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.shifts.all });
      toast.success("Shift berhasil ditutup & direkonsiliasi.");
      router.push("/auth/buka-shift" as Route);
    } catch (err) {
      const apiErr = err as ApiErrorBody;
      setSupervisorPin("");
      setError(apiErr.message || "Gagal menutup shift kasir.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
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

      <div className="mb-5 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">
          Rekonsiliasi &amp; Tutup Shift
        </h1>
        <p className="mt-1 text-[13px] font-normal text-[#71717A]">
          Verifikasi ringkasan penjualan dan hitung fisik uang di laci kasir.
        </p>
      </div>

      {activeShiftQuery.isLoading ? (
        <div className="space-y-2.5">
          <div className="h-28 animate-pulse rounded-xl bg-zinc-100" />
          <div className="h-10 animate-pulse rounded-lg bg-zinc-100" />
        </div>
      ) : !activeShift ? (
        <div className="flex flex-col gap-3 rounded-xl border border-dashed border-zinc-300 p-5 text-center">
          <p className="text-sm font-semibold text-[#09090B]">Tidak Ada Shift Terbuka</p>
          <p className="text-xs text-[#71717A]">
            Belum ada sesi shift aktif pada outlet ini untuk ditutup.
          </p>
          <Link
            href="/auth/buka-shift"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#09090B] text-xs font-semibold text-white"
          >
            Buka Shift Baru
          </Link>
        </div>
      ) : (
        <>
          {/* Summary Grid */}
          <div className="border-specular-neutral mb-4 rounded-xl bg-[#F4F4F5]/60 p-3.5 text-xs">
            <div className="flex justify-between py-1 text-[#71717A]">
              <span>Modal Awal</span>
              <span className="font-semibold text-[#09090B] tabular-nums">
                Rp {initialModal.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex justify-between py-1 text-[#71717A]">
              <span>Penjualan Tunai</span>
              <span className="font-semibold text-[#09090B] tabular-nums">
                Rp {cashSales.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex justify-between py-1 text-[#71717A]">
              <span>Non-Tunai (QRIS / EDC)</span>
              <span className="font-semibold text-[#09090B] tabular-nums">
                Rp {nonCashSales.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="mt-2 flex justify-between border-t border-[#E4E4E7] pt-2 font-medium">
              <span className="text-[#09090B]">Ekspektasi Kas Laci</span>
              <span className="text-sm font-bold text-[#09090B] tabular-nums">
                Rp {expectedCash.toLocaleString("id-ID")}
              </span>
            </div>
          </div>

          <form onSubmit={handleCloseShift} className="flex flex-col gap-3.5">
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
              >
                {error}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="actualCash" className="text-[13px] font-medium text-[#09090B]">
                  Uang Kas Fisik Dihitung
                </Label>
                <button
                  type="button"
                  onClick={() => setActualCash(expectedCash)}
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
                  value={effectiveActualCash.toLocaleString("id-ID")}
                  onChange={(e) => {
                    const num = parseInt(e.target.value.replace(/\D/g, "") || "0", 10);
                    setActualCash(num);
                  }}
                  className="h-10 rounded-lg border border-[#D4D4D8] bg-[#F8F8FA] pr-3 pl-10 text-right text-base font-bold text-[#09090B] tabular-nums transition-all focus-visible:border-[#71717A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#09090B]/10"
                  required
                />
              </div>
            </div>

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

            <FormField
              id="notes"
              label="Catatan Penutupan"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Catatan kendala kas / selisih (jika ada)"
              inputClassName="h-10 bg-white px-3 text-xs text-[#09090B] placeholder:text-[#A1A1AA]"
            />

            {!isSupervisorOrAdmin && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="supervisorPin" className="text-[13px] font-medium text-[#09090B]">
                  PIN Otorisasi Supervisor
                </Label>
                <Input
                  id="supervisorPin"
                  type="password"
                  inputMode="numeric"
                  maxLength={8}
                  value={supervisorPin}
                  onChange={(e) => setSupervisorPin(e.target.value.replace(/\D/g, ""))}
                  placeholder="4–8 digit PIN Supervisor/Admin"
                  className="h-10 rounded-lg border border-[#D4D4D8] bg-white px-3 font-mono text-sm tracking-widest text-[#09090B] placeholder:tracking-normal placeholder:text-[#A1A1AA]"
                  required
                />
              </div>
            )}

            <div className="mt-1 flex flex-col gap-2.5">
              <Button
                type="submit"
                disabled={
                  isSubmitting ||
                  reportQuery.isLoading ||
                  (!isSupervisorOrAdmin && !/^\d{4,8}$/.test(supervisorPin))
                }
                className="border-specular-primary h-10 w-full cursor-pointer rounded-lg bg-[#09090B] text-sm font-semibold text-white hover:bg-[#09090B]/90"
              >
                {isSubmitting ? "Menutup Shift..." : "Tutup Shift & Rekonsiliasi"}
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
      )}
    </>
  );
}
