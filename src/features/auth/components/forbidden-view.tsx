"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ShieldAlert, KeyRound } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/features/auth/api";
import type { ApiErrorBody } from "@/lib/api-client";

export function ForbiddenView() {
  const router = useRouter();
  const [supervisorPin, setSupervisorPin] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleAuthorize(e: React.FormEvent) {
    e.preventDefault();
    if (supervisorPin.length < 4) {
      setError("PIN supervisor minimal 4 digit.");
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      const res = await authService.verifyPin({
        pin: supervisorPin,
        permission: "orders.void",
      });
      toast.success("Otorisasi Supervisor Berhasil", {
        description: `Disetujui oleh ${res.authorizer.name}.`,
      });
      router.back();
    } catch (err) {
      const apiErr = err as ApiErrorBody;
      setError(apiErr.message || "PIN supervisor tidak valid.");
      setSupervisorPin("");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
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

      <div className="mb-5 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">Otorisasi Supervisor</h1>
        <p className="mt-1 text-[13px] font-normal text-[#71717A]">
          Tindakan sensitif (Void Nota / Diskon / Tutup Paksa) memerlukan PIN Supervisor.
        </p>
      </div>

      <div className="border-specular-status mb-5 flex items-start gap-3 rounded-xl bg-amber-50 p-3.5 text-amber-900 [--specular-color:#F59E0B]">
        <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-600" />
        <div>
          <p className="text-xs font-semibold">Akses Dibatasi: Otorisasi Supervisor Diperlukan</p>
          <p className="mt-0.5 text-[11px] text-amber-700">
            Hanya akun dengan peran Supervisor atau Admin yang berhak menyetujui aksi ini.
          </p>
        </div>
      </div>

      <form onSubmit={handleAuthorize} className="flex flex-col gap-4">
        {error && (
          <p
            role="alert"
            className="border-urgent-solid rounded-md bg-red-50 p-2 text-center text-xs text-red-600"
          >
            {error}
          </p>
        )}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="supervisorPin" className="text-[13px] font-medium text-[#09090B]">
            PIN Otorisasi Supervisor
          </Label>
          <div className="relative">
            <Input
              id="supervisorPin"
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={supervisorPin}
              onChange={(e) => {
                setError("");
                setSupervisorPin(e.target.value.replace(/\D/g, ""));
              }}
              placeholder="Masukkan 4–6 digit PIN"
              className="h-10 rounded-lg bg-white px-3 pr-10 text-center text-base tracking-widest text-[#09090B] tabular-nums placeholder:tracking-normal placeholder:text-[#A1A1AA]"
              autoFocus
            />
            <KeyRound className="absolute top-1/2 right-3 size-4 -translate-y-1/2 text-[#71717A]" />
          </div>
        </div>

        <div className="mt-2 flex flex-col gap-2.5">
          <Button
            type="submit"
            disabled={isSubmitting || supervisorPin.length < 4}
            className="border-specular-primary h-10 w-full cursor-pointer rounded-lg bg-[#09090B] text-sm font-semibold text-white hover:bg-[#09090B]/90"
          >
            {isSubmitting ? "Memverifikasi..." : "Otorisasi & Lanjutkan"}
          </Button>
          <button
            type="button"
            onClick={() => router.back()}
            className="cursor-pointer text-center text-xs text-[#71717A] underline-offset-2 hover:text-[#09090B] hover:underline"
          >
            Batal &amp; Kembali
          </button>
        </div>
      </form>
    </>
  );
}
