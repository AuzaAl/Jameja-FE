"use client";

import { useState } from "react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { Bell, ChevronLeft, Coffee, Receipt, Sparkles, Utensils } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { callQrWaiter } from "@/features/customer/api";
import { useQrRoute } from "@/features/customer/qr-context";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";
import { toApiError } from "@/lib/api-client";

interface QuickReason {
  id: string;
  label: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}

const QUICK_REASONS: QuickReason[] = [
  { id: "cutlery", label: "Minta Alat Makan", sub: "Sendok, garpu, piring", icon: Utensils },
  { id: "water", label: "Tambah Air / Es", sub: "Refill air / es batu", icon: Coffee },
  { id: "bill", label: "Minta Bill Fisik", sub: "Bayar di meja atau kasir", icon: Receipt },
  { id: "clean", label: "Bersihkan Meja", sub: "Tisu / bersihkan tumpahan", icon: Sparkles },
];

export interface CallWaiterViewProps {
  tableId: string;
}

export function CallWaiterView({ tableId }: CallWaiterViewProps) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableId);
  const { sessionQuery, isExpiredOrInvalid, effectiveToken } = useQrSessionGuard(tableId);
  const formattedTable = sessionQuery.data?.table.code ?? qrRoute.tableCode;
  const { callWaiter } = useCustomerStore();

  const [selectedReason, setSelectedReason] = useState<string>("Minta Alat Makan");
  const [customNote, setCustomNote] = useState<string>("");

  const callMutation = useMutation({
    mutationFn: () =>
      callQrWaiter(
        effectiveToken,
        customNote.trim() ? `${selectedReason}: ${customNote.trim()}` : selectedReason,
      ),
    onSuccess: (res) => {
      callWaiter(selectedReason, customNote, res.request?.id);
      toast.success("Panggilan terkirim ke staf pelayan!", {
        description: `Staf segera menuju Meja ${formattedTable}`,
      });
      router.push(qrRoute.buildPath("panggil/feedback") as Route);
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
            Pilih keperluan Anda agar staf segera menuju Meja {formattedTable}.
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
                  className={`flex flex-col items-center justify-center rounded-[16px] p-4 text-center transition-all active:scale-[0.98] ${
                    isSelected
                      ? "bg-[#18181B] text-white shadow-xs"
                      : "border-specular-neutral bg-white text-[#09090B] shadow-2xs hover:bg-zinc-50"
                  }`}
                >
                  <Icon className={`size-5 ${isSelected ? "text-white" : "text-[#18181B]"}`} />
                  <span
                    className={`mt-2 text-[13.5px] leading-tight font-semibold ${
                      isSelected ? "text-white" : "text-[#09090B]"
                    }`}
                  >
                    {item.label}
                  </span>
                  <span
                    className={`mt-1 text-[11px] ${isSelected ? "text-zinc-300" : "text-[#71717A]"}`}
                  >
                    {item.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4">
          <label
            htmlFor="callNote"
            className="mb-1.5 block text-[12px] font-semibold text-[#18181B]"
          >
            Catatan Tambahan (Opsional)
          </label>
          <textarea
            id="callNote"
            rows={2}
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="Ketik pesan khusus untuk pelayan di sini..."
            className="w-full resize-none rounded-[12px] border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-[13px] text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#09090B] focus:ring-2 focus:ring-[#09090B]/10 focus:outline-none"
          />
        </div>
      </main>

      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex min-h-[62px] w-full items-center rounded-[16px] bg-white p-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <button
            type="button"
            disabled={callMutation.isPending}
            onClick={() => callMutation.mutate()}
            className="border-specular-status flex h-[46px] w-full items-center justify-center gap-2 rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] text-[14px] font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
          >
            <Bell className="size-[18px] shrink-0 text-white" />
            <span>{callMutation.isPending ? "Mengirim..." : "Panggil Pelayan Sekarang"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
