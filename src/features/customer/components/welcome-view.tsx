"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { ArrowRight, Sparkles, Users, Wifi } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { fetchQrSession } from "../api";
import { useCustomerStore } from "../store/customer-store";
import { AmberButton } from "./amber-button";
import { cn } from "@/lib/utils";

interface WelcomeViewProps {
  tableId: string;
}

const GUEST_OPTIONS = [1, 2, 3, 4, 5] as const;

export function WelcomeView({ tableId }: WelcomeViewProps) {
  const router = useRouter();
  const storedName = useCustomerStore((s) => s.customerName);
  const storedGuests = useCustomerStore((s) => s.guestCount);
  const setTableId = useCustomerStore((s) => s.setTableId);
  const setGuestInfo = useCustomerStore((s) => s.setGuestInfo);

  const sessionQuery = useQuery({
    queryKey: queryKeys.tableSession.byQrToken(tableId),
    queryFn: () => fetchQrSession(tableId),
    retry: false,
  });

  useEffect(() => {
    if (!sessionQuery.isError) return;
    const apiErr = toApiError(sessionQuery.error);
    if (apiErr.status === 404 || apiErr.status === 409) {
      router.replace(`/qr/${encodeURIComponent(tableId)}/expired` as Route);
    }
  }, [sessionQuery.isError, sessionQuery.error, router, tableId]);

  const tableLabel = sessionQuery.data?.table.code ?? tableId;

  const [name, setName] = useState(storedName);
  const [guestCount, setGuestCount] = useState<number>(storedGuests || 2);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    setTableId(tableId);
    setGuestInfo(name.trim(), guestCount);
    router.push(`/qr/${encodeURIComponent(tableId)}/menu` as Route);
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between bg-[#F8F8FA] px-4 py-6 font-sans text-[#09090B] antialiased">
      <div className="flex flex-col gap-5">
        {/* Dark Table Greeting Header */}
        <section className="relative overflow-hidden rounded-[22px] bg-[#09090B] p-6 text-white shadow-[0_12px_32px_rgba(9,9,11,0.16)]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-zinc-200">
              <Sparkles className="size-3 text-[#F59E0B]" />
              JaMeja Self-Order
            </span>
            <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-bold text-[#09090B]">
              Meja {tableLabel}
            </span>
          </div>

          <h1 className="mt-5 text-[24px] leading-tight font-bold tracking-[-0.03em]">
            Selamat datang di Meja {tableLabel}
          </h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-300">
            Pesan makanan &amp; minuman langsung dari meja Anda tanpa perlu menunggu antrean.
          </p>
        </section>

        {/* Guest & Table Confirmation Form */}
        <form
          onSubmit={handleStart}
          className="border-specular-neutral flex flex-col gap-5 rounded-[20px] bg-white p-5 shadow-2xs"
        >
          <div>
            <label htmlFor="guest-name" className="block text-[13px] font-semibold text-[#09090B]">
              Nama Panggilan <span className="font-normal text-[#71717A]">(Opsional)</span>
            </label>
            <input
              id="guest-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Budi atau Meja Kantor"
              maxLength={40}
              className="mt-2 h-11 w-full rounded-[12px] border border-[#E4E4E7] bg-[#F8F8FA] px-3.5 text-sm text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#F59E0B] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#09090B]">
                <Users className="size-4 text-[#71717A]" />
                Jumlah Tamu di Meja
              </span>
              <span className="font-mono text-xs font-semibold text-[#D97706] tabular-nums">
                {guestCount === 5 ? "5+ tamu" : `${guestCount} tamu`}
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-5 gap-2">
              {GUEST_OPTIONS.map((num) => {
                const isSelected = guestCount === num;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setGuestCount(num)}
                    className={cn(
                      "flex h-11 cursor-pointer items-center justify-center rounded-[12px] text-sm font-semibold tabular-nums transition-all active:scale-95",
                      isSelected
                        ? "border-specular-status bg-[#FFFBEB] text-[#B45309] shadow-2xs [--specular-color:#F59E0B]"
                        : "border border-[#E4E4E7] bg-[#F8F8FA] text-[#18181B] hover:bg-zinc-100",
                    )}
                  >
                    {num === 5 ? "5+" : num}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Service & Wi-Fi Info */}
          <div className="flex items-center gap-3 rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-3 text-xs text-[#52525B]">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#FFFBEB] text-[#F59E0B]">
              <Wifi className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-[#09090B]">Wi-Fi Resto: JaMeja_Guest</p>
              <p className="text-[11px] text-[#71717A]">
                Butuh bantuan? Gunakan tombol Panggil Waiter kapan saja.
              </p>
            </div>
          </div>

          <AmberButton type="submit" icon={<ArrowRight className="size-4" />}>
            Mulai Lihat Menu
          </AmberButton>
        </form>
      </div>

      <p className="mt-6 text-center text-[11px] text-[#71717A]">
        Powered by JaMeja · Pesanan otomatis diteruskan ke Dapur &amp; Bar
      </p>
    </div>
  );
}
