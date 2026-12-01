"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Clock, User, Monitor, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "@/features/auth/hooks";
import { shiftService } from "@/features/shifts/api";
import type { ApiErrorBody } from "@/lib/api-client";
import { ROLE_LABEL } from "@/lib/constants";
import { queryKeys } from "@/lib/query-keys";

const QUICK_DENOMS = [100000, 250000, 500000, 1000000];

export function BukaShiftView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, currentOutlet } = useSession();

  const activeShiftQuery = useQuery({
    queryKey: queryKeys.shifts.active(),
    queryFn: shiftService.active,
    retry: false,
  });

  const [modalKas, setModalKas] = useState<number>(500000);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeShift = activeShiftQuery.data;

  async function handleOpenShift(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await shiftService.open({
        opening_cash: modalKas,
        opening_notes: notes.trim() || null,
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.shifts.active() });
      toast.success("Shift kasir berhasil dibuka", {
        description: `Modal awal Rp ${modalKas.toLocaleString("id-ID")}`,
      });
      router.push("/pos" as Route);
    } catch (err) {
      const apiErr = err as ApiErrorBody;
      setError(apiErr.message || "Gagal membuka shift kasir.");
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
          Buka Shift &amp; Modal Kasir
        </h1>
        <p className="mt-1 text-[13px] font-normal text-[#71717A]">
          Hitung dan masukkan modal fisik uang kembalian di laci kasir.
        </p>
      </div>

      {/* Meta Bar */}
      <div className="border-specular-neutral mb-4 grid grid-cols-3 gap-2 rounded-xl bg-[#F4F4F5]/70 p-3 text-center text-xs text-[#71717A]">
        <div className="flex flex-col items-center">
          <User className="mb-1 size-3.5 text-[#09090B]" />
          <span className="truncate font-medium text-[#09090B]">{user?.name || "Kasir Aktif"}</span>
          <span className="text-[10px]">{user ? ROLE_LABEL[user.role] : "Kasir"}</span>
        </div>
        <div className="flex flex-col items-center border-x border-[#E4E4E7]">
          <Clock className="mb-1 size-3.5 text-[#09090B]" />
          <span className="font-medium text-[#09090B]">
            {activeShift ? "Terbuka" : "Shift Baru"}
          </span>
          <span className="text-[10px]">Operasional</span>
        </div>
        <div className="flex flex-col items-center">
          <Monitor className="mb-1 size-3.5 text-[#09090B]" />
          <span className="truncate font-medium text-[#09090B]">
            {currentOutlet?.name || "Outlet"}
          </span>
          <span className="text-[10px]">{currentOutlet?.code || "POS"}</span>
        </div>
      </div>

      {activeShift ? (
        <div className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-center">
          <CheckCircle2 className="mx-auto size-7 text-emerald-600" />
          <div>
            <p className="text-sm font-semibold text-emerald-950">Shift Kasir Sudah Terbuka</p>
            <p className="mt-0.5 text-xs text-emerald-800">
              Modal awal tercatat Rp {activeShift.opening_cash.toLocaleString("id-ID")}. Anda dapat
              langsung melanjutkan transaksi.
            </p>
          </div>
          <Button
            type="button"
            onClick={() => router.push("/pos" as Route)}
            style={{ background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)" }}
            className="h-10 w-full cursor-pointer rounded-[10px] text-sm font-semibold text-white"
          >
            Lanjut ke Terminal POS
          </Button>
          <Link
            href="/auth/tutup-shift"
            className="text-xs font-medium text-emerald-900 underline underline-offset-2"
          >
            Tutup &amp; Rekonsiliasi Shift Ini
          </Link>
        </div>
      ) : (
        <form onSubmit={handleOpenShift} className="flex flex-col gap-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="modalKas" className="text-[13px] font-medium text-[#09090B]">
              Modal Awal Kas (Laci Kasir)
            </Label>
            <div className="relative">
              <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-[#71717A]">
                Rp
              </span>
              <Input
                id="modalKas"
                type="text"
                value={modalKas.toLocaleString("id-ID")}
                onChange={(e) => {
                  const num = parseInt(e.target.value.replace(/\D/g, "") || "0", 10);
                  setModalKas(num);
                }}
                className="h-10 rounded-lg border border-[#D4D4D8] bg-[#F8F8FA] pr-3 pl-10 text-right text-base font-bold text-[#09090B] tabular-nums transition-all focus-visible:border-[#71717A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#09090B]/10"
                required
              />
            </div>
          </div>

          <div className="flex gap-1.5">
            {QUICK_DENOMS.map((amount) => {
              const isActive = modalKas === amount;
              return (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setModalKas(amount)}
                  className={`flex-1 cursor-pointer rounded-md border py-1.5 text-center text-[11px] font-medium tabular-nums transition-all active:scale-95 ${
                    isActive
                      ? "border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#1D4ED8]"
                      : "border-[#D4D4D8] bg-white text-[#52525B] hover:border-[#A1A1AA] hover:text-[#09090B]"
                  }`}
                >
                  {(amount / 1000).toLocaleString("id-ID")}k
                </button>
              );
            })}
          </div>

          <FormField
            id="notes"
            label="Catatan Shift (Opsional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Misal: Uang pecahan 10rb terbatas"
            inputClassName="h-10 border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-xs text-[#09090B] placeholder:text-[#71717A] focus-visible:border-[#71717A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#09090B]/10"
          />

          <div className="mt-2 flex flex-col gap-2.5">
            <Button
              type="submit"
              disabled={isSubmitting || modalKas < 0 || activeShiftQuery.isLoading}
              style={{
                background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
              }}
              className="border-specular-primary h-10 w-full cursor-pointer rounded-[10px] text-sm font-semibold text-white shadow-xs transition-all hover:opacity-95 active:scale-[0.98]"
            >
              {isSubmitting ? "Membuka Shift..." : "Buka Sesi Shift Kasir"}
            </Button>
            <p className="text-center text-sm">
              <Link
                href="/auth/logout"
                className="text-xs text-[#71717A] underline-offset-2 hover:text-[#09090B] hover:underline"
              >
                Keluar &amp; Ganti Akun
              </Link>
            </p>
          </div>
        </form>
      )}
    </>
  );
}
