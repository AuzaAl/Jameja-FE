"use client";

import Image from "next/image";
import { Loader2 } from "lucide-react";

export function ErrorLoadingView() {
  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-between bg-white px-4 font-sans antialiased select-none">
      <div className="flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5 py-8 text-center">
        <Image
          src="/images/auth/JamejaLogo.png"
          alt="JaMeja Logo"
          width={56}
          height={56}
          priority
          className="size-14"
        />

        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 text-[#09090B]">
            <Loader2 className="size-4 animate-spin" />
            <h1 className="text-[18px] font-semibold tracking-tight">
              Menyinkronkan data outlet...
            </h1>
          </div>
          <p className="max-w-xs text-[13px] leading-relaxed text-[#71717A]">
            Mohon tunggu sebentar, sistem sedang menyiapkan menu, status meja, dan sesi aktif.
          </p>
        </div>
      </div>

      <footer className="flex min-h-[59px] w-full items-center justify-center border-t border-zinc-100/80 px-6 py-5">
        <p className="text-center text-[12px] font-normal text-[#71717A]">
          JaMeja POS &amp; QR Table Ordering
        </p>
      </footer>
    </div>
  );
}
