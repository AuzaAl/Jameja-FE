"use client";

import Image from "next/image";
import Link from "next/link";

import { useRoleHomeRoute } from "./use-role-home";

export function Error403DesktopView() {
  const homeHref = useRoleHomeRoute();

  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-between bg-white px-4 font-sans antialiased select-none">
      {/* Error Hero Area */}
      <div className="flex w-full max-w-[1318px] flex-1 flex-col items-center justify-center gap-7 py-8">
        {/* Cat Illustration (480x360) */}
        <div className="relative flex h-[280px] w-full max-w-[480px] items-center justify-center sm:h-[340px] md:h-[360px]">
          <Image
            src="/images/403-cat-illustration.jpg"
            alt="403 - Dapur ini khusus peran tertentu"
            width={480}
            height={360}
            priority
            className="pointer-events-none h-full w-full object-contain select-none"
          />
        </div>

        {/* Copy Block */}
        <div className="flex max-w-[480px] flex-col items-center gap-2.5 text-center">
          <h1 className="text-[24px] leading-tight font-semibold tracking-tight text-[#09090B] sm:text-[28px]">
            Dapur ini khusus peran tertentu
          </h1>
          <p className="text-[14px] leading-relaxed font-normal text-[#52525B] sm:text-[15px]">
            Akun Anda tidak memiliki izin untuk membuka halaman ini. Hubungi Manager outlet jika
            membutuhkan akses.
          </p>
        </div>

        {/* CTA Row (Single Centered Button: Kembali ke Beranda) */}
        <div className="mt-1 flex w-full max-w-[400px] items-center justify-center">
          <Link
            href={homeHref}
            className="border-specular-primary flex h-[41px] min-w-[182px] cursor-pointer items-center justify-center rounded-[12px] px-6 text-center text-[14px] font-semibold text-white shadow-xs transition-opacity hover:opacity-90 active:scale-98"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="flex min-h-[59px] w-full items-center justify-center border-t border-zinc-100/80 px-6 py-5">
        <p className="text-center text-[12px] font-normal text-[#71717A]">
          JaMeja POS &amp; QR Table Ordering · Butuh bantuan? Hubungi Kasir atau Support.
        </p>
      </footer>
    </div>
  );
}
