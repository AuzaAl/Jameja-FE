"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

export interface AuthSplitLayoutProps {
  children: ReactNode;
  footerLeft?: string;
  footerRight?: string;
}

const STATION_PILLS = ["POS Counter", "KDS Kitchen", "BDS Bar", "QR Table"];

/**
 * Shared 2-column split layout for staff auth pages with live operational context and restrained motion.
 */
export function AuthSplitLayout({
  children,
  footerLeft = "Terkendala? Hubungi Supervisor",
  footerRight = "Outlet Sudirman",
}: AuthSplitLayoutProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="grid min-h-dvh w-full bg-zinc-950 lg:grid-cols-[1.15fr_1fr]">
      {/* ── Sisi Kiri: Background Image + Operational Context ──────── */}
      <div className="relative hidden h-full w-full overflow-hidden bg-zinc-950 lg:flex lg:flex-col lg:justify-between lg:p-10">
        <motion.div
          initial={shouldReduceMotion ? false : { scale: 1.05, opacity: 0.85 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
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

        <div className="absolute inset-0 bg-black/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/40" />

        {/* Top Operational Status Pill */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex items-center justify-between"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-xs">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span>{footerRight} · Sinkronisasi Aktif</span>
          </div>
        </motion.div>

        {/* Bottom Operational Context */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-md space-y-4"
        >
          <div className="space-y-2">
            <h2 className="text-2xl leading-tight font-bold tracking-tight text-white">
              1 Meja, 1 Sesi, 1 Tagihan Terpadu
            </h2>
            <p className="text-[13.5px] leading-relaxed text-zinc-300">
              Pesanan QR pelanggan, kasir counter, pelayan, hingga layar dapur &amp; bar terhubung
              real-time dalam satu sesi operasional.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {STATION_PILLS.map((pill) => (
              <span
                key={pill}
                className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-100"
              >
                {pill}
              </span>
            ))}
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
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative z-10 flex h-full items-end p-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-2.5 py-1 text-[11px] font-medium text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {footerRight}
            </span>
          </div>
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
