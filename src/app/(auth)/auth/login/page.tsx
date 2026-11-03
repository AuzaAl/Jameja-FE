import { Suspense } from "react";
import type { Metadata } from "next";
import { Image as ImageIcon } from "lucide-react";

import { LoginFormExample } from "@/features/auth/login-form-example";

export const metadata: Metadata = {
  title: "Masuk Kasir",
  description: "Masuk ke terminal POS JaMeja untuk kasir dan staf operasional restoran.",
};

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh w-full lg:grid-cols-[1.15fr_1fr]">
      {/* Sisi Kiri: Placeholder Visual (Full Screen Edge to Edge) */}
      <div className="relative hidden h-full w-full flex-col items-center justify-center border-r border-zinc-200 bg-zinc-100/90 p-8 text-zinc-400 lg:flex dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-500">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-16 items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white/70 shadow-sm dark:border-zinc-700 dark:bg-zinc-800/70">
            <ImageIcon className="size-8 stroke-[1.5] text-zinc-400 dark:text-zinc-500" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Placeholder Gambar Background
            </p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500">
              Area visual POS / Suasana Restoran
            </p>
          </div>
        </div>
      </div>

      {/* Sisi Kanan: Form Masuk Kasir - Full Screen Height */}
      <div className="flex min-h-dvh w-full flex-col justify-between bg-white px-8 py-10 sm:px-12 sm:py-12 lg:px-16 dark:bg-zinc-950">
        {/* Mobile Placeholder (Tampil hanya pada layar mobile portrait) */}
        <div className="relative mb-6 flex h-36 w-full flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50 text-zinc-400 lg:hidden dark:border-zinc-800 dark:bg-zinc-900/40">
          <ImageIcon className="size-6 stroke-[1.5] text-zinc-400" />
          <span className="mt-1.5 text-xs text-zinc-500">Placeholder Gambar</span>
        </div>

        <div className="mx-auto flex w-full max-w-[388px] flex-1 flex-col justify-center">
          {/* Logo Table / JaMeja */}
          <div className="mb-5 flex justify-center">
            <div
              aria-label="JaMeja Logo"
              className="flex size-[52px] items-center justify-center rounded-2xl bg-zinc-900 text-lg font-bold tracking-tight text-white dark:bg-zinc-100 dark:text-zinc-900"
              role="img"
            >
              JM
            </div>
          </div>

          {/* Title & Subtitle */}
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-[#09090B] dark:text-zinc-50">
              Masuk Kasir
            </h1>
            <p className="mt-1 text-[13px] font-normal text-[#71717A] dark:text-zinc-400">
              Pilih metode masuk untuk membuka sesi transaksi.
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
            <LoginFormExample />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
