"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { Minus, Plus, Trash2, UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";

export type OrderItemRowStatus = "PENDING" | "COOKING" | "PREPARING" | "READY" | "SERVED" | "PAID";

export interface OrderItemRowProps {
  name: string;
  priceText: string;
  imageUrl?: string;
  modifierText?: string;
  note?: string;
  status?: OrderItemRowStatus;
  qty?: number;
  onIncrease?: () => void;
  onDecrease?: () => void;
  onRemove?: () => void;
  onAddNote?: () => void;
  addNoteLabel?: string;
  quantitySlot?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function OrderItemRow({
  name,
  priceText,
  imageUrl,
  modifierText,
  note,
  status,
  qty,
  onIncrease,
  onDecrease,
  onRemove,
  onAddNote,
  addNoteLabel,
  quantitySlot,
  children,
  className,
}: OrderItemRowProps) {
  return (
    <div
      className={cn(
        "border-specular-neutral group relative flex flex-col rounded-[12px] bg-white p-3 shadow-2xs transition-all dark:bg-zinc-900",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        {/* Thumbnail */}
        <div className="border-specular-neutral relative size-16 shrink-0 overflow-hidden rounded-[12px] bg-muted">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={name}
              fill
              unoptimized
              className="object-cover"
              sizes="64px"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <UtensilsCrossed className="size-4" />
            </div>
          )}
        </div>

        {/* Details */}
        <div className="min-w-0 flex-1 py-0.5">
          <h4 className="truncate text-[13px] leading-snug font-semibold text-[#09090B] dark:text-zinc-100">
            {name}
          </h4>
          <p className="mt-0.5 text-[13px] font-semibold text-[#09090B] tabular-nums dark:text-zinc-100">
            {priceText}
          </p>

          {(status || modifierText) && (
            <div className="mt-1 flex min-w-0 flex-nowrap items-center gap-1.5 overflow-hidden text-[11px]">
              {status === "COOKING" || status === "PREPARING" ? (
                <span className="inline-flex shrink-0 items-center gap-1 font-medium whitespace-nowrap text-amber-600 dark:text-amber-400">
                  <span className="size-1.5 rounded-full bg-amber-500" />
                  Cooking
                </span>
              ) : status === "SERVED" || status === "READY" ? (
                <span className="inline-flex shrink-0 items-center gap-1 font-medium whitespace-nowrap text-emerald-600 dark:text-emerald-400">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  Served
                </span>
              ) : null}

              {modifierText && (
                <span
                  className="min-w-0 flex-1 truncate text-[#64748B] dark:text-zinc-400"
                  title={modifierText}
                >
                  {modifierText}
                </span>
              )}
            </div>
          )}

          {note && (
            <p className="mt-1 text-[10.5px] text-amber-700 italic dark:text-amber-400">
              &ldquo;{note}&rdquo;
            </p>
          )}
        </div>

        {/* Trailing Actions & Stepper */}
        <div className="flex shrink-0 flex-col items-end justify-between self-stretch py-0.5">
          {onAddNote ? (
            <button
              type="button"
              onClick={onAddNote}
              className="cursor-pointer text-[11.5px] font-medium text-[#2563EB] transition hover:underline dark:text-blue-400"
            >
              {addNoteLabel ?? (note ? "Edit note" : "+ Add note")}
            </button>
          ) : (
            <span />
          )}

          <div className="mt-auto flex items-center gap-1.5">
            {onRemove && (
              <button
                type="button"
                onClick={onRemove}
                aria-label={`Hapus ${name}`}
                className="cursor-pointer text-zinc-400 opacity-0 transition group-hover:opacity-100 hover:text-rose-600"
              >
                <Trash2 className="size-3.5" />
              </button>
            )}

            {quantitySlot ??
              (typeof qty === "number" && onIncrease && onDecrease ? (
                <div className="border-specular-neutral inline-flex h-6 items-center rounded-full bg-[#F4F4F6] p-0.5 shadow-2xs select-none dark:bg-zinc-800">
                  <button
                    type="button"
                    onClick={onDecrease}
                    aria-label="Decrease quantity"
                    className="flex size-5 cursor-pointer items-center justify-center rounded-full text-[#71717A] transition hover:bg-white hover:text-[#09090B] dark:hover:bg-card dark:hover:text-zinc-100"
                  >
                    <Minus className="size-2.5" />
                  </button>
                  <span className="min-w-5 text-center text-xs font-semibold text-[#09090B] tabular-nums dark:text-zinc-100">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={onIncrease}
                    aria-label="Increase quantity"
                    className="flex size-5 cursor-pointer items-center justify-center rounded-full text-[#71717A] transition hover:bg-white hover:text-[#09090B] dark:hover:bg-card dark:hover:text-zinc-100"
                  >
                    <Plus className="size-2.5" />
                  </button>
                </div>
              ) : null)}
          </div>
        </div>
      </div>

      {children}
    </div>
  );
}
