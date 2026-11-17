"use client";

import { useState } from "react";
import Image from "next/image";

export function Error404MobileQrView() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handlePanggilPelayan = () => {
    setToastMessage("✓ Pelayan telah dipanggil ke meja Anda!");
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleReload = () => {
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  return (
    <div className="relative flex min-h-dvh w-full flex-col items-center justify-between bg-white px-4 font-sans antialiased select-none">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 z-50 animate-in rounded-[10px] border border-zinc-700 bg-[#18181B] px-4 py-2.5 text-[12.5px] font-medium text-white shadow-lg fade-in slide-in-from-top-2">
          {toastMessage}
        </div>
      )}

      {/* Error Hero Area (388x783) */}
      <div className="flex w-full max-w-[390px] flex-1 flex-col items-center justify-center gap-6 py-6">
        {/* Cat Illustration (320x240) */}
        <div className="relative flex h-[240px] w-full max-w-[320px] items-center justify-center">
          <Image
            src="/images/404-cat-illustration.jpg"
            alt="404 - QR Meja Tidak Ditemukan"
            width={320}
            height={240}
            priority
            className="pointer-events-none h-full w-full object-contain select-none"
          />
        </div>

        {/* Copy Block (326x71) */}
        <div className="flex max-w-[326px] flex-col items-center gap-2.5 text-center">
          <h1 className="text-[22px] leading-tight font-semibold tracking-tight text-[#09090B]">
            Ups, QR meja tidak ditemukan
          </h1>
          <p className="text-[14px] leading-relaxed font-normal text-[#52525B]">
            Kode QR sudah kedaluwarsa atau meja sedang tidak aktif. Silakan panggil pelayan.
          </p>
        </div>

        {/* CTA Row (340x104) */}
        <div className="mt-2 flex w-full max-w-[340px] flex-col items-center justify-center gap-3">
          {/* Primary CTA · Panggil Pelayan */}
          <button
            type="button"
            onClick={handlePanggilPelayan}
            className="flex h-[45px] w-full cursor-pointer items-center justify-center rounded-[12px] px-6 text-center text-[14px] font-semibold text-white shadow-xs transition-opacity hover:opacity-90 active:scale-98"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            Panggil Pelayan
          </button>

          {/* Secondary CTA · Muat Ulang Halaman */}
          <button
            type="button"
            onClick={handleReload}
            className="flex h-[47px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-white px-6 text-center text-[14px] font-medium text-[#09090B] transition-all hover:bg-zinc-50 active:scale-98"
            style={{
              border: "1px solid transparent",
              backgroundImage:
                "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            Muat Ulang Halaman
          </button>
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
