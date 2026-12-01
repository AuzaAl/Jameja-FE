"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";
import { useQueryClient } from "@tanstack/react-query";

import { PinPad } from "@/components/shared/pin-pad";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/features/auth/api";
import { resolvePostLoginRoute } from "@/features/auth/routing";
import { shiftService } from "@/features/shifts/api";
import type { ApiErrorBody } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";

const QUICK_PIN_USERS = [
  { label: "Kasir", email: "kasir.pusat@jameja.test", pin: "1234" },
  { label: "Waiter", email: "waiter.pusat@jameja.test", pin: "1234" },
  { label: "Supervisor", email: "supervisor.pusat@jameja.test", pin: "123456" },
] as const;

export function PinView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const [email, setEmail] = useState("kasir.pusat@jameja.test");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [lockSeconds, setLockSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  async function handleSubmit() {
    if (!email.trim()) {
      setError("Masukkan email staff terlebih dahulu.");
      return;
    }
    if (pin.length < 4) {
      setError("PIN minimal 4 digit.");
      return;
    }
    if (lockSeconds > 0) return;

    setError("");
    setIsSubmitting(true);
    try {
      const session = await authService.loginWithPin({
        email: email.trim(),
        pin,
        device_name: "jameja-web-pin",
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });

      if (session.must_change_password) {
        router.push("/auth/ganti-password" as Route);
        return;
      }
      if (session.requires_outlet_selection) {
        router.push(`/auth/outlet?role=${session.user.role}` as Route);
        return;
      }

      const next = searchParams.get("next");
      if (next && next.startsWith("/")) {
        router.push(next as Route);
        return;
      }

      if (session.user.role === "kasir") {
        try {
          const activeShift = await shiftService.active();
          if (activeShift) {
            router.push("/pos" as Route);
            return;
          }
        } catch {
          // Proceed to buka-shift
        }
      }

      router.push(resolvePostLoginRoute(session.user.role, true, false));
    } catch (err) {
      const apiErr = err as ApiErrorBody;
      if (apiErr.status === 423 && apiErr.retryAfter) {
        setLockSeconds(apiErr.retryAfter);
      }
      setError(apiErr.message || "Email atau PIN salah. Silakan coba lagi.");
      setPin("");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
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

      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">Masuk POS</h1>
        <p className="mt-1 text-[13px] font-normal text-[#71717A]">
          Masukkan email &amp; PIN untuk membuka sesi operasional.
        </p>
      </div>

      <SegmentedControl
        value="pin"
        onValueChange={(v) => {
          if (v === "email") router.push("/auth/login");
        }}
        fullWidth
        options={[
          { value: "email", label: "Email Staff" },
          { value: "pin", label: "PIN Cepat (Numpad)" },
        ]}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="pin-email-field" className="text-xs font-medium text-[#09090B]">
          Email Staff
        </label>
        <Input
          id="pin-email-field"
          type="email"
          value={email}
          onChange={(e) => {
            setError("");
            setEmail(e.target.value);
          }}
          placeholder="kasir.pusat@jameja.test"
          className="h-9 rounded-lg border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-sm text-[#09090B]"
        />
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#71717A]">
          {QUICK_PIN_USERS.map((u) => (
            <button
              key={u.email}
              type="button"
              onClick={() => {
                setEmail(u.email);
                setPin(u.pin);
                setError("");
              }}
              className={cn(
                "cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[11px] transition-all",
                email === u.email
                  ? "border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#1D4ED8]"
                  : "border-[#E4E4E7] bg-[#F4F4F5] text-[#52525B] hover:text-[#09090B]",
              )}
            >
              {u.label} ({u.pin})
            </button>
          ))}
        </div>
      </div>

      <PinPad
        value={pin}
        onChange={(next) => {
          setError("");
          setPin(next);
        }}
        onSubmit={handleSubmit}
        error={
          lockSeconds > 0
            ? `PIN terkunci sementara. Coba lagi dalam ${lockSeconds} detik.`
            : error || undefined
        }
        disabled={isSubmitting || lockSeconds > 0}
        className="mx-auto max-w-none"
      />

      <Button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitting || pin.length < 4 || lockSeconds > 0}
        style={{
          background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
        }}
        className="border-specular-primary h-10 w-full cursor-pointer rounded-[10px] text-sm font-semibold text-white shadow-xs transition-all hover:opacity-95 active:scale-[0.98] disabled:opacity-45"
      >
        {isSubmitting ? "Memproses..." : "Masuk POS"}
      </Button>

      <p className="text-center text-sm">
        <Link href="/auth/login" className="text-[#09090B] underline-offset-2 hover:underline">
          Beralih ke Email &amp; Sandi
        </Link>
      </p>
    </div>
  );
}
