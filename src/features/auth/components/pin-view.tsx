"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { PinPad } from "@/components/shared/pin-pad";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { Button } from "@/components/ui/button";
import { setSessionMarker } from "@/lib/auth-cookie";
import { detectRoleFromPin, resolvePostLoginRoute } from "@/features/auth/routing";

export function PinView() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    if (pin.length < 4) {
      setError("PIN minimal 4 digit.");
      return;
    }
    setIsSubmitting(true);
    try {
      const role = detectRoleFromPin(pin);
      setSessionMarker(role);
      const destination = resolvePostLoginRoute(role);
      router.push(destination);
    } catch {
      setError("PIN salah. Silakan coba lagi.");
      setPin("");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Logo */}
      <div className="flex justify-center">
        <Image
          src="/images/auth/JamejaLogo.png"
          alt="JaMeja Logo"
          width={52}
          height={52}
          priority
          className="size-[52px]"
        />
      </div>

      {/* Title */}
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">Masuk POS</h1>
        <p className="mt-1 text-[13px] font-normal text-[#71717A]">
          Masukkan PIN untuk membuka sesi operasional.
        </p>
      </div>

      {/* Segmented Tab */}
      <SegmentedControl
        value="pin"
        onValueChange={(v) => {
          if (v === "email") router.push("/auth/login");
        }}
        fullWidth
        options={[
          { value: "email", label: "ID Staff / Email" },
          { value: "pin", label: "PIN Cepat (Numpad)" },
        ]}
      />

      {/* PIN Pad */}
      <PinPad
        value={pin}
        onChange={(next) => {
          setError("");
          setPin(next);
        }}
        onSubmit={handleSubmit}
        error={error || undefined}
        disabled={isSubmitting}
        className="mx-auto max-w-none"
      />

      {/* Submit Button */}
      <Button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitting || pin.length < 4}
        style={{
          background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
        }}
        className="border-specular-primary h-10 w-full cursor-pointer rounded-[10px] text-sm font-semibold text-white shadow-xs transition-all hover:opacity-95 active:scale-[0.98] disabled:opacity-45"
      >
        {isSubmitting ? "Memproses..." : "Masuk POS"}
      </Button>

      {/* Switch link */}
      <p className="text-center text-sm">
        <Link href="/auth/login" className="text-[#09090B] underline-offset-2 hover:underline">
          Beralih ke ID &amp; Sandi
        </Link>
      </p>
    </div>
  );
}
