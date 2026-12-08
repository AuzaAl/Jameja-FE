"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { WAITER_CARD_BORDER } from "./waiter-mobile-shell";

interface WaiterEmptyStateProps {
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: Route;
}

export function WaiterEmptyState({
  title,
  description,
  ctaLabel = "Kembali ke Denah Meja",
  ctaHref = "/waiter/meja" as Route,
}: WaiterEmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-8 text-center">
      <div className="relative size-[140px] shrink-0">
        <Image
          src="/images/waiter/waiter-cat-empty.png"
          alt="JaMeja Mascot"
          fill
          className="object-contain"
          sizes="140px"
          priority
        />
      </div>

      <h2 className="text-[16px] leading-snug font-semibold text-[#09090B]">{title}</h2>
      <p className="text-[12px] font-normal text-[#71717A]">{description}</p>

      <Link
        href={ctaHref}
        style={WAITER_CARD_BORDER}
        className="mt-1 flex h-[44px] w-full max-w-xs items-center justify-center rounded-[12px] px-5 text-[14px] font-semibold text-[#18181B] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:bg-[#FAFAFA] active:scale-[0.99]"
      >
        {ctaLabel}
      </Link>
    </div>
  );
}
