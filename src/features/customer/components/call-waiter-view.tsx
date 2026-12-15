"use client";

import { useState } from "react";
import Image from "next/image";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { ChevronLeft, Utensils, Coffee, Sparkles, Bell } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { callQrWaiter } from "@/features/customer/api";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { toApiError } from "@/lib/api-client";

function BillIcon({ className }: { className?: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
      <path d="M12 7v10" />
      <path d="M15 9.5a2.5 2.5 0 0 0-5 0c0 3 5 2 5 5a2.5 2.5 0 0 1-5 0" />
    </svg>
  );
}

interface QuickReason {
  id: string;
  label: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}

const QUICK_REASONS: QuickReason[] = [
  {
    id: "cutlery",
    label: "Minta Alat Makan",
    sub: "Sendok, garpu, piring",
    icon: Utensils,
  },
  {
    id: "water",
    label: "Tambah Air / Es",
    sub: "Refill air / es batu",
    icon: Coffee,
  },
  {
    id: "bill",
    label: "Minta Bill Fisik",
    sub: "Bayar tunai di kasir",
    icon: BillIcon,
  },
  {
    id: "clean",
    label: "Bersihkan Meja",
    sub: "Tisu / bersihkan tumpahan",
    icon: Sparkles,
  },
];

export interface CallWaiterViewProps {
  tableId: string;
}

export function CallWaiterView({ tableId }: CallWaiterViewProps) {
  const router = useRouter();
  const { isExpiredOrInvalid } = useQrSessionGuard(tableId);
  const formattedTable =
    tableId.startsWith("T-") && tableId.length === 3 ? `T-0${tableId.slice(2)}` : tableId;

  const { callWaiter } = useCustomerStore();

  const [selectedReason, setSelectedReason] = useState<string>("Minta Alat Makan");
  const [customNote, setCustomNote] = useState<string>("");

  const callMutation = useMutation({
    mutationFn: () =>
      callQrWaiter(
        tableId,
        customNote.trim() ? `${selectedReason}: ${customNote.trim()}` : selectedReason,
      ),
    onSuccess: () => {
      callWaiter(selectedReason, customNote);
      toast.success("Panggilan terkirim ke staf pelayan!", {
        description: `Staf segera menuju Meja ${formattedTable}`,
      });
      router.push(`/qr/${encodeURIComponent(tableId)}/panggil/feedback` as Route);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  if (isExpiredOrInvalid) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
        Sesi meja berakhir. Mengalihkan...
      </div>
    );
  }

  const handleCall = () => {
    if (callMutation.isPending) return;
    callMutation.mutate();
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA] pb-28">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200/80 bg-white/95 px-4 backdrop-blur-md">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex size-9 items-center justify-center rounded-xl text-zinc-700 hover:bg-zinc-100 active:scale-95"
          aria-label="Kembali"
        >
          <ChevronLeft className="size-5" />
        </button>

        <h1 className="text-[16px] font-semibold tracking-tight text-[#09090B]">Panggil Pelayan</h1>

        <div className="size-9" />
      </header>

      <main className="flex-1 px-4 pt-5 pb-6">
        <div className="space-y-1">
          <h2 className="text-[20px] font-semibold tracking-tight text-[#09090B]">
            Ada yang bisa kami bantu?
          </h2>
          <p className="text-[13px] text-zinc-500">
            Pilih keperluan Anda agar staf JaMeja segera membawakan ke meja.
          </p>
        </div>

        <div className="mt-5 space-y-2.5">
          <h3 className="text-[14px] font-semibold text-[#09090B]">Pilih Keperluan Cepat</h3>

          <div className="grid grid-cols-2 gap-3">
            {QUICK_REASONS.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedReason === item.label;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedReason(item.label)}
                  className={`flex flex-col items-center justify-center rounded-[18px] p-4 text-center transition-all active:scale-[0.98] ${
                    isSelected
                      ? "border-specular-status bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_8px_rgba(245,158,11,0.25)] [--specular-color:#F59E0B]"
                      : "border-specular-neutral bg-[#FAFAFA] text-[#09090B] shadow-2xs hover:bg-zinc-50"
                  }`}
                >
                  <Icon className={`size-6 ${isSelected ? "text-white" : "text-[#18181B]"}`} />
                  <span
                    className={`mt-2.5 text-[13.5px] leading-tight font-semibold ${
                      isSelected ? "text-white" : "text-[#09090B]"
                    }`}
                  >
                    {item.label}
                  </span>
                  <span
                    className={`mt-1 text-[11px] ${isSelected ? "text-[#FEF3C7]" : "text-[#71717A]"}`}
                  >
                    {item.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-specular-neutral mt-4 space-y-1 rounded-[16px] bg-[#F4F4F5]/70 p-3.5">
          <label htmlFor="callNote" className="block text-[11.5px] font-semibold text-zinc-600">
            Catatan Tambahan (Opsional)
          </label>
          <textarea
            id="callNote"
            rows={2}
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="Ketik pesan khusus untuk pelayan di sini..."
            className="w-full resize-none bg-transparent text-[13px] text-[#09090B] placeholder:text-zinc-400 focus:outline-none"
          />
        </div>

        <div className="border-specular-neutral mt-4 flex items-center gap-3.5 rounded-[16px] bg-white p-3.5 shadow-2xs">
          <div className="border-specular-neutral relative size-11 shrink-0 overflow-hidden rounded-full">
            <Image
              src="/images/server-avatar.png"
              alt="Rian S."
              fill
              sizes="44px"
              className="object-cover"
            />
          </div>
          <div className="space-y-0.5">
            <h4 className="text-[13.5px] font-semibold text-[#09090B]">
              Pelayan Meja Anda: Rian S.
            </h4>
            <p className="text-[11.5px] text-zinc-500">Standby di Area Dining Tengah (Meja 1-8)</p>
          </div>
        </div>
      </main>

      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex h-[64px] w-full items-center rounded-[18px] bg-white p-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <button
            type="button"
            onClick={handleCall}
            className="border-specular-status flex h-[48px] w-full items-center justify-center gap-2 rounded-[14px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] text-[14px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-[0.98]"
          >
            <Bell className="size-[18px] text-white" />
            <span>Panggil Pelayan Sekarang</span>
          </button>
        </div>
      </div>
    </div>
  );
}
