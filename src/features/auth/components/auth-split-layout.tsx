"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

export interface AuthSplitLayoutProps {
  children: ReactNode;
  footerLeft?: string;
  footerRight?: string;
}

/**
 * Shared 2-column split layout for staff auth pages with restrained editorial branding and motion.
 */
export function AuthSplitLayout({
  children,
  footerLeft = "Terkendala? Hubungi Supervisor",
  footerRight = "JaMeja POS",
}: AuthSplitLayoutProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="grid min-h-dvh w-full bg-zinc-950 lg:grid-cols-[1.15fr_1fr]">
      {/* ── Sisi Kiri: Atmospheric Photo + Editorial Typography ────── */}
      <div className="relative hidden h-full w-full overflow-hidden bg-zinc-950 lg:flex lg:flex-col lg:justify-end">
        <motion.div
          initial={shouldReduceMotion ? false : { scale: 1.06, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Image
            src="/images/auth/bg-login.png"
            alt="Suasana restoran JaMeja"
            fill
            priority
            className="object-cover"
            sizes="55vw"
          />
        </motion.div>

        <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/32 to-black/10" />

        {/* Bottom Asymmetric Editorial Band */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full px-12 pb-12 xl:px-14 xl:pb-14"
        >
          <div className="grid grid-cols-[1.25fr_1fr] items-end gap-10">
            <h2 className="text-[clamp(2.35rem,3.4vw,3.35rem)] leading-[1.03] font-medium tracking-[-0.042em] text-white">
              Satu meja,
              <br />
              <span className="font-light text-white/55">satu tagihan.</span>
            </h2>

            <p className="max-w-[270px] pb-1 text-[13px] leading-[1.65] font-normal text-white/65">
              Pesanan QR pelanggan, kasir, pelayan, dapur, dan bar bergerak selaras dalam satu sesi
              tanpa jeda.
            </p>
          </div>
        </motion.div>
      </div>

      {/* ── Sisi Kanan: Form Card ──────────────────────────────────── */}
      <div className="relative z-10 flex min-h-dvh w-full flex-col justify-between bg-white px-8 py-10 shadow-2xl sm:px-12 sm:py-12 lg:rounded-l-[24px] lg:px-16">
        {/* Mobile header image */}
        <div className="relative mb-6 h-36 w-full overflow-hidden rounded-xl bg-zinc-900 lg:hidden">
          <Image
            src="/images/auth/bg-login.png"
            alt="Suasana restoran JaMeja"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        </div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex w-full max-w-[388px] flex-1 flex-col justify-center"
        >
          {children}
        </motion.div>

        {/* Footer */}
        <div className="mt-8 flex items-center justify-between text-xs text-[#71717A]">
          <span>{footerLeft}</span>
          <span>{footerRight}</span>
        </div>
      </div>
    </div>
  );
}
