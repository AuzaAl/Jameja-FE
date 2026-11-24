import type { ReactNode } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

export interface EmptyStateProps {
  /** Icon or illustration rendered inside the icon badge */
  icon?: ReactNode;
  title: string;
  description?: string;
  /** Optional primary action label */
  actionLabel?: string;
  /** Optional primary action handler */
  onAction?: () => void;
  /** Optional custom action slot (overrides actionLabel/onAction) */
  action?: ReactNode;
  className?: string;
}

/**
 * Centered empty-state container with `.border-specular-neutral`.
 */
export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "border-specular-neutral flex flex-col items-center justify-center rounded-2xl bg-white px-6 py-10 text-center dark:bg-zinc-900",
        className,
      )}
    >
      {icon && (
        <div className="border-specular-neutral mb-3.5 flex size-12 items-center justify-center rounded-xl bg-[#F8F8FA] text-[#52525B] dark:bg-zinc-800 dark:text-zinc-300">
          {icon}
        </div>
      )}
      <h3 className="text-[15px] font-semibold tracking-tight text-[#09090B] dark:text-zinc-100">
        {title}
      </h3>
      {description && (
        <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-[#71717A] dark:text-zinc-400">
          {description}
        </p>
      )}
      {action ? (
        <div className="mt-5">{action}</div>
      ) : actionLabel && onAction ? (
        <div className="mt-5">
          <Button type="button" variant="obsidian" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
