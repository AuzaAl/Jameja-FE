import type { ReactNode } from "react";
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
    iconColorClass: string;
    DefaultIcon: typeof Info;
  }
> = {
  error: {
    borderClass: "border-urgent-solid",
    iconColorClass: "text-[#DC2626] dark:text-rose-400",
    DefaultIcon: AlertTriangle,
  },
  failed: {
    borderClass: "border-urgent-solid",
    iconColorClass: "text-[#DC2626] dark:text-rose-400",
    DefaultIcon: XCircle,
  },
  expired: {
    borderClass: "border-specular-neutral",
    iconColorClass: "text-[#D97706] dark:text-amber-400",
    DefaultIcon: Clock,
  },
  offline: {
    borderClass: "border-specular-neutral",
    iconColorClass: "text-[#52525B] dark:text-zinc-400",
    DefaultIcon: WifiOff,
  },
  success: {
    borderClass: "border-specular-neutral",
    iconColorClass: "text-[#059669] dark:text-emerald-400",
    DefaultIcon: CheckCircle2,
  },
  neutral: {
    borderClass: "border-specular-neutral",
    iconColorClass: "text-[#18181B] dark:text-zinc-100",
    DefaultIcon: Info,
  },
};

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

  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-2xl bg-white p-6 text-center shadow-xs dark:bg-zinc-900",
        cfg.borderClass,
        className,
      )}
    >
      <div className={cn("mb-3 flex size-11 items-center justify-center", cfg.iconColorClass)}>
        {icon ?? <Icon className="size-7" strokeWidth={1.75} />}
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
