import type { CSSProperties, ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Clock, Info, WifiOff, XCircle } from "lucide-react";
import { cn } from "cn";

export type StatusFeedbackVariant =
  "error" | "expired" | "offline" | "success" | "failed" | "neutral";

export interface StatusFeedbackViewProps {
  variant?: StatusFeedbackVariant;
  title: string;
  description?: string;
  /** Optional custom icon */
  icon?: ReactNode;
  /** Optional primary / secondary CTA buttons */
  actions?: ReactNode;
  /** Optional metadata or reference code (e.g. order ID, error code) */
  meta?: ReactNode;
  className?: string;
}

const VARIANT_CONFIG: Record<
  StatusFeedbackVariant,
  {
    borderClass: string;
    specularColor?: string;
    iconBgClass: string;
    DefaultIcon: typeof Info;
  }
> = {
  error: {
    borderClass: "border-urgent-solid",
    iconBgClass: "bg-rose-50 text-[#F43F5E] dark:bg-rose-950/60 dark:text-rose-400",
    DefaultIcon: AlertTriangle,
  },
  failed: {
    borderClass: "border-urgent-solid",
    iconBgClass: "bg-rose-50 text-[#F43F5E] dark:bg-rose-950/60 dark:text-rose-400",
    DefaultIcon: XCircle,
  },
  expired: {
    borderClass: "border-specular-status",
    specularColor: "#F59E0B",
    iconBgClass: "bg-amber-50 text-[#F59E0B] dark:bg-amber-950/60 dark:text-amber-400",
    DefaultIcon: Clock,
  },
  offline: {
    borderClass: "border-specular-status",
    specularColor: "#64748B",
    iconBgClass: "bg-slate-100 text-slate-600 dark:bg-slate-900 dark:text-slate-300",
    DefaultIcon: WifiOff,
  },
  success: {
    borderClass: "border-specular-status",
    specularColor: "#10B981",
    iconBgClass: "bg-emerald-50 text-[#10B981] dark:bg-emerald-950/60 dark:text-emerald-400",
    DefaultIcon: CheckCircle2,
  },
  neutral: {
    borderClass: "border-specular-neutral",
    iconBgClass: "bg-[#F4F4F5] text-[#09090B] dark:bg-zinc-800 dark:text-zinc-100",
    DefaultIcon: Info,
  },
};

/**
 * Feedback card for error, expired, offline, success, failed, or neutral states.
 * Uses `.border-urgent-solid` for critical error/failed states and `.border-specular-status`/`.border-specular-neutral` otherwise.
 */
export function StatusFeedbackView({
  variant = "neutral",
  title,
  description,
  icon,
  actions,
  meta,
  className,
}: StatusFeedbackViewProps) {
  const cfg = VARIANT_CONFIG[variant];
  const Icon = cfg.DefaultIcon;

  const specularStyle = cfg.specularColor
    ? ({ "--specular-color": cfg.specularColor } as CSSProperties)
    : undefined;

  return (
    <div
      style={specularStyle}
      className={cn(
        "flex flex-col items-center rounded-2xl bg-white p-6 text-center shadow-xs dark:bg-zinc-900",
        cfg.borderClass,
        className,
      )}
    >
      <div
        className={cn("mb-4 flex size-12 items-center justify-center rounded-2xl", cfg.iconBgClass)}
      >
        {icon ?? <Icon className="size-6" />}
      </div>

      <h2 className="text-[18px] font-semibold tracking-tight text-[#09090B] dark:text-zinc-100">
        {title}
      </h2>

      {description && (
        <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-[#71717A] dark:text-zinc-400">
          {description}
        </p>
      )}

      {meta && <div className="mt-4 w-full">{meta}</div>}

      {actions && (
        <div className="mt-6 flex w-full flex-wrap items-center justify-center gap-2.5">
          {actions}
        </div>
      )}
    </div>
  );
}
