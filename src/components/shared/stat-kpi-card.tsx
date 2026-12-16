import type { ReactNode } from "react";
import { cn } from "cn";
import { Card, CardContent } from "@/components/ui/card";

export interface StatKpiCardProps {
  /** Metric label */
  label: string;
  /** Primary metric value (rendered with tabular-nums) */
  value: ReactNode;
  /** Optional subtitle or comparison context */
  hint?: string;
  /** Optional delta / context text */
  delta?: string;
  /** Delta polarity */
  deltaTone?: "positive" | "negative" | "neutral";
  /** Optional leading/trailing icon */
  icon?: ReactNode;
  className?: string;
}

const DELTA_TEXT_STYLES: Record<NonNullable<StatKpiCardProps["deltaTone"]>, string> = {
  positive: "text-[#059669] dark:text-emerald-400",
  negative: "text-[#DC2626] dark:text-rose-400",
  neutral: "text-[#71717A] dark:text-zinc-400",
};

/**
 * Clean KPI metric card with tabular-nums value, subtle text delta, and monochrome icon.
 */
export function StatKpiCard({
  label,
  value,
  hint,
  delta,
  deltaTone = "neutral",
  icon,
  className,
}: StatKpiCardProps) {
  return (
    <Card className={cn("bg-white py-0 shadow-2xs dark:bg-zinc-900", className)}>
      <CardContent className="flex items-start justify-between gap-3 p-4">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-[12px] font-medium text-[#71717A] dark:text-zinc-400">{label}</span>
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-[22px] leading-tight font-bold tracking-tight text-[#09090B] tabular-nums dark:text-zinc-100">
              {value}
            </span>
            {delta && (
              <span
                className={cn(
                  "text-[11.5px] font-medium whitespace-nowrap tabular-nums",
                  DELTA_TEXT_STYLES[deltaTone],
                )}
              >
                {delta}
              </span>
            )}
          </div>
          {hint && <span className="text-[11.5px] text-[#71717A] dark:text-zinc-400">{hint}</span>}
        </div>

        {icon && (
          <div className="flex size-9 shrink-0 items-center justify-center text-[#52525B] dark:text-zinc-400">
            {icon}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
