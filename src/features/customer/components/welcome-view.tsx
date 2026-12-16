"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { ArrowRight, Users, Wifi } from "lucide-react";

import { useQrRoute } from "../qr-context";
import { useCustomerStore } from "../store/customer-store";
import { useQrSessionGuard } from "../use-qr-session-guard";
import { AmberButton } from "./amber-button";
import { cn } from "@/lib/utils";

interface WelcomeViewProps {
  tableId: string;
}

const GUEST_OPTIONS = [1, 2, 3, 4, 5] as const;

export function WelcomeView({ tableId }: WelcomeViewProps) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableId);
  const storedName = useCustomerStore((s) => s.customerName);
  const storedGuests = useCustomerStore((s) => s.guestCount);
  const setTableId = useCustomerStore((s) => s.setTableId);
  const setGuestInfo = useCustomerStore((s) => s.setGuestInfo);

  const { sessionQuery, effectiveToken } = useQrSessionGuard(tableId);

  const tableLabel = sessionQuery.data?.table.code ?? qrRoute.tableCode;
  const outletName = sessionQuery.data?.outlet?.name ?? qrRoute.outlet?.name ?? "JaMeja";
  const wifiInfo = sessionQuery.data?.settings?.wifi_info ?? qrRoute.settings?.wifi_info ?? null;

  const [name, setName] = useState(storedName);
  const [guestCount, setGuestCount] = useState<number>(storedGuests || 2);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    setTableId(effectiveToken);
    setGuestInfo(name.trim(), guestCount);
    router.push(qrRoute.buildPath("menu") as Route);
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between bg-[#F8F8FA] px-4 py-6 font-sans text-[#09090B] antialiased">
      <div className="flex flex-col gap-5">
        <section className="relative overflow-hidden rounded-[22px] bg-[#09090B] p-6 text-white shadow-[0_12px_32px_rgba(9,9,11,0.16)]">
          <span className="text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
            {outletName}
          </span>

          <h1 className="mt-2 text-[24px] leading-tight font-bold tracking-[-0.03em]">
            Selamat datang di Meja {tableLabel}
          </h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-300">
            Pesan makanan &amp; minuman langsung dari meja Anda tanpa perlu menunggu antrean.
          </p>
        </section>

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
              className="mt-2 h-11 w-full rounded-[12px] border border-[#D4D4D8] bg-white px-3.5 text-sm text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#09090B] focus:ring-2 focus:ring-[#09090B]/10 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#09090B]">
                <Users className="size-4 text-[#71717A]" />
                Jumlah Tamu di Meja
              </span>
              <span className="font-mono text-xs font-semibold text-[#18181B] tabular-nums">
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
                        ? "bg-[#18181B] text-white"
                        : "border border-[#E4E4E7] bg-white text-[#18181B] hover:bg-zinc-50",
                    )}
                  >
                    {num === 5 ? "5+" : num}
                  </button>
                );
              })}
            </div>
          </div>

          {wifiInfo && (
            <div className="flex items-center gap-3 rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-3 text-xs text-[#52525B]">
              <Wifi className="size-4 shrink-0 text-[#18181B]" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-[#09090B]">{wifiInfo}</p>
              </div>
            </div>
          )}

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
