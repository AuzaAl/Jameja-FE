"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Mail, Check } from "lucide-react";
import { cn } from "cn";

export default function LupaPasswordPage() {
  const [method, setMethod] = useState<"supervisor" | "email">("supervisor");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit() {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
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

          {/* Title */}
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">
              Pemulihan Akses Kasir
            </h1>
            <p className="mt-1 text-[13px] font-normal text-[#71717A]">
              Pilih cara pemulihan untuk membuka akses terminal ini.
            </p>
          </div>

          {submitted ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-center">
              <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <Check className="size-5 stroke-[2.5]" />
              </div>
              <h2 className="text-sm font-semibold text-emerald-950">
                Permintaan Berhasil Terkirim
              </h2>
              <p className="mt-1 text-xs text-emerald-700">
                {method === "supervisor"
                  ? "Notifikasi otorisasi telah dikirim ke perangkat Supervisor aktif."
                  : "Tautan reset kata sandi telah dikirim ke alamat email kasir terdaftar."}
              </p>
              <Link
                href="/auth/login"
                className="mt-4 inline-block text-xs font-medium text-emerald-950 underline underline-offset-2"
              >
                Kembali ke Masuk Kasir
              </Link>
            </div>
          ) : (
            <>
              {/* Options Box */}
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => setMethod("supervisor")}
                  className={cn(
                    "flex w-full items-start justify-between rounded-xl border p-4 text-left transition-all",
                    method === "supervisor"
                      ? "border-[#92BAEF] bg-[#F0F6FE] shadow-sm"
                      : "border-[#E4E4E7] bg-white hover:border-zinc-300 hover:bg-zinc-50/60",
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
                      <p className="text-sm font-semibold text-[#09090B]">Otorisasi Supervisor</p>
                      <p className="mt-0.5 text-xs text-[#71717A]">
                        Minta supervisor outlet untuk membuka akses terminal langsung.
                      </p>
                    </div>
                  </div>
                  {method === "supervisor" && (
                    <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#09090B] text-white">
                      <Check className="size-3 stroke-[2.5]" />
                    </div>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setMethod("email")}
                  className={cn(
                    "flex w-full items-start justify-between rounded-xl border p-4 text-left transition-all",
                    method === "email"
                      ? "border-[#92BAEF] bg-[#F0F6FE] shadow-sm"
                      : "border-[#E4E4E7] bg-white hover:border-zinc-300 hover:bg-zinc-50/60",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                        method === "email"
                          ? "bg-[#09090B] text-white"
                          : "bg-zinc-100 text-zinc-500",
                      )}
                    >
                      <Mail className="size-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#09090B]">
                        Kirim Link ke Email Kasir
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
              </div>

              {/* Actions */}
              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="h-10 w-full rounded-lg bg-[#09090B] text-sm font-semibold text-white transition-colors hover:bg-[#09090B]/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? "Memproses..." : "Lanjutkan Pemulihan"}
                </button>
                <p className="text-center text-sm">
                  <Link
                    href="/auth/login"
                    className="text-xs text-[#71717A] underline-offset-2 hover:text-[#09090B] hover:underline"
                  >
                    Batal &amp; Kembali ke Masuk
                  </Link>
                </p>
              </div>
            </>
          )}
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
