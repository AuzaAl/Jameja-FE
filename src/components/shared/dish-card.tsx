"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DishCardProps {
  name: string;
  category: string;
  prepTime?: string;
  price: number;
  priceText?: string;
  imageUrl: string;
  description?: string;
  isPopular?: boolean;
  isSoldOut?: boolean;
  variant?: "pos" | "customer";
  onAdd?: () => void;
  onClick?: () => void;
  className?: string;
}

export function DishCard({
  name,
  category,
  prepTime,
  price,
  priceText,
  imageUrl,
  description,
  isPopular = false,
  isSoldOut = false,
  variant = "pos",
  onAdd,
  onClick,
  className,
}: DishCardProps) {
  const formattedPrice = priceText ?? `Rp ${Math.round(price).toLocaleString("id-ID")}`;

  if (variant === "customer") {
    return (
      <div
        onClick={isSoldOut ? undefined : onClick}
        className={cn(
          "border-specular-neutral group flex items-center gap-3 rounded-[14px] bg-white p-2.5 shadow-2xs transition-all dark:bg-card",
          onClick && !isSoldOut && "cursor-pointer hover:shadow-xs active:scale-[0.99]",
          isSoldOut && "opacity-60",
          className,
        )}
      >
        <div className="border-specular-neutral relative size-20 shrink-0 overflow-hidden rounded-[10px] bg-muted">
          <Image
            src={imageUrl}
            alt={name}
            fill
            unoptimized
            className="object-cover transition-transform duration-200 group-hover:scale-105"
            sizes="80px"
          />
          {isPopular && !isSoldOut && (
            <span className="border-specular-primary absolute top-1.5 left-1.5 inline-flex h-[22px] items-center justify-center rounded-[6px] bg-[#020202] px-2 text-[length:var(--fs-pos-2xs)] font-bold tracking-[0.02em] text-white uppercase">
              POPULAR
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-0.5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h4 className="truncate text-[13.5px] font-semibold text-[#09090B] dark:text-zinc-100">
                {name}
              </h4>
            </div>
            <p className="mt-0.5 text-[11px] text-[#64748B] dark:text-zinc-400">
              {category}
              {prepTime ? ` · ${prepTime}` : ""}
            </p>
            {description && (
              <p className="mt-1 line-clamp-1 text-[11px] text-[#71717A] dark:text-zinc-400">
                {description}
              </p>
            )}
          </div>

          <div className="mt-1.5 flex items-center justify-between">
            <span className="text-[13.5px] font-bold text-[#09090B] tabular-nums dark:text-zinc-100">
              {formattedPrice}
            </span>
            {onAdd && (
              <button
                type="button"
                disabled={isSoldOut}
                onClick={(e) => {
                  e.stopPropagation();
                  onAdd();
                }}
                aria-label={`Add ${name}`}
                className="border-specular-neutral flex size-7 cursor-pointer items-center justify-center rounded-full bg-white text-[#09090B] shadow-2xs transition hover:bg-[#F4F4F5] active:scale-95 disabled:cursor-not-allowed dark:bg-zinc-900 dark:text-white"
              >
                <Plus className="size-3.5 stroke-[2.2]" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={isSoldOut ? undefined : onClick}
      className={cn(
        "border-specular-neutral group relative flex aspect-[229/240] w-full flex-col overflow-hidden rounded-[12px] bg-white shadow-2xs transition-all hover:shadow-md dark:bg-card",
        onClick && !isSoldOut && "cursor-pointer active:scale-[0.99]",
        isSoldOut && "opacity-60",
        className,
      )}
    >
      {/* Top Image (FigCraft 30064784611: fill vertical space inside 229:240 frame) */}
      <div className="relative min-h-0 w-full flex-1 overflow-hidden bg-muted">
        <Image
          src={imageUrl}
          alt={name}
          fill
          unoptimized
          className="object-cover transition-transform duration-200 group-hover:scale-105"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 240px"
        />

        {isPopular && (
          <div className="absolute top-[9px] left-[9px] z-10">
            <span className="border-specular-primary inline-flex h-[22px] items-center justify-center rounded-[6px] bg-[#020202] px-2 text-[length:var(--fs-pos-2xs)] font-bold tracking-[0.02em] text-white uppercase shadow-xs">
              POPULAR
            </span>
          </div>
        )}

        {onAdd && (
          <button
            type="button"
            disabled={isSoldOut}
            onClick={(e) => {
              e.stopPropagation();
              onAdd();
            }}
            aria-label={`Add ${name}`}
            className="border-specular-neutral absolute right-[9px] bottom-[9px] z-10 flex size-[30px] cursor-pointer items-center justify-center rounded-[8px] bg-white text-[#09090B] shadow-md transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed dark:bg-zinc-900 dark:text-white"
          >
            <Plus className="size-4 stroke-[2.2]" />
          </button>
        )}
      </div>

      {/* Bottom Footer (FigCraft 30064784620: hug metadata cleanly on single lines) */}
      <div className="flex shrink-0 flex-col gap-[3px] px-[13px] pt-[11px] pb-[12px]">
        <div className="flex min-w-0 items-start justify-between gap-1">
          <h4 className="truncate text-[length:var(--fs-pos-dish)] leading-[1.25] font-semibold tracking-[-0.01em] text-[#09090B] dark:text-zinc-100">
            {name}
          </h4>
        </div>

        <div className="flex min-w-0 items-center justify-between gap-1.5">
          <span
            title={prepTime ? `${category} · ${prepTime}` : category}
            className="min-w-0 truncate text-[length:var(--fs-pos-xs)] font-normal text-[#64748B] dark:text-zinc-400"
          >
            {category}
            {prepTime ? ` · ${prepTime}` : ""}
          </span>
          <span className="shrink-0 text-[length:var(--fs-pos-md)] font-semibold tracking-[-0.01em] whitespace-nowrap text-[#09090B] tabular-nums dark:text-zinc-100">
            {formattedPrice}
          </span>
        </div>
      </div>
    </div>
  );
}
