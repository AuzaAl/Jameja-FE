"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, User } from "lucide-react";

import { PinPad } from "@/components/shared/pin-pad";
import { Button } from "@/components/ui/button";
import { setSessionMarker } from "@/lib/auth-cookie";

export function KunciSesiView() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    <div className="flex flex-col gap-5">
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
        <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">Sesi Kasir Terkunci</h1>
        <p className="mt-1 text-center text-[13px] font-normal text-[#71717A]">
          Masukkan 6-digit PIN untuk membuka kunci terminal.
        </p>
      </div>

      {/* User Chip */}
      <div className="border-specular-neutral flex items-center gap-3 rounded-xl bg-[#F4F4F5]/70 p-3">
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

      {/* PIN Pad */}
      <PinPad
        value={pin}
        onChange={(next) => {
          setError("");
          setPin(next);
        }}
        onSubmit={handleUnlock}
        error={error || undefined}
        disabled={isSubmitting}
        className="mx-auto max-w-none"
      />

      {/* Action */}
      <div className="flex flex-col gap-2">
        <Button
          type="button"
          onClick={handleUnlock}
          disabled={isSubmitting || pin.length < 4}
          style={{
            background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
          }}
          className="border-specular-primary h-10 w-full cursor-pointer rounded-[10px] text-sm font-semibold text-white shadow-xs transition-all hover:opacity-95 active:scale-[0.98]"
        >
          {isSubmitting ? "Membuka..." : "Buka Kunci Sesi"}
        </Button>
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
  );
}
