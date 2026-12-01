import type { CSSProperties, ReactNode } from "react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export interface StatKpiCardProps {
  /** Metric label */
  label: string;
  /** Primary metric value (rendered with tabular-nums) */
  value: ReactNode;
  /** Optional subtitle or comparison context */
  hint?: string;
  /** Optional delta badge text (e.g. "+12.4%") */
  delta?: string;
  /** Delta polarity for status specular styling */
  deltaTone?: "positive" | "negative" | "neutral";
  /** Optional leading/trailing icon */
  icon?: ReactNode;
  className?: string;
}

const DELTA_STYLES: Record<
  NonNullable<StatKpiCardProps["deltaTone"]>,
  { className: string; color: string }
> = {
  positive: {
    className:
      "border-specular-status bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
    color: "#10B981",
  },
  negative: {
    className:
      "border-specular-status bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300",
    color: "#F43F5E",
  },
  neutral: {
    className:
      "border-specular-neutral bg-[#F4F4F5] text-[#52525B] dark:bg-zinc-800 dark:text-zinc-300",
    color: "",
  },
};

/**
 * KPI metric card wrapping `@/components/ui/card` with `tabular-nums` value, optional delta badge, and icon.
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
  const deltaStyle = DELTA_STYLES[deltaTone];

  return (
    <Card className={cn("bg-gray-1 00 py-0 inset-shadow-[0_0_24px_#FFFFFF]", className)}>
      <CardContent className="flex items-start justify-between gap-3 p-4">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-[12px] font-medium text-[#71717A] dark:text-zinc-400">{label}</span>
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-[22px] leading-tight font-bold tracking-tight text-[#09090B] tabular-nums dark:text-zinc-100">
              {value}
            </span>
            {delta && (
              <Badge
                variant="outline"
                style={
                  deltaStyle.color
                    ? ({ "--specular-color": deltaStyle.color } as CSSProperties)
                    : undefined
                }
                className={cn(
                  "h-5 px-2 text-[10.5px] font-semibold tabular-nums",
                  deltaStyle.className,
                )}
              >
                {delta}
              </Badge>
            )}
          </div>
          {hint && <span className="text-[11.5px] text-[#71717A] dark:text-zinc-400">{hint}</span>}
        </div>

        {icon && (
          <div className="border-specular-neutral flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F8FA] text-[#09090B] dark:bg-zinc-800 dark:text-zinc-100">
            {icon}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
