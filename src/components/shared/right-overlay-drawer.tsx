"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface RightOverlayDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  maxWidthClassName?: string;
  children: ReactNode;
}

/**
 * Reusable right-side overlay drawer with darker blurred backdrop
 * for admin item creation & management flows.
 */
export function RightOverlayDrawer({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  maxWidthClassName = "max-w-[480px]",
  children,
}: RightOverlayDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex animate-in justify-end bg-black/60 backdrop-blur-[5px] duration-150 select-none fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "flex h-full w-full animate-in flex-col overflow-hidden border-l border-[#E4E4E7] bg-white shadow-[-16px_0_40px_rgba(9,9,11,0.22)] duration-200 slide-in-from-right",
          maxWidthClassName,
        )}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-[#FAFAFA] px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            {icon && (
              <div className="border-specular-neutral flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#09090B] shadow-2xs">
                {icon}
              </div>
            )}
            <div className="flex min-w-0 flex-col">
              <h3 className="truncate text-[15px] font-semibold text-[#09090B]">{title}</h3>
              {subtitle && (
                <p className="truncate text-[12px] font-normal text-[#71717A]">{subtitle}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Tutup ${title}`}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#71717A] transition-colors hover:bg-zinc-200/70 hover:text-[#09090B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
      </aside>
    </div>
  );
}
