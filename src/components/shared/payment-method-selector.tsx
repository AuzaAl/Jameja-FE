"use client";

import type { ReactNode } from "react";
import { CreditCard, QrCode, Smartphone, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

export type PaymentMethodId = "cash" | "qris" | "card" | "ewallet";

export interface PaymentMethodOption {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  accentColor?: string;
}

export const DEFAULT_PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: "cash",
    label: "Bayar Tunai di Kasir",
    description: "Bawa bukti order ini ke kasir",
    icon: <Wallet className="size-4 text-[#18181B] dark:text-zinc-200" />,
  },
  {
    id: "qris",
    label: "QRIS / Kode QR",
    description: "Verifikasi otomatis instan",
    icon: <QrCode className="size-4 text-[#18181B] dark:text-zinc-200" />,
  },
  {
    id: "card",
    label: "Kartu Debit / Kredit (EDC)",
    description: "Mesin EDC dibawa pelayan ke meja",
    icon: <CreditCard className="size-4 text-[#18181B] dark:text-zinc-200" />,
  },
  {
    id: "ewallet",
    label: "E-Wallet (GoPay, OVO, DANA)",
    description: "Buka aplikasi dompet digital instan",
    icon: <Smartphone className="size-4 text-[#18181B] dark:text-zinc-200" />,
  },
];

export interface PaymentMethodSelectorProps {
  value: string;
  onChange: (id: string) => void;
  options?: PaymentMethodOption[];
  className?: string;
}

export function PaymentMethodSelector({
  value,
  onChange,
  options = DEFAULT_PAYMENT_METHODS,
  className,
}: PaymentMethodSelectorProps) {
  return (
    <div className={cn("space-y-2", className)} role="radiogroup">
      {options.map((option) => {
        const isSelected = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option.id)}
            style={
              isSelected && option.accentColor
                ? ({ "--specular-color": option.accentColor } as React.CSSProperties)
                : undefined
            }
            className={cn(
              "flex min-h-[56px] w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left transition active:scale-[0.99]",
              isSelected
                ? "border-specular-status bg-[#FFFBEB] [--specular-color:#F59E0B] dark:bg-amber-950/20"
                : "border-specular-neutral bg-white hover:bg-[#FAFAFA] dark:bg-zinc-900 dark:hover:bg-zinc-800/70",
            )}
          >
            <div className="flex items-center gap-3">
              {option.icon && (
                <div className="border-specular-neutral flex size-9 shrink-0 items-center justify-center rounded-lg bg-white shadow-2xs dark:bg-zinc-800">
                  {option.icon}
                </div>
              )}
              <div className="flex flex-col">
                <span className="text-[13.5px] font-semibold text-[#09090B] dark:text-zinc-100">
                  {option.label}
                </span>
                {option.description && (
                  <span className="text-[11px] text-[#71717A] dark:text-zinc-400">
                    {option.description}
                  </span>
                )}
              </div>
            </div>

            <div
              className={cn(
                "flex size-[18px] shrink-0 items-center justify-center rounded-full",
                isSelected
                  ? "border-specular-status [--specular-color:#F59E0B]"
                  : "border-specular-neutral",
              )}
            >
              {isSelected && <div className="size-2 rounded-full bg-amber-500" />}
            </div>
          </button>
        );
      })}
    </div>
  );
}
