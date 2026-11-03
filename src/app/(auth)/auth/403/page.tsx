"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ShieldAlert, KeyRound } from "lucide-react";

export default function ForbiddenAuthPage() {
  const router = useRouter();
  const [supervisorPin, setSupervisorPin] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleAuthorize(e: React.FormEvent) {
    e.preventDefault();
    if (supervisorPin.length < 4) {
      setError("PIN supervisor minimal 4 digit.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      router.back();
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
              Hak Akses Ditolak (403)
            </h1>
            <p className="mt-1 text-[13px] font-normal text-[#71717A]">
              Tindakan &ldquo;Void Nota &amp; Diskon Khusus&rdquo; memerlukan otorisasi manajer.
            </p>
          </div>

          {/* Warning Banner */}
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-amber-900">
            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-600" />
            <div>
              <p className="text-xs font-semibold">
                Akses Dibatasi: Otorisasi Supervisor Diperlukan
              </p>
              <p className="mt-0.5 text-[11px] text-amber-700">
                Hanya akun dengan peran Supervisor atau Outlet Manager yang berhak menyetujui aksi
                ini.
              </p>
            </div>
          </div>

          {/* Supervisor PIN Form */}
          <form onSubmit={handleAuthorize} className="flex flex-col gap-4">
            {error && (
              <p className="rounded-md border border-red-200 bg-red-50 p-2 text-center text-xs text-red-600">
                {error}
              </p>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="supervisorPin" className="text-[13px] font-medium text-[#09090B]">
                PIN Otorisasi Supervisor
              </label>
              <div className="relative">
                <input
                  id="supervisorPin"
                  type="password"
                  maxLength={6}
                  value={supervisorPin}
                  onChange={(e) => setSupervisorPin(e.target.value.replace(/\D/g, ""))}
                  placeholder="Masukkan 6-digit PIN"
                  className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 pr-10 text-center text-base tracking-widest text-[#09090B] placeholder:tracking-normal placeholder:text-[#A1A1AA] focus:border-[#09090B] focus:ring-1 focus:ring-[#09090B] focus:outline-none"
                  autoFocus
                />
                <KeyRound className="absolute top-1/2 right-3 size-4 -translate-y-1/2 text-[#71717A]" />
              </div>
            </div>

            {/* Actions */}
            <div className="mt-2 flex flex-col gap-2.5">
              <button
                type="submit"
                disabled={isSubmitting || supervisorPin.length < 4}
                className="h-10 w-full rounded-lg bg-[#09090B] text-sm font-semibold text-white transition-colors hover:bg-[#09090B]/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Memverifikasi..." : "Otorisasi & Lanjutkan"}
              </button>
              <button
                type="button"
                onClick={() => router.back()}
                className="text-center text-xs text-[#71717A] underline-offset-2 hover:text-[#09090B] hover:underline"
              >
                Batal &amp; Kembali
              </button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-8 flex items-center justify-between text-xs text-[#71717A]">
          <span>Butuh Bantuan? Panggil Manager</span>
          <span>Outlet Sudirman</span>
        </div>
      </div>
    </div>
  );
}
