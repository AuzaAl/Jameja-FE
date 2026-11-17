"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function Error404DesktopView() {
  const router = useRouter();

  const handleGoBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/admin");
    }
  };

  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-between bg-white px-4 font-sans antialiased select-none">
      {/* Error Hero Area */}
      <div className="flex w-full max-w-[1318px] flex-1 flex-col items-center justify-center gap-7 py-8">
        {/* Cat Illustration (480x360) */}
        <div className="relative flex h-[280px] w-full max-w-[480px] items-center justify-center sm:h-[340px] md:h-[360px]">
          <Image
            src="/images/404-cat-illustration.jpg"
            alt="404 - Mangkuknya kosong..."
            width={480}
            height={360}
            priority
            className="pointer-events-none h-full w-full object-contain select-none"
          />
        </div>

        {/* Copy Block */}
        <div className="flex max-w-[480px] flex-col items-center gap-2.5 text-center">
          <h1 className="text-[24px] leading-tight font-semibold tracking-tight text-[#09090B] sm:text-[28px]">
            Ups, mangkuknya kosong...
          </h1>
          <p className="text-[14px] leading-relaxed font-normal text-[#52525B] sm:text-[15px]">
            Halaman atau data yang Anda cari sudah dipindahkan, dihapus, atau alamat URL tidak
            tersedia.
          </p>
        </div>

        {/* CTA Row */}
        <div className="mt-1 flex w-full max-w-[400px] flex-col items-center justify-center gap-3 sm:flex-row">
          {/* Primary CTA · Kembali ke Dashboard */}
          <Link
            href="/admin"
            className="flex h-[41px] w-full cursor-pointer items-center justify-center rounded-[12px] px-6 text-center text-[14px] font-semibold text-white shadow-xs transition-opacity hover:opacity-90 active:scale-98 sm:w-[200px]"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            Kembali ke Dashboard
          </Link>

          {/* Secondary CTA · Halaman Sebelumnya */}
          <button
            type="button"
            onClick={handleGoBack}
            className="flex h-[43px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-white px-5 text-center text-[14px] font-medium text-[#09090B] transition-all hover:bg-zinc-50 active:scale-98 sm:w-[188px]"
            style={{
              border: "1px solid transparent",
              backgroundImage:
                "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            Halaman Sebelumnya
          </button>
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
