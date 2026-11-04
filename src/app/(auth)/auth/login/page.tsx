import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";

import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk POS",
  description: "Masuk ke sistem JaMeja POS untuk seluruh staf operasional dan manajemen restoran.",
};

export default function LoginPage() {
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
        {/* Overlay hitam */}
        <div className="absolute inset-0 bg-black/50" />
        {/* Overlay gradient bawah */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
      </div>

      {/* ── Sisi Kanan: Form Card ──────────────────────────────────── */}
      <div className="relative z-10 flex min-h-dvh w-full flex-col justify-between bg-white px-8 py-10 shadow-2xl sm:px-12 sm:py-12 lg:rounded-l-[24px] lg:px-16">
        {/* Mobile: placeholder image (hanya tampil di bawah lg) */}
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
            <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">Masuk POS</h1>
            <p className="mt-1 text-[13px] font-normal text-[#71717A]">
              Pilih metode masuk untuk mengakses sistem operasional.
            </p>
          </div>

          {/* Form */}
          <Suspense
            fallback={
              <div className="flex h-64 w-full items-center justify-center text-xs text-muted-foreground">
                Memuat formulir...
              </div>
            }
          >
            <LoginForm />
          </Suspense>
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
