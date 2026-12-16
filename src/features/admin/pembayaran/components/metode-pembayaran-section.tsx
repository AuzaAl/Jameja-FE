"use client";

import { Plus } from "lucide-react";
import {
  getSupportingBrandsForKind,
  PaymentBrandStrip,
  PaymentMethodBrandBadge,
  resolveMethodBrandKind,
} from "@/components/shared/payment-brand-logos";
import type { PaymentMethodItem } from "../types";

interface MetodePembayaranSectionProps {
  methods: PaymentMethodItem[];
  onToggleMethod: (id: string) => void;
  onOpenAddModal: () => void;
}

export function MetodePembayaranSection({
  methods,
  onToggleMethod,
  onOpenAddModal,
}: MetodePembayaranSectionProps) {
  return (
    <div className="border-specular-neutral flex w-full shrink-0 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs">
      {/* Section Header */}
      <div className="flex min-h-[71px] flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex flex-col">
          <h2 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
            Metode Pembayaran Kasir &amp; Self-Order
          </h2>
          <p className="mt-0.5 text-[12.5px] font-normal text-[#71717A]">
            Status PAID pada Self-Service QRIS hanya sah setelah konfirmasi callback Payment
            Gateway.
          </p>
        </div>

        {/* Btn · Tambah Metode */}
        <button
          type="button"
          onClick={onOpenAddModal}
          className="border-specular-neutral flex h-[33px] shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-[8px] bg-white px-3 text-[13px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98 sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5 text-[#18181B]" />
          <span>Tambah Metode</span>
        </button>
      </div>

      <div className="h-[1px] w-full bg-[#E4E4E7]" />

      {/* Rows */}
      <div className="flex flex-col">
        {methods.map((method, index) => {
          const brandKind = resolveMethodBrandKind({
            icon: method.icon,
            id: method.id,
            name: method.name,
          });
          const supportingBrands = getSupportingBrandsForKind(brandKind);

          return (
            <div key={method.id} className="flex flex-col">
              <div className="flex min-h-[68px] flex-row items-center justify-between gap-4 px-5 py-3.5">
                {/* Method Left */}
                <div className="flex min-w-0 items-center gap-3.5">
                  <PaymentMethodBrandBadge kind={brandKind} bankName={method.name} size="md" />

                  {/* Info Text + Real Brand Strip */}
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-[13.5px] font-medium text-[#09090B]">
                      {method.name}
                    </span>
                    <span className="truncate text-[12px] font-normal text-[#71717A]">
                      {method.description}
                    </span>
                    {supportingBrands.length > 0 && (
                      <PaymentBrandStrip brands={supportingBrands} size="xs" className="mt-1.5" />
                    )}
                  </div>
                </div>

                {/* Method Right: MDR Pill + Toggle */}
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-[12px] font-medium whitespace-nowrap text-[#71717A]">
                    {method.feeBadge}
                  </span>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={method.enabled}
                    onClick={() => onToggleMethod(method.id)}
                    className={`relative flex h-[24px] w-[40px] cursor-pointer items-center rounded-full transition-colors ${
                      method.enabled ? "bg-[#2563EB]" : "bg-[#E4E4E7]"
                    }`}
                    aria-label={`Toggle ${method.name}`}
                  >
                    <span
                      className={`inline-block h-[20px] w-[20px] rounded-full bg-white shadow-sm transition-transform ${
                        method.enabled ? "translate-x-[18px]" : "translate-x-[2px]"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {index < methods.length - 1 && <div className="h-[1px] w-full bg-[#F4F4F5]" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
