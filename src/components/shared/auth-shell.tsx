import type { ReactNode } from "react";
import { cn } from "cn";

export interface AuthShellProps {
  /** Main auth card content */
  children: ReactNode;
  /** Optional brand header rendered above the card or at the top of the card */
  header?: ReactNode;
  /** Optional footer below the card */
  footer?: ReactNode;
  /** Optional side visual panel for split desktop layout */
  sidePanel?: ReactNode;
  /** Layout mode */
  variant?: "centered" | "split";
  className?: string;
  cardClassName?: string;
}

/**
 * Centered or split auth wrapper card using `.border-specular-neutral`.
 */
export function AuthShell({
  children,
  header,
  footer,
  sidePanel,
  variant = "centered",
  className,
  cardClassName,
}: AuthShellProps) {
  if (variant === "split" && sidePanel) {
    return (
      <div
        className={cn(
          "grid min-h-dvh w-full bg-[#F8F8FA] lg:grid-cols-2 dark:bg-zinc-950",
          className,
        )}
      >
        <div className="hidden lg:block">{sidePanel}</div>
        <div className="flex flex-col items-center justify-center px-4 py-8 sm:px-8">
          <div className="w-full max-w-[420px]">
            {header && <div className="mb-5">{header}</div>}
            <div
              className={cn(
                "border-specular-neutral rounded-2xl bg-white p-6 shadow-xs dark:bg-zinc-900",
                cardClassName,
              )}
            >
              {children}
            </div>
            {footer && <div className="mt-5">{footer}</div>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex min-h-dvh w-full flex-col items-center justify-center bg-[#F8F8FA] px-4 py-8 dark:bg-zinc-950",
        className,
      )}
    >
      <div className="w-full max-w-[420px]">
        {header && <div className="mb-5">{header}</div>}
        <div
          className={cn(
            "border-specular-neutral rounded-2xl bg-white p-6 shadow-xs dark:bg-zinc-900",
            cardClassName,
          )}
        >
          {children}
        </div>
        {footer && <div className="mt-5">{footer}</div>}
      </div>
    </div>
  );
}
