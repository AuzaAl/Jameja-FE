"use client";

import type { ReactNode } from "react";
import { cn } from "cn";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export interface ResponsiveDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Drawer slide side (defaults to "right") */
  side?: "top" | "right" | "bottom" | "left";
  /** Scrollable body content */
  children: ReactNode;
  /** Sticky footer slot (e.g. action buttons) */
  footer?: ReactNode;
  /** Optional header trailing slot */
  headerExtra?: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/**
 * Composable drawer wrapping `@/components/ui/sheet` with a structured header, scrollable body, and sticky footer.
 */
export function ResponsiveDrawer({
  open,
  onOpenChange,
  title,
  description,
  side = "right",
  children,
  footer,
  headerExtra,
  className,
  bodyClassName,
}: ResponsiveDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={side}
        className={cn(
          "border-specular-neutral flex flex-col gap-0 p-0 sm:max-w-[440px]",
          side === "bottom" && "max-h-[90dvh] rounded-t-2xl",
          className,
        )}
      >
        <SheetHeader className="shrink-0 border-b border-[#E4E4E7] px-5 py-4 pr-12 dark:border-zinc-800">
          <div className="flex items-center justify-between gap-2">
            <SheetTitle className="text-[16px] font-semibold text-[#09090B] dark:text-zinc-100">
              {title}
            </SheetTitle>
            {headerExtra}
          </div>
          {description && (
            <SheetDescription className="text-[12.5px] text-[#71717A] dark:text-zinc-400">
              {description}
            </SheetDescription>
          )}
        </SheetHeader>

        <div className={cn("min-h-0 flex-1 overflow-y-auto px-5 py-4", bodyClassName)}>
          {children}
        </div>

        {footer && (
          <SheetFooter className="shrink-0 border-t border-[#E4E4E7] bg-[#FAFAFA] px-5 py-3.5 dark:border-zinc-800 dark:bg-zinc-950">
            {footer}
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
