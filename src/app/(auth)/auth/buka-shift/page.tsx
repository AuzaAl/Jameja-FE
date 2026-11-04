"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, User, Monitor } from "lucide-react";
import { setSessionMarker } from "@/lib/auth-cookie";

const QUICK_DENOMS = [100000, 250000, 500000, 1000000];

export default function BukaShiftPage() {
  const router = useRouter();
  const [modalKas, setModalKas] = useState<number>(500000);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleOpenShift(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setSessionMarker();
    setTimeout(() => {
      setIsSubmitting(false);
      router.push("/pos");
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
              Buka Shift &amp; Modal Kasir
            </h1>
            <p className="mt-1 text-[13px] font-normal text-[#71717A]">
              Hitung dan masukkan modal fisik uang kembalian di laci kasir.
            </p>
          </div>

          {/* Meta Bar */}
          <div className="mb-4 grid grid-cols-3 gap-2 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5]/70 p-3 text-center text-xs text-[#71717A]">
            <div className="flex flex-col items-center">
              <User className="mb-1 size-3.5 text-[#09090B]" />
              <span className="font-medium text-[#09090B]">Rian P.</span>
              <span className="text-[10px]">Kasir</span>
            </div>
            <div className="flex flex-col items-center border-x border-[#E4E4E7]">
              <Clock className="mb-1 size-3.5 text-[#09090B]" />
              <span className="font-medium text-[#09090B]">Shift 1</span>
              <span className="text-[10px]">Pagi</span>
            </div>
            <div className="flex flex-col items-center">
              <Monitor className="mb-1 size-3.5 text-[#09090B]" />
              <span className="font-medium text-[#09090B]">POS-01</span>
              <span className="text-[10px]">Terminal</span>
            </div>
          </div>

          <form onSubmit={handleOpenShift} className="flex flex-col gap-4">
            {/* Modal Kas Awal */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="modalKas" className="text-[13px] font-medium text-[#09090B]">
                Modal Awal Kas (Laci Kasir)
              </label>
              <div className="relative">
                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-[#71717A]">
                  Rp
                </span>
                <input
                  id="modalKas"
                  type="text"
                  value={modalKas.toLocaleString("id-ID")}
                  onChange={(e) => {
                    const num = parseInt(e.target.value.replace(/\D/g, "") || "0", 10);
                    setModalKas(num);
                  }}
                  className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-white pr-3 pl-10 text-right text-base font-bold text-[#09090B] focus:border-[#09090B] focus:ring-1 focus:ring-[#09090B] focus:outline-none"
                  required
                />
              </div>
            </div>

            {/* Quick Denom Buttons */}
            <div className="flex gap-1.5">
              {QUICK_DENOMS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setModalKas(amount)}
                  className="flex-1 rounded-md border border-[#E4E4E7] bg-white py-1.5 text-center text-[11px] font-medium text-[#71717A] hover:border-zinc-400 hover:text-[#09090B]"
                >
                  {(amount / 1000).toLocaleString("id-ID")}k
                </button>
              ))}
            </div>

            {/* Catatan / Keterangan */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="notes" className="text-[13px] font-medium text-[#09090B]">
                Catatan Shift (Opsional)
              </label>
              <input
                id="notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Misal: Uang pecahan 10rb terbatas"
                className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-xs text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#09090B] focus:ring-1 focus:ring-[#09090B] focus:outline-none"
              />
            </div>

            {/* Actions */}
            <div className="mt-2 flex flex-col gap-2.5">
              <button
                type="submit"
                disabled={isSubmitting || modalKas <= 0}
                className="h-10 w-full rounded-lg bg-[#09090B] text-sm font-semibold text-white transition-colors hover:bg-[#09090B]/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Membuka Shift..." : "Buka Sesi Shift Kasir"}
              </button>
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
