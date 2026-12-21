"use client";

import { useEffect, useRef } from "react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";

import { PaymentSuccessMark } from "@/components/shared/payment-success-mark";
import { useCustomerStore } from "@/features/customer/store/customer-store";

export interface QrPaidTransitionOverlayProps {
  isVisible: boolean;
  amountRp: number;
  redirectHref: string;
  redirectDelayMs?: number;
  subtitle?: string;
}

/**
 * Full-screen transition shown when a customer QR payment settles in real time:
 * plays the single sonar checkmark animation, marks local state paid, and
 * auto-navigates to the receipt page (tap anywhere to skip wait).
 */
export function QrPaidTransitionOverlay({
  isVisible,
  amountRp,
  redirectHref,
  redirectDelayMs = 1750,
  subtitle,
}: QrPaidTransitionOverlayProps) {
  const router = useRouter();
  const markAsPaid = useCustomerStore((s) => s.markAsPaid);
  const setActivePaymentId = useCustomerStore((s) => s.setActivePaymentId);
  const didStartRef = useRef(false);

  useEffect(() => {
    if (!isVisible) return;
    if (!didStartRef.current) {
      didStartRef.current = true;
      markAsPaid();
      setActivePaymentId(null);
    }

    const timer = window.setTimeout(() => {
      router.replace(redirectHref as Route);
    }, redirectDelayMs);

    return () => window.clearTimeout(timer);
  }, [isVisible, markAsPaid, setActivePaymentId, redirectDelayMs, redirectHref, router]);

  const description =
    subtitle ??
    (amountRp > 0
      ? `Pembayaran sebesar Rp ${amountRp.toLocaleString("id-ID")} sudah diterima lunas`
      : "Tagihan meja Anda sudah diterima lunas");

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          role="status"
          aria-live="polite"
          onClick={() => router.replace(redirectHref as Route)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-white/96 px-6 text-center backdrop-blur-sm"
        >
          <PaymentSuccessMark size="lg" />

          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 text-[22px] font-semibold tracking-tight text-[#09090B]"
          >
            Pembayaran Berhasil
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-1.5 max-w-[290px] text-[13.5px] leading-relaxed text-[#52525B]"
          >
            {description}
          </motion.p>

          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.5 }}
            className="mt-6 text-[12px] font-medium text-[#A1A1AA]"
          >
            Membuka tanda terima...
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
