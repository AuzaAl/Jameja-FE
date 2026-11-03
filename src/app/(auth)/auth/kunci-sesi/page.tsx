"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Delete, Lock, User } from "lucide-react";
import { setSessionMarker } from "@/lib/auth-cookie";
import { cn } from "cn";

const PIN_MAX = 6;
const NUMPAD_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
];

export default function KunciSesiPage() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDigit = useCallback(
    (digit: string) => {
      if (pin.length >= PIN_MAX) return;
      setError("");
      setPin((prev) => prev + digit);
    },
    [pin],
  );

  const handleDelete = useCallback(() => {
    setError("");
    setPin((prev) => prev.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    setError("");
    setPin("");
  }, []);

  function handleUnlock() {
    if (pin.length < 4) {
      setError("PIN minimal 4 digit.");
      return;
    }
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

        <div className="mx-auto flex w-full max-w-[388px] flex-1 flex-col justify-center gap-5">
          {/* Logo & Lock Badge */}
          <div className="flex flex-col items-center">
            <div className="relative mb-3">
              <Image
                src="/images/auth/JamejaLogo.png"
                alt="JaMeja Logo"
                width={52}
                height={52}
                priority
                className="size-[52px]"
              />
              <div className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-amber-500 text-white shadow-sm">
                <Lock className="size-3" />
              </div>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">
              Sesi Kasir Terkunci
            </h1>
            <p className="mt-1 text-center text-[13px] font-normal text-[#71717A]">
              Masukkan 6-digit PIN untuk membuka kunci terminal.
            </p>
          </div>

          {/* User Chip */}
          <div className="flex items-center gap-3 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5]/70 p-3">
            <div className="flex size-9 items-center justify-center rounded-full bg-[#09090B] text-white">
              <User className="size-4" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-semibold text-[#09090B]">Rian Pratama</p>
              <p className="text-xs text-[#71717A]">Kasir 01 · Shift Pagi</p>
            </div>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
              Sesi Aktif
            </span>
          </div>

          {/* PIN Dots */}
          <div className="flex flex-col gap-1.5">
            <div className="flex h-10 w-full items-center justify-center gap-3 rounded-lg border border-[#E4E4E7] bg-white px-3">
              {Array.from({ length: PIN_MAX }).map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    "size-2.5 rounded-full transition-all duration-150",
                    i < pin.length ? "scale-110 bg-[#09090B]" : "bg-[#D4D4D8]",
                  )}
                />
              ))}
            </div>
            {error && <p className="text-center text-xs font-medium text-red-500">{error}</p>}
          </div>

          {/* Keypad */}
          <div className="flex flex-col gap-2">
            {NUMPAD_ROWS.map((row, ri) => (
              <div key={ri} className="grid grid-cols-3 gap-2">
                {row.map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => handleDigit(digit)}
                    className="flex h-14 w-full items-center justify-center rounded-xl border border-[#E4E4E7] bg-white text-lg font-semibold text-[#09090B] transition-all hover:bg-[#F4F4F5] active:scale-95"
                  >
                    {digit}
                  </button>
                ))}
              </div>
            ))}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleClear}
                className="flex h-14 w-full items-center justify-center rounded-xl border border-[#E4E4E7] bg-white text-base font-medium text-[#71717A] transition-all hover:text-[#09090B]"
              >
                C
              </button>
              <button
                type="button"
                onClick={() => handleDigit("0")}
                className="flex h-14 w-full items-center justify-center rounded-xl border border-[#E4E4E7] bg-white text-lg font-semibold text-[#09090B] transition-all hover:bg-[#F4F4F5] active:scale-95"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="flex h-14 w-full items-center justify-center rounded-xl border border-[#E4E4E7] bg-white text-base font-medium text-[#71717A] transition-all hover:text-[#09090B]"
              >
                <Delete className="size-5" />
              </button>
            </div>
          </div>

          {/* Action */}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleUnlock}
              disabled={isSubmitting || pin.length < 4}
              className="h-10 w-full rounded-lg bg-[#09090B] text-sm font-semibold text-white transition-colors hover:bg-[#09090B]/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Membuka..." : "Buka Kunci Sesi"}
            </button>
            <p className="text-center text-sm">
              <Link
                href="/auth/login"
                className="text-xs text-[#71717A] underline-offset-2 hover:text-[#09090B] hover:underline"
              >
                Beralih Akun Kasir / Keluar
              </Link>
            </p>
          </div>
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
