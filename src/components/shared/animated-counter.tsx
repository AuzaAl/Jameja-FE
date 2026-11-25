"use client";

import { useEffect, useMemo, useRef } from "react";
import { cn } from "cn";

interface ParsedMetric {
  prefix: string;
  suffix: string;
  target: number;
  decimals: number;
  locale: "en-US" | "id-ID";
}

/**
 * Parse a formatted currency or numeric string (e.g. "$342,323.44", "Rp 84.520.000", "1.482")
 * into its numeric target and formatting metadata so it can be animated from 0.
 */
export function parseMetricValue(raw: string | number): ParsedMetric | null {
  if (typeof raw === "number") {
    if (!Number.isFinite(raw)) return null;
    return {
      prefix: "",
      suffix: "",
      target: raw,
      decimals: Number.isInteger(raw) ? 0 : 2,
      locale: "id-ID",
    };
  }

  const trimmed = raw.trim();
  const match = trimmed.match(/^([^\d-]*)(-?[\d.,]+)(.*)$/);
  if (!match) return null;

  const [, prefix, numStr, suffix] = match;
  const isUsdLike = prefix.includes("$") || /\.\d{1,2}$/.test(numStr);

  if (isUsdLike) {
    const normalized = numStr.replace(/,/g, "");
    const target = Number.parseFloat(normalized);
    if (!Number.isFinite(target)) return null;
    const decimalPart = normalized.split(".")[1];
    return {
      prefix,
      suffix,
      target,
      decimals: decimalPart ? decimalPart.length : 0,
      locale: "en-US",
    };
  }

  // Indonesian / dot-grouped format (e.g. "Rp 84.520.000" or "1.482")
  const normalized = numStr.replace(/\./g, "").replace(",", ".");
  const target = Number.parseFloat(normalized);
  if (!Number.isFinite(target)) return null;
  const decimalPart = normalized.split(".")[1];
  return {
    prefix,
    suffix,
    target,
    decimals: decimalPart ? decimalPart.length : 0,
    locale: "id-ID",
  };
}

export function formatMetricNumber(val: number, parsed: ParsedMetric): string {
  const formatted = val.toLocaleString(parsed.locale, {
    minimumFractionDigits: parsed.decimals,
    maximumFractionDigits: parsed.decimals,
  });
  return `${parsed.prefix}${formatted}${parsed.suffix}`;
}

interface AnimatedCounterProps {
  value: string | number;
  durationMs?: number;
  className?: string;
}

export function AnimatedCounter({ value, durationMs = 1100, className }: AnimatedCounterProps) {
  const parsed = useMemo(() => parseMetricValue(value), [value]);
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = spanRef.current;
    if (!el || !parsed) return;

    if (durationMs <= 0) {
      el.textContent = formatMetricNumber(parsed.target, parsed);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();
    el.textContent = formatMetricNumber(0, parsed);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, Math.max(0, elapsed / durationMs));
      // Smooth ease-out-quart curve so the counting motion is clearly visible
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = parsed.target * eased;

      el.textContent = formatMetricNumber(progress >= 1 ? parsed.target : current, parsed);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [parsed, durationMs]);

  return (
    <span ref={spanRef} className={cn("tabular-nums", className)}>
      {parsed ? formatMetricNumber(0, parsed) : String(value)}
    </span>
  );
}
