"use client";

import * as React from "react";
import { Delete, RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";

export interface PinPadProps {
  value: string;
  onChange: (nextValue: string) => void;
  length?: number;
  onComplete?: (pin: string) => void;
  error?: string;
  disabled?: boolean;
  className?: string;
}

const KEYPAD_DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

/**
 * Shared 0-9 + clear/backspace PIN keypad with dot indicators.
 */
export function PinPad({
  value,
  onChange,
  length = 6,
  onComplete,
  error,
  disabled = false,
  className,
}: PinPadProps) {
  const handleDigit = (digit: string) => {
    if (disabled || value.length >= length) return;
    const next = `${value}${digit}`;
    onChange(next);
    if (next.length === length) {
      onComplete?.(next);
    }
  };

  const handleBackspace = () => {
    if (disabled || value.length === 0) return;
    onChange(value.slice(0, -1));
  };

  const handleClear = () => {
    if (disabled || value.length === 0) return;
    onChange("");
  };

  return (
    <div className={cn("flex w-full max-w-[280px] flex-col items-center gap-4", className)}>
      {/* PIN Dot Indicators */}
      <div
        className="flex items-center justify-center gap-3"
        aria-label={`PIN ${value.length} dari ${length} digit`}
      >
        {Array.from({ length }).map((_, idx) => {
          const isFilled = idx < value.length;
          return (
            <span
              key={idx}
              className={cn(
                "size-3 rounded-full transition-all",
                error
                  ? "border-urgent-solid bg-destructive/15"
                  : isFilled
                    ? "bg-primary shadow-2xs"
                    : "border-specular-neutral bg-white dark:bg-card",
              )}
            />
          );
        })}
      </div>

      {error ? (
        <p role="alert" className="text-center text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}

      {/* 3x4 Keypad Grid */}
      <div className="grid w-full grid-cols-3 gap-2.5">
        {KEYPAD_DIGITS.map((digit) => (
          <button
            key={digit}
            type="button"
            disabled={disabled || value.length >= length}
            onClick={() => handleDigit(digit)}
            className="border-specular-neutral flex h-12 items-center justify-center rounded-xl bg-white font-mono text-lg font-semibold text-foreground tabular-nums shadow-2xs transition-all hover:bg-zinc-50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95 disabled:pointer-events-none disabled:opacity-50 dark:bg-card dark:hover:bg-zinc-800"
          >
            {digit}
          </button>
        ))}

        <button
          type="button"
          disabled={disabled || value.length === 0}
          onClick={handleClear}
          aria-label="Hapus semua PIN"
          className="border-specular-neutral flex h-12 items-center justify-center rounded-xl bg-zinc-50 text-xs font-semibold text-muted-foreground shadow-2xs transition-all hover:bg-zinc-100 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95 disabled:pointer-events-none disabled:opacity-50 dark:bg-muted dark:hover:bg-zinc-800"
        >
          <RotateCcw className="size-4" />
        </button>

        <button
          type="button"
          disabled={disabled || value.length >= length}
          onClick={() => handleDigit("0")}
          className="border-specular-neutral flex h-12 items-center justify-center rounded-xl bg-white font-mono text-lg font-semibold text-foreground tabular-nums shadow-2xs transition-all hover:bg-zinc-50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95 disabled:pointer-events-none disabled:opacity-50 dark:bg-card dark:hover:bg-zinc-800"
        >
          0
        </button>

        <button
          type="button"
          disabled={disabled || value.length === 0}
          onClick={handleBackspace}
          aria-label="Hapus satu digit PIN"
          className="border-specular-neutral flex h-12 items-center justify-center rounded-xl bg-zinc-50 text-muted-foreground shadow-2xs transition-all hover:bg-zinc-100 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95 disabled:pointer-events-none disabled:opacity-50 dark:bg-muted dark:hover:bg-zinc-800"
        >
          <Delete className="size-4.5" />
        </button>
      </div>
    </div>
  );
}
