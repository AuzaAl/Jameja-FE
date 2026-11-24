"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";

import { cn } from "@/lib/utils";

export interface QuantityStepperProps {
  value: number;
  onChange: (nextValue: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
  decrementLabel?: string;
  incrementLabel?: string;
}

/**
 * Capsule `- 1 +` quantity stepper with `tabular-nums` and `.border-specular-neutral`.
 */
export function QuantityStepper({
  value,
  onChange,
  min = 0,
  max,
  size = "md",
  disabled = false,
  className,
  decrementLabel = "Kurangi jumlah",
  incrementLabel = "Tambah jumlah",
}: QuantityStepperProps) {
  const canDecrement = !disabled && value > min;
  const canIncrement = !disabled && (typeof max === "number" ? value < max : true);

  return (
    <div
      className={cn(
        "border-specular-neutral inline-flex shrink-0 items-center rounded-full bg-[#F4F4F5] dark:bg-muted",
        size === "sm" ? "h-7 gap-2 px-2" : "h-8.5 gap-2.5 px-2.5",
        disabled && "opacity-50",
        className,
      )}
    >
      <button
        type="button"
        disabled={!canDecrement}
        onClick={() => canDecrement && onChange(value - 1)}
        aria-label={decrementLabel}
        className={cn(
          "flex items-center justify-center rounded-full text-foreground transition-colors hover:bg-background/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-90 disabled:pointer-events-none disabled:opacity-40",
          size === "sm" ? "size-5" : "size-6",
        )}
      >
        <Minus className={size === "sm" ? "size-3" : "size-3.5"} />
      </button>

      <span
        className={cn(
          "min-w-4 text-center font-mono font-semibold text-foreground tabular-nums select-none",
          size === "sm" ? "text-xs" : "text-[13px]",
        )}
      >
        {value}
      </span>

      <button
        type="button"
        disabled={!canIncrement}
        onClick={() => canIncrement && onChange(value + 1)}
        aria-label={incrementLabel}
        className={cn(
          "flex items-center justify-center rounded-full text-foreground transition-colors hover:bg-background/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-90 disabled:pointer-events-none disabled:opacity-40",
          size === "sm" ? "size-5" : "size-6",
        )}
      >
        <Plus className={size === "sm" ? "size-3" : "size-3.5"} />
      </button>
    </div>
  );
}
