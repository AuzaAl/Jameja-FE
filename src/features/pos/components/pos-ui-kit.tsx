"use client";

import Image from "next/image";
import { LayoutGroup, motion } from "motion/react";
import {
  Pause,
  Split,
  Percent,
  ChefHat,
  Info,
  Plus,
  Minus,
  Users,
  User,
  Clock,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ============================================================================
// 01. BADGES & METADATA CHIPS
// ============================================================================

export interface TableMetadataChipProps {
  tableNumber?: string;
  guestCount?: number;
  serverName?: string;
  seatedTime?: string;
}

export function TableMetadataChips({
  tableNumber = "T-04",
  guestCount = 2,
  serverName = "Ana R.",
  seatedTime = "12:04",
}: TableMetadataChipProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs select-none">
      <span className="border-specular-neutral inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-[#0F172A] shadow-2xs dark:bg-card dark:text-zinc-200">
        <UtensilsCrossed className="size-3 text-[#71717A]" />
        <span className="font-semibold">Table {tableNumber}</span>
      </span>

      <span className="border-specular-neutral inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-[#0F172A] shadow-2xs dark:bg-card dark:text-zinc-200">
        <Users className="size-3 text-[#71717A]" />
        <span>{guestCount} guests</span>
      </span>

      <span className="border-specular-neutral inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-[#0F172A] shadow-2xs dark:bg-card dark:text-zinc-200">
        <User className="size-3 text-[#71717A]" />
        <span>{serverName}</span>
      </span>

      <span className="border-specular-neutral inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-[#0F172A] shadow-2xs dark:bg-card dark:text-zinc-200">
        <Clock className="size-3 text-[#71717A]" />
        <span>Seated {seatedTime}</span>
      </span>
    </div>
  );
}

// ============================================================================
// 02. SEGMENTED FULFILMENT CONTROL (358px Width × 36px Height)
// ============================================================================

export type FulfilmentType = "Dine In" | "Pickup" | "Delivery";

interface FulfilmentSegmentedControlProps {
  value: FulfilmentType;
  onChange: (val: FulfilmentType) => void;
  className?: string;
}

