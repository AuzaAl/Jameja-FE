"use client";

import Image from "next/image";
import Link from "next/link";

export function Error410MobileQrView() {
  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-between bg-white px-4 font-sans antialiased select-none">
      {/* Error Hero Area (388x783) */}
      <div className="flex w-full max-w-[390px] flex-1 flex-col items-center justify-center gap-6 py-6">
        {/* Cat Illustration 410 (320x240) */}
        <div className="relative flex h-[240px] w-full max-w-[320px] items-center justify-center">
          <Image
            src="/images/410-cat-illustration.jpg"
            alt="410 - Sesi Meja Ditutup"
            width={320}
            height={240}
            priority
            className="pointer-events-none h-full w-full object-contain select-none"
          />
        </div>

        {/* Copy Block (326x71) */}
        <div className="flex max-w-[326px] flex-col items-center gap-2.5 text-center">
          <h1 className="text-[22px] leading-tight font-semibold tracking-tight text-[#09090B]">
            Sesi meja sudah ditutup
          </h1>
          <p className="text-[14px] leading-relaxed font-normal text-[#52525B]">
            Terima kasih sudah berkunjung! Scan ulang QR di meja jika ingin memulai pesanan baru.
          </p>
        </div>

        {/* CTA Row (340x45) */}
        <div className="mt-2 flex w-full max-w-[340px] items-center justify-center">
          {/* Primary CTA · Scan Ulang QR */}
          <Link
            href="/qr"
            className="border-specular-primary flex h-[45px] w-full cursor-pointer items-center justify-center rounded-[12px] px-6 text-center text-[14px] font-semibold text-white shadow-xs transition-opacity hover:opacity-90 active:scale-98"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            Scan Ulang QR
          </Link>
        </div>
      </div>

      {/* Footer (388x59) */}
      <footer className="flex min-h-[59px] w-full items-center justify-center border-t border-zinc-100/80 px-6 py-5">
        <p className="text-center text-[12px] font-normal text-[#71717A]">
          JaMeja · Butuh bantuan? Hubungi Kasir
        </p>
      </footer>
    </div>
  );
}
