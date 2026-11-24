import type { ReactNode } from "react";
import Image from "next/image";
import { cn } from "cn";

export interface BrandBlockProps {
  /** Brand or outlet title (e.g., "JaMeja POS", "JaMeja Admin") */
  title?: string;
  /** Subtitle (e.g., "Outlet Senopati #01") */
  subtitle?: string;
  /** Optional custom logo src; defaults to /images/auth/JamejaLogo.png */
  logoSrc?: string;
  /** Optional custom icon node instead of the logo image */
  icon?: ReactNode;
  /** Optional trailing slot (e.g. collapse toggle or badge) */
  trailing?: ReactNode;
  /** Visual size variant */
  size?: "sm" | "md";
  className?: string;
}

/**
 * Reusable JaMeja brand mark + title + subtitle block for sidebars, headers, and auth shells.
 */
export function BrandBlock({
  title = "JaMeja POS",
  subtitle,
  logoSrc = "/images/auth/JamejaLogo.png",
  icon,
  trailing,
  size = "md",
  className,
}: BrandBlockProps) {
  const iconSize = size === "sm" ? 28 : 34;

  return (
    <div className={cn("flex items-center justify-between gap-2.5 select-none", className)}>
      <div className="flex min-w-0 items-center gap-2.5">
        <div
          className={cn(
            "flex shrink-0 items-center justify-center overflow-hidden rounded-[9px] bg-[#09090B] text-white",
            size === "sm" ? "size-7" : "size-[34px]",
          )}
        >
          {icon ?? (
            <Image
              src={logoSrc}
              alt={title}
              width={iconSize}
              height={iconSize}
              className="size-full object-contain"
            />
          )}
        </div>
        <div className="flex min-w-0 flex-col leading-tight">
          <span
            className={cn(
              "truncate font-semibold tracking-tight text-[#09090B] dark:text-zinc-100",
              size === "sm" ? "text-[13px]" : "text-[14px]",
            )}
          >
            {title}
          </span>
          {subtitle && (
            <span className="truncate text-[11.5px] font-normal text-[#71717A] dark:text-zinc-400">
              {subtitle}
            </span>
          )}
        </div>
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </div>
  );
}