export function FulfilmentSegmentedControl({
  value,
  onChange,
  className,
}: FulfilmentSegmentedControlProps) {
  // Scope v1: Pickup & Delivery deferred post-launch per Scope-And-Gaps.
  const options: FulfilmentType[] = ["Dine In"];

  return (
    <div
      className={cn(
        "flex h-9 w-full items-center rounded-[10px] bg-[#F4F4F5] p-[3px] shadow-2xs select-none dark:bg-zinc-800/80",
        className,
      )}
    >
      {options.map((opt) => {
        const isActive = value === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={cn(
              "flex h-[30px] flex-1 items-center justify-center rounded-[8px] text-[length:var(--fs-pos-sm)] transition-all",
              isActive
                ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-xs dark:bg-card dark:text-zinc-100"
                : "font-medium text-[#64748B] hover:text-[#09090B] dark:text-zinc-400 dark:hover:text-zinc-200",
            )}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

// ============================================================================
// 03. EMIL-STYLE STEPPER CAPSULE (- 1 +)
// ============================================================================

interface EmilStepperProps {
  qty: number;
  onIncrease: () => void;
  onDecrease: () => void;
  className?: string;
}

export function EmilStepper({ qty, onIncrease, onDecrease, className }: EmilStepperProps) {
  return (
    <div
      className={cn(
        "border-specular-neutral inline-flex h-6 items-center rounded-full bg-[#F4F4F6] p-0.5 shadow-2xs select-none dark:bg-zinc-800",
        className,
      )}
    >
      <button
        type="button"
        onClick={onDecrease}
        className="flex size-5 items-center justify-center rounded-full text-[#71717A] transition hover:bg-white hover:text-[#09090B] dark:hover:bg-card dark:hover:text-zinc-100"
        title="Decrease quantity"
      >
        <Minus className="size-2.5" />
      </button>

      <span className="min-w-5 text-center text-xs font-semibold text-[#09090B] tabular-nums dark:text-zinc-100">
        {qty}
      </span>

      <button
        type="button"
        onClick={onIncrease}
        className="flex size-5 items-center justify-center rounded-full text-[#71717A] transition hover:bg-white hover:text-[#09090B] dark:hover:bg-card dark:hover:text-zinc-100"
        title="Increase quantity"
      >
        <Plus className="size-2.5" />
      </button>
    </div>
  );
}

// ============================================================================
// 04. SECONDARY POS ORDER ACTIONS TOOLBAR (Hold, Split, Discount)
// ============================================================================

interface SecondaryPosActionsProps {
  onHold?: () => void;
  onSplit?: () => void;
  onDiscount?: () => void;
  className?: string;
}

export function SecondaryPosActions({
  onHold,
  onSplit,
  onDiscount,
  className,
}: SecondaryPosActionsProps) {
  return (
    <div className={cn("grid grid-cols-3 gap-2", className)}>
      <button
        type="button"
        onClick={onHold}
        className="border-specular-neutral flex h-9 items-center justify-center gap-1.5 rounded-[10px] bg-white text-xs font-semibold text-[#0F172A] shadow-2xs transition hover:bg-[#F4F4F5] dark:bg-card dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        <Pause className="size-3 text-[#71717A]" />
        <span>Hold</span>
      </button>

      <button
        type="button"
        onClick={onSplit}
        className="border-specular-neutral flex h-9 items-center justify-center gap-1.5 rounded-[10px] bg-white text-xs font-semibold text-[#0F172A] shadow-2xs transition hover:bg-[#F4F4F5] dark:bg-card dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        <Split className="size-3 text-[#71717A]" />
        <span>Split</span>
      </button>

      <button
        type="button"
        onClick={onDiscount}
        className="border-specular-neutral flex h-9 items-center justify-center gap-1.5 rounded-[10px] bg-white text-xs font-semibold text-[#0F172A] shadow-2xs transition hover:bg-[#F4F4F5] dark:bg-card dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        <Percent className="size-3 text-[#71717A]" />
        <span>Discount</span>
      </button>
    </div>
  );
}

// ============================================================================
// 05. STATUS & FEEDBACK ALERT STRIPS (358px Width × 36px Height)
// ============================================================================

export function KotAlertStrip({
  hint = "Prints on charge",
  className,
}: {
  hint?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border-specular-neutral flex h-9 w-full items-center justify-between rounded-[10px] bg-[#F1F5F9] px-3 text-[length:var(--fs-pos-xs)] select-none dark:bg-zinc-800/60",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <ChefHat className="size-3.5 text-[#0F172A] dark:text-zinc-200" />
        <span className="font-medium text-[#0F172A] dark:text-zinc-200">
          Not sent to kitchen yet
        </span>
      </div>
      <span className="text-[length:var(--fs-pos-2xs)] font-medium text-[#64748B] dark:text-zinc-400">
        {hint}
      </span>
    </div>
  );
}

export function ServiceProgressAlertStrip({
  elapsed = "42 min",
  className,
}: {
  elapsed?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border-specular-status flex h-9 w-full items-center justify-between rounded-[10px] bg-[#EFF6FF] px-3 text-xs select-none [--specular-color:#2563EB] dark:bg-blue-950/40",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <Info className="size-3.5 text-[#2563EB]" />
        <span className="font-semibold text-[#1E40AF] dark:text-blue-300">
          All items served - not yet paid
        </span>
      </div>
      <span className="text-[11px] font-bold text-[#2563EB] dark:text-blue-400">{elapsed}</span>
    </div>
  );
}

// ============================================================================
// 06. DISH GRID CARD (229px Width × 240px Height)
// ============================================================================

export interface DishGridCardProps {
  name: string;
  category: string;
  prepTime: string;
  price: number;
  imageUrl: string;
  isPopular?: boolean;
  onAdd?: () => void;
  className?: string;
}

export function DishGridCard({
  name,
  category,
  prepTime,
  price,
  imageUrl,
  isPopular = false,
  onAdd,
  className,
}: DishGridCardProps) {
  return (
    <div
      className={cn(
        "border-specular-neutral group relative flex h-[240px] w-[229px] flex-col overflow-hidden rounded-[12px] bg-white shadow-2xs transition-all hover:shadow-md dark:bg-card",
        className,
      )}
    >
      {/* Top Image: 168px Height */}
      <div className="relative h-[168px] w-full overflow-hidden bg-muted">
        <Image
          src={imageUrl}
          alt={name}
          fill
          unoptimized
          className="object-cover transition-transform duration-200 group-hover:scale-105"
          sizes="229px"
        />

        {/* Popular Badge */}
        {isPopular && (
          <div className="absolute top-2.5 left-2.5 z-10">
            <span className="border-specular-status inline-flex items-center gap-1 rounded-full bg-[#FEF9C3] px-2 py-0.5 text-[10px] font-bold text-[#92400E] shadow-xs [--specular-color:#F59E0B]">
              <span className="size-1.5 rounded-full bg-amber-500" />
              Popular
            </span>
          </div>
        )}

        {/* Quick Add Button (+) */}
        <button
          type="button"
          onClick={onAdd}
          className="absolute right-2.5 bottom-2.5 z-10 flex size-8 items-center justify-center rounded-full bg-white text-[#09090B] shadow-md transition hover:scale-110 active:scale-95 dark:bg-zinc-900 dark:text-white"
          title={`Add ${name}`}
        >
          <Plus className="size-4 stroke-[2.5]" />
        </button>
      </div>

      {/* Bottom Footer: 60px Height */}
      <div className="flex h-[72px] flex-col justify-between p-3">
        <div className="flex items-start justify-between gap-1">
          <h4 className="truncate text-sm font-semibold text-[#09090B] dark:text-zinc-100">
            {name}
          </h4>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-[11px] text-[#64748B] dark:text-zinc-400">
            {category} · {prepTime}
          </span>
          <span className="font-bold text-[#09090B] tabular-nums dark:text-zinc-100">
            Rp {Math.round(price).toLocaleString("id-ID")}
          </span>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 07. CATEGORY FILTER CHIPS (All, Mains, Breads, Rice, Salad, Desserts...)
// ============================================================================

export interface CategoryFilterChipsProps {
  categories: string[];
  activeCategory: string;
  onSelect: (cat: string) => void;
  className?: string;
}

export function CategoryFilterChips({
  categories = ["All", "Mains", "Breads", "Rice", "Salad", "Desserts", "Beverages"],
  activeCategory = "All",
  onSelect,
  className,
}: CategoryFilterChipsProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5 select-none", className)}>
      {categories.map((cat) => {
        const isActive = activeCategory.toLowerCase() === cat.toLowerCase();
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onSelect(cat)}
            className={cn(
              "rounded-full px-3.5 py-1 text-xs transition-all",
              isActive
                ? "bg-[#09090B] font-semibold text-white shadow-2xs dark:bg-zinc-100 dark:text-zinc-900"
                : "font-medium text-[#64748B] hover:bg-[#F4F4F5] hover:text-[#09090B] dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200",
            )}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}

// ============================================================================
// 08. SMOOTH MORPHING PILL TAB RAIL (Catalog Categories & Transaction Filters)
// ============================================================================

export interface PillTabOption<T extends string = string> {
  id: T;
  label: string;
}

export interface PillTabRailProps<T extends string = string> {
  id: string;
  ariaLabel: string;
  options: ReadonlyArray<PillTabOption<T>>;
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/** Smooth highlighted morphing pill tab rail shared across POS catalog and history filters. */
export function PillTabRail<T extends string = string>({
  id,
  ariaLabel,
  options,
  value,
  onChange,
  className,
}: PillTabRailProps<T>) {
  return (
    <LayoutGroup id={id}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          "inline-flex max-w-full [scrollbar-width:none] flex-nowrap items-center gap-1 overflow-x-auto rounded-full bg-[#F4F4F5]/90 p-1 ring-1 ring-[#E4E4E7]/85 select-none ring-inset dark:bg-zinc-900/90 dark:ring-zinc-800 [&::-webkit-scrollbar]:hidden",
          className,
        )}
      >
        {options.map((opt, idx) => {
          const isActive = opt.id.toLowerCase() === value.toLowerCase();
          return (
            <motion.button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              whileTap={{ scale: 0.97 }}
              onClick={(e) => {
                onChange(opt.id);
                e.currentTarget.scrollIntoView({
                  behavior: "smooth",
                  block: "nearest",
                  inline: "center",
                });
              }}
              onKeyDown={(e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                e.preventDefault();
                const dir = e.key === "ArrowRight" ? 1 : -1;
                const nextIdx = (idx + dir + options.length) % options.length;
                const nextOpt = options[nextIdx];
                onChange(nextOpt.id);
                const tabs = e.currentTarget.parentElement?.querySelectorAll('[role="tab"]');
                const targetTab = tabs?.[nextIdx] as HTMLElement | undefined;
                targetTab?.focus();
                targetTab?.scrollIntoView({
                  behavior: "smooth",
                  block: "nearest",
                  inline: "center",
                });
              }}
              className={cn(
                "relative inline-flex h-[32px] shrink-0 cursor-pointer items-center justify-center rounded-full px-3.5 text-[length:var(--fs-pos-md)] whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]",
                isActive
                  ? "font-semibold text-white dark:text-zinc-950"
                  : "font-medium text-[#52525B] hover:bg-white/75 hover:text-[#09090B] dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100",
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={`${id}-active-pill`}
                  transition={{ type: "spring", stiffness: 440, damping: 34, mass: 0.85 }}
                  className="pointer-events-none absolute inset-0 z-0 rounded-full bg-linear-to-b from-[#27272A] to-[#09090B] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_6px_rgba(9,9,11,0.2)] dark:from-zinc-100 dark:to-white dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_4px_rgba(0,0,0,0.25)]"
                />
              )}
              <span className="relative z-10">{opt.label}</span>
            </motion.button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
