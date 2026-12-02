"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";
import { useQueryClient } from "@tanstack/react-query";
import { Lock, User } from "lucide-react";

import { PinPad } from "@/components/shared/pin-pad";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/features/auth/api";
import { useSession } from "@/features/auth/hooks";
import { resolveSafeNextRoute } from "@/features/auth/routing";
import type { ApiErrorBody } from "@/lib/api-client";
import { ROLE_HOME, ROLE_LABEL } from "@/lib/constants";
import { queryKeys } from "@/lib/query-keys";

export function KunciSesiView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user, currentOutlet } = useSession();

  const canUsePin = user
    ? user.role === "kasir" || user.role === "waiter" || user.role === "supervisor"
    : true;

  const [unlockMode, setUnlockMode] = useState<"pin" | "password">("pin");
  const effectiveUnlockMode = canUsePin ? unlockMode : "password";
  const [pin, setPin] = useState("");
  const [password, setPassword] = useState("");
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

  async function handleUnlock() {
    if (effectiveUnlockMode === "pin" && pin.length < 4) {
      setError("PIN minimal 4 digit.");
      return;
    }
    if (effectiveUnlockMode === "password" && !password) {
      setError("Kata sandi wajib diisi.");
      return;
    }
    if (lockSeconds > 0) return;

    setError("");
    setIsSubmitting(true);
    try {
      await authService.unlock(effectiveUnlockMode === "pin" ? { pin } : { password });
      await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });

      const safeNext = resolveSafeNextRoute(searchParams.get("next"));
      if (safeNext) {
        router.push(safeNext);
        return;
      }

      const fallback = user ? (ROLE_HOME[user.role] as Route) : ("/pos" as Route);
      router.push(fallback);
    } catch (err) {
      const apiErr = err as ApiErrorBody;
      if (apiErr.status === 423 && apiErr.retryAfter) {
        setLockSeconds(apiErr.retryAfter);
      }
      setError(apiErr.message || "Gagal membuka kunci sesi.");
      setPin("");
      setPassword("");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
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
        <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">Sesi Terminal Terkunci</h1>
        <p className="mt-1 text-center text-[13px] font-normal text-[#71717A]">
          {effectiveUnlockMode === "pin"
            ? "Masukkan PIN untuk membuka kunci sesi Anda."
            : "Masukkan kata sandi akun Anda untuk melanjutkan."}
        </p>
      </div>

      {/* User Chip */}
      <div className="border-specular-neutral flex items-center gap-3 rounded-xl bg-[#F4F4F5]/70 p-3">
        <div className="flex size-9 items-center justify-center rounded-full bg-[#09090B] text-white">
          <User className="size-4" />
        </div>
        <div className="min-w-0 flex-1 text-left">
          <p className="truncate text-sm font-semibold text-[#09090B]">
            {user?.name || "Staff Aktif"}
          </p>
          <p className="truncate text-xs text-[#71717A]">
            {user ? ROLE_LABEL[user.role] : "Staff"}
            {currentOutlet ? ` · ${currentOutlet.name}` : ""}
          </p>
        </div>
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
          Terkunci
        </span>
      </div>

      {effectiveUnlockMode === "pin" ? (
        <PinPad
          value={pin}
          onChange={(next) => {
            setError("");
            setPin(next);
          }}
          onSubmit={handleUnlock}
          error={
            lockSeconds > 0
              ? `PIN terkunci. Coba lagi dalam ${lockSeconds} detik.`
              : error || undefined
          }
          disabled={isSubmitting || lockSeconds > 0}
          className="mx-auto max-w-none"
        />
      ) : (
        <div className="flex flex-col gap-2">
          <label htmlFor="unlock-password" className="text-xs font-medium text-[#09090B]">
            Kata Sandi Akun
          </label>
          <Input
            id="unlock-password"
            type="password"
            value={password}
            onChange={(e) => {
              setError("");
              setPassword(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void handleUnlock();
              }
            }}
            placeholder="Masukkan kata sandi"
            className="h-10 rounded-lg border border-[#D4D4D8] bg-white px-3 text-sm"
            autoFocus
          />
          {error && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {error}
            </p>
          )}
        </div>
      )}

      {/* Action */}
      <div className="flex flex-col gap-2">
        <Button
          type="button"
          onClick={handleUnlock}
          disabled={
            isSubmitting ||
            lockSeconds > 0 ||
            (effectiveUnlockMode === "pin" ? pin.length < 4 : !password)
          }
          style={{
            background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
          }}
          className="border-specular-primary h-10 w-full cursor-pointer rounded-[10px] text-sm font-semibold text-white shadow-xs transition-all hover:opacity-95 active:scale-[0.98]"
        >
          {isSubmitting ? "Membuka..." : "Buka Kunci Sesi"}
        </Button>

        {canUsePin && (
          <button
            type="button"
            onClick={() => {
              setError("");
              setUnlockMode((m) => (m === "pin" ? "password" : "pin"));
            }}
            className="cursor-pointer text-center text-xs font-medium text-[#52525B] underline-offset-2 hover:text-[#09090B] hover:underline"
          >
            {effectiveUnlockMode === "pin" ? "Buka dengan Kata Sandi" : "Buka dengan PIN"}
          </button>
        )}

        <p className="text-center text-sm">
          <Link
            href="/auth/logout"
            className="text-xs text-[#71717A] underline-offset-2 hover:text-[#09090B] hover:underline"
          >
            Beralih Akun / Keluar
          </Link>
        </p>
      </div>
    </div>
  );
}
