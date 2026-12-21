"use client";

import { motion, useReducedMotion } from "motion/react";

export interface PaymentSuccessMarkProps {
  size?: "md" | "lg";
  className?: string;
}

/**
 * Animated payment-settled emblem: subtle scale-up overshoot, a single emerald
 * sonar pulse ring, and a smooth SVG checkmark stroke draw.
 */
export function PaymentSuccessMark({ size = "lg", className = "" }: PaymentSuccessMarkProps) {
  const prefersReducedMotion = useReducedMotion();
  const dimClass = size === "lg" ? "size-[76px]" : "size-[60px]";
  const iconClass = size === "lg" ? "size-9" : "size-7";

  return (
    <div
      className={`relative flex items-center justify-center ${dimClass} ${className}`}
      aria-hidden="true"
    >
      {!prefersReducedMotion && (
        <motion.span
          className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#10B981]/70 bg-[#10B981]/15"
          initial={{ scale: 0.9, opacity: 0.75 }}
          animate={{ scale: 1.95, opacity: 0 }}
          transition={{ duration: 0.85, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        />
      )}

      <motion.div
        className={`relative flex items-center justify-center rounded-full bg-[#059669] text-white shadow-[0_10px_28px_rgba(5,150,105,0.28)] ${dimClass}`}
        initial={prefersReducedMotion ? false : { scale: 0.72, opacity: 0 }}
        animate={{ scale: prefersReducedMotion ? 1 : [0.72, 1.12, 1], opacity: 1 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : {
                duration: 0.52,
                times: [0, 0.58, 1],
                ease: [0.22, 1, 0.36, 1],
              }
        }
      >
        <svg viewBox="0 0 52 52" fill="none" className={iconClass} stroke="currentColor">
          <motion.path
            d="M14 27.5L22.5 36L38.5 18"
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.4, delay: 0.16, ease: [0.22, 1, 0.36, 1] }
            }
          />
        </svg>
      </motion.div>
    </div>
  );
}
