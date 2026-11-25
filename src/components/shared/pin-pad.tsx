"use client";

import * as React from "react";
import { Delete, RotateCcw } from "lucide-react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

export interface PinPadProps {
  value: string;
  onChange: (nextValue: string) => void;
  length?: number;
  onComplete?: (pin: string) => void;
  onSubmit?: () => void;
  error?: string;
  disabled?: boolean;
  className?: string;
}

const KEYPAD_DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

/**
 * Shared 0-9 + clear/backspace PIN keypad with keyboard support, tactile press, and error shake.
 */
export function PinPad({
  value,
  onChange,
  length = 6,
  onComplete,
  onSubmit,
  error,
  disabled = false,
  className,
}: PinPadProps) {
  const handleDigit = React.useCallback(
    (digit: string) => {
      if (disabled || value.length >= length) return;
      const next = `${value}${digit}`;
      onChange(next);
      if (next.length === length) {
        onComplete?.(next);
      }
    },
    [disabled, length, onChange, onComplete, value],
  );

  const handleBackspace = React.useCallback(() => {
    if (disabled || value.length === 0) return;
    onChange(value.slice(0, -1));
  }, [disabled, onChange, value]);

  const handleClear = React.useCallback(() => {
    if (disabled || value.length === 0) return;
    onChange("");
  }, [disabled, onChange, value]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (disabled) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === "Escape") {
        e.preventDefault();
        handleClear();
      } else if (e.key === "Enter" && value.length >= 4) {
        e.preventDefault();
        onSubmit?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [disabled, handleBackspace, handleClear, handleDigit, onSubmit, value.length]);

  return (
    <div className={cn("flex w-full max-w-[280px] flex-col items-center gap-4", className)}>
      {/* PIN Dot Indicators with shake on error */}
      <motion.div
        animate={error ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.32, ease: "easeOut" }}
        className="flex items-center justify-center gap-3"
        aria-label={`PIN ${value.length} dari ${length} digit`}
      >
        {Array.from({ length }).map((_, idx) => {
          const isFilled = idx < value.length;
          return (
            <motion.span
              key={idx}
              animate={{ scale: isFilled ? 1.15 : 1 }}
              transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "size-3 rounded-full transition-colors",
                error
                  ? "border-urgent-solid bg-destructive/15"
                  : isFilled
                    ? "bg-[#09090B] shadow-2xs"
                    : "border border-[#D4D4D8] bg-white dark:bg-card",
              )}
            />
          );
        })}
      </motion.div>

      {error ? (
        <p role="alert" className="text-center text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}

      {/* 3x4 Keypad Grid */}
      <div className="grid w-full grid-cols-3 gap-2.5">
        {KEYPAD_DIGITS.map((digit) => (
          <motion.button
            key={digit}
            type="button"
            whileTap={{ scale: 0.94 }}
            disabled={disabled || value.length >= length}
            onClick={() => handleDigit(digit)}
            className="flex h-12 cursor-pointer items-center justify-center rounded-xl border border-[#E4E4E7] bg-white font-mono text-lg font-semibold text-[#09090B] tabular-nums shadow-2xs transition-colors hover:border-[#D4D4D8] hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#09090B]/20 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
          >
            {digit}
          </motion.button>
        ))}

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          disabled={disabled || value.length === 0}
          onClick={handleClear}
          aria-label="Hapus semua PIN"
          className="flex h-12 cursor-pointer items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] text-xs font-semibold text-[#71717A] shadow-2xs transition-colors hover:bg-zinc-200/70 hover:text-[#09090B] focus-visible:ring-2 focus-visible:ring-[#09090B]/20 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
        >
          <RotateCcw className="size-4" />
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          disabled={disabled || value.length >= length}
          onClick={() => handleDigit("0")}
          className="flex h-12 cursor-pointer items-center justify-center rounded-xl border border-[#E4E4E7] bg-white font-mono text-lg font-semibold text-[#09090B] tabular-nums shadow-2xs transition-colors hover:border-[#D4D4D8] hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#09090B]/20 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
        >
          0
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          disabled={disabled || value.length === 0}
          onClick={handleBackspace}
          aria-label="Hapus satu digit PIN"
          className="flex h-12 cursor-pointer items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] text-[#71717A] shadow-2xs transition-colors hover:bg-zinc-200/70 hover:text-[#09090B] focus-visible:ring-2 focus-visible:ring-[#09090B]/20 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
        >
          <Delete className="size-4.5" />
        </motion.button>
      </div>
    </div>
  );
}
