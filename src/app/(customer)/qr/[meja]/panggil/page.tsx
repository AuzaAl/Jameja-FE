"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Utensils,
  GlassWater,
  Receipt,
  Sparkles,
  CheckCircle2,
  Clock,
  User,
  Bell,
} from "lucide-react";
import { toast } from "sonner";

import { AmberButton } from "@/features/customer/components/amber-button";
import { HairlineDivider } from "@/features/customer/components/hairline-divider";
import { useCustomerStore } from "@/features/customer/store/customer-store";

const QUICK_REASONS = [
  { id: "cutlery", label: "Minta Alat Makan", icon: Utensils },
  { id: "water", label: "Refill Air Minum", icon: GlassWater },
  { id: "bill", label: "Minta Cetak Bill", icon: Receipt },
  { id: "clean", label: "Bersihkan Meja", icon: Sparkles },
];

export default function CallWaiterPage() {
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  const { waiterCall, callWaiter, cancelWaiterCall } = useCustomerStore();

  const [selectedReason, setSelectedReason] = useState<string>("Minta Alat Makan");
  const [customNote, setCustomNote] = useState<string>("");
  const [showFeedbackModal, setShowFeedbackModal] = useState<boolean>(Boolean(waiterCall));

  const handleCall = () => {
    callWaiter(selectedReason, customNote);
    setShowFeedbackModal(true);
    toast.success("Panggilan terkirim ke staf pelayan!", {
      description: "Mas Budi segera menuju Meja " + tableParam,
    });
  };

  const handleCancel = () => {
    cancelWaiterCall();
    setShowFeedbackModal(false);
    toast.info("Panggilan pelayan dibatalkan.");
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA] pb-28">
      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200/80 bg-white px-4 py-3 shadow-2xs">
        <div className="flex items-center gap-3">
          <Link
            href={`/qr/${tableParam}/menu` as Route}
            className="flex size-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 active:scale-95"
            aria-label="Kembali ke Menu"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div>
            <h1 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
              Panggil Pelayan
            </h1>
            <p className="text-[11px] text-zinc-500">Bantuan cepat untuk Meja {tableParam}</p>
          </div>
        </div>

        <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#78350F]">
          Meja {tableParam}
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 space-y-4 px-4 py-4">
        {/* Intro Card */}
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <h2 className="text-[14px] font-semibold text-[#09090B]">Ada yang bisa kami bantu?</h2>
          <p className="mt-0.5 text-[12.5px] text-zinc-500">
            Pilih kebutuhan Anda di bawah ini agar pelayan membawa perlengkapan yang tepat ke Meja{" "}
            {tableParam}.
          </p>
        </div>

        {/* 2x2 Quick Action Grid */}
        <div className="space-y-2">
          <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
            Pilih Keperluan Cepat:
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {QUICK_REASONS.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedReason === item.label;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedReason(item.label)}
                  className={`flex flex-col items-center justify-center rounded-2xl p-4 text-center transition-all active:scale-95 ${
                    isSelected
                      ? "border border-[#F59E0B] bg-[#FFFBEB] shadow-2xs ring-1 ring-[#F59E0B]/30"
                      : "border border-zinc-200/80 bg-white hover:border-zinc-300"
                  }`}
                >
                  <div
                    className={`flex size-11 items-center justify-center rounded-xl ${
                      isSelected ? "bg-[#FEF3C7] text-[#78350F]" : "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    <Icon className="size-5" />
                  </div>
                  <span
                    className={`mt-2.5 text-[12.5px] font-semibold ${
                      isSelected ? "text-[#78350F]" : "text-[#09090B]"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Notes Input */}
        <div className="space-y-2 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <label htmlFor="callNote" className="text-[13px] font-semibold text-[#09090B]">
            Catatan Tambahan (Opsional)
          </label>
          <textarea
            id="callNote"
            rows={2}
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="Ketik kebutuhan spesifik lainnya di sini..."
            className="w-full rounded-xl border border-zinc-200/80 bg-[#F4F4F5] p-3 text-[12.5px] text-[#09090B] placeholder:text-zinc-400 focus:border-[#F59E0B] focus:outline-none"
          />
        </div>

        {/* Server Responsible Info Card */}
        <div className="flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white p-3.5 shadow-2xs">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#18181B] text-white">
            <User className="size-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[13px] font-semibold text-[#09090B]">Mas Budi</span>
              <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                Staf On-Duty
              </span>
            </div>
            <p className="text-[11.5px] text-zinc-500">
              Pelayan yang bertugas di Area Meja {tableParam}
            </p>
          </div>
        </div>
      </main>

      {/* Screen 23: Feedback Panggil Pelayan Modal Sheet */}
      {(showFeedbackModal || waiterCall) && (
        <div className="backdrop-blur-2xs fixed inset-0 z-50 flex items-end justify-center bg-black/60">
          <div className="w-full max-w-md animate-in space-y-4 rounded-t-[24px] bg-white p-5 shadow-2xl duration-200 slide-in-from-bottom">
            {/* Grab Handle */}
            <div className="mx-auto h-1 w-9 rounded-full bg-zinc-300" />

            <div className="text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#ECFDF5] text-[#10B981]">
                <CheckCircle2 className="size-8" />
              </div>
              <h3 className="mt-3 text-[17px] font-semibold text-[#09090B]">Panggilan Terkirim!</h3>
              <p className="text-[12.5px] text-zinc-500">
                Staf pelayan kami segera mendatangi Meja {tableParam}.
              </p>
            </div>

            <HairlineDivider />

            {/* Waiter Active Card */}
            <div className="space-y-1 rounded-xl border border-zinc-200/60 bg-[#F4F4F5] p-3.5 text-left text-[12.5px]">
              <div className="font-semibold text-[#09090B]">
                Mas Budi sedang menuju Meja {tableParam}
              </div>
              <div className="text-zinc-600">
                Keperluan:{" "}
                <strong className="font-semibold text-[#09090B]">
                  {waiterCall?.reason || selectedReason}
                </strong>
              </div>
            </div>

            {/* Floating Timer Banner */}
            <div className="flex items-center justify-between rounded-xl border border-amber-300 bg-[#FFFBEB] p-3 text-[12px]">
              <div className="flex items-center gap-2 font-semibold text-[#78350F]">
                <Clock className="size-4 text-[#F59E0B]" />
                <span>Menunggu Pelayan Datang</span>
              </div>
              <span className="font-mono text-[13px] font-semibold text-[#F59E0B]">~2 Menit</span>
            </div>

            {/* Cancel Button */}
            <button
              type="button"
              onClick={handleCancel}
              className="w-full rounded-xl border border-[#FECACA] bg-white py-2.5 text-[13px] font-semibold text-[#EF4444] transition-colors hover:bg-rose-50 active:scale-98"
            >
              Batalkan Panggilan
            </button>
          </div>
        </div>
      )}

      {/* Sticky Bottom Dock */}
      <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-zinc-200/80 bg-white/95 px-4 pt-3 pb-5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md">
        <AmberButton onClick={handleCall} icon={<Bell className="size-4" />}>
          Panggil Pelayan Sekarang
        </AmberButton>
      </div>
    </div>
  );
}
