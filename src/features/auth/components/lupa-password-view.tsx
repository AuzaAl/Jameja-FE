"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Mail, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/features/auth/api";
import type { ApiErrorBody } from "@/lib/api-client";
import { cn } from "cn";

export function LupaPasswordView() {
  const [method, setMethod] = useState<"supervisor" | "email">("email");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (method === "email") {
      if (!email.trim() || !email.includes("@")) {
        setError("Masukkan alamat email terdaftar yang valid.");
        return;
      }
      setIsSubmitting(true);
      try {
        await authService.forgotPassword(email.trim());
        setSubmitted(true);
      } catch (err) {
        const apiErr = err as ApiErrorBody;
        setError(apiErr.message || "Gagal mengirim tautan pemulihan.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 300);
  }

  return (
    <>
      <div className="mb-5 flex justify-center">
        <Image
          src="/images/auth/JamejaLogo.png"
          alt="JaMeja Logo"
          width={52}
          height={52}
          priority
          className="size-[52px]"
        />
      </div>

      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">Pemulihan Akses Akun</h1>
        <p className="mt-1 text-[13px] font-normal text-[#71717A]">
          Pilih cara pemulihan untuk membuka akses akun staf ini.
        </p>
      </div>

      {submitted ? (
        <div className="border-specular-status rounded-xl bg-emerald-50/70 p-5 text-center [--specular-color:#10B981]">
          <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <Check className="size-5 stroke-[2.5]" />
          </div>
          <h2 className="text-sm font-semibold text-emerald-950">Permintaan Berhasil Terkirim</h2>
          <p className="mt-1 text-xs text-emerald-700">
            {method === "supervisor"
              ? "Hubungi Supervisor atau Admin outlet untuk mereset kata sandi akun Anda melalui menu Kelola Staff."
              : "Jika email terdaftar, tautan reset kata sandi telah dikirim (cek Mailpit di dev lokal)."}
          </p>
          <Link
            href="/auth/login"
            className="mt-4 inline-block text-xs font-medium text-emerald-950 underline underline-offset-2"
          >
            Kembali ke Masuk POS
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setMethod("email");
              }}
              className={cn(
                "flex w-full cursor-pointer items-start justify-between rounded-xl p-4 text-left transition-all",
                method === "email"
                  ? "border-specular-status bg-[#F0F6FE] shadow-sm [--specular-color:#2563EB]"
                  : "border-specular-neutral bg-white hover:bg-zinc-50/60",
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                    method === "email" ? "bg-[#09090B] text-white" : "bg-zinc-100 text-zinc-500",
                  )}
                >
                  <Mail className="size-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#09090B]">
                    Kirim Link ke Email Terdaftar
                  </p>
                  <p className="mt-0.5 text-xs text-[#71717A]">
                    Tautan pemulihan kata sandi akan dikirim ke email terdaftar.
                  </p>
                </div>
              </div>
              {method === "email" && (
                <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#09090B] text-white">
                  <Check className="size-3 stroke-[2.5]" />
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setMethod("supervisor");
              }}
              className={cn(
                "flex w-full cursor-pointer items-start justify-between rounded-xl p-4 text-left transition-all",
                method === "supervisor"
                  ? "border-specular-status bg-[#F0F6FE] shadow-sm [--specular-color:#2563EB]"
                  : "border-specular-neutral bg-white hover:bg-zinc-50/60",
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                    method === "supervisor"
                      ? "bg-[#09090B] text-white"
                      : "bg-zinc-100 text-zinc-500",
                  )}
                >
                  <ShieldCheck className="size-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#09090B]">Bantuan Supervisor / Admin</p>
                  <p className="mt-0.5 text-xs text-[#71717A]">
                    Minta supervisor/admin outlet mengatur ulang akses lewat panel staff.
                  </p>
                </div>
              </div>
              {method === "supervisor" && (
                <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#09090B] text-white">
                  <Check className="size-3 stroke-[2.5]" />
                </div>
              )}
            </button>
          </div>

          {method === "email" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="recovery-email" className="text-xs font-medium text-[#09090B]">
                Alamat Email Akun
              </Label>
              <Input
                id="recovery-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@jameja.test"
                className="h-10 rounded-lg border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-sm"
                required
              />
            </div>
          )}

          <div className="mt-2 flex flex-col gap-2.5">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="border-specular-primary h-10 w-full cursor-pointer rounded-lg bg-[#09090B] text-sm font-semibold text-white hover:bg-[#09090B]/90"
            >
              {isSubmitting ? "Memproses..." : "Lanjutkan Pemulihan"}
            </Button>
            <p className="text-center text-sm">
              <Link
                href="/auth/login"
                className="text-xs text-[#71717A] underline-offset-2 hover:text-[#09090B] hover:underline"
              >
                Batal &amp; Kembali ke Masuk
              </Link>
            </p>
          </div>
        </form>
      )}
    </>
  );
}
