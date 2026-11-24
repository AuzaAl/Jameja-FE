"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { SelectField } from "@/components/shared/form-field";
import type { PaymentMethodItem, PaymentIconType } from "../types";

interface TambahMetodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddMethod: (method: PaymentMethodItem) => void;
}

export function TambahMetodeModal({ isOpen, onClose, onAddMethod }: TambahMetodeModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [feeBadge, setFeeBadge] = useState("MDR 0.7%");
  const [icon, setIcon] = useState<PaymentIconType>("wallet");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newMethod: PaymentMethodItem = {
      id: `method-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || "Pembayaran digital terintegrasi sistem kasir",
      feeBadge: feeBadge.trim() || "MDR 0.7%",
      icon,
      enabled: true,
    };

    onAddMethod(newMethod);
    setName("");
    setDescription("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/40 p-4 backdrop-blur-xs duration-200 select-none fade-in">
      <div className="border-specular-neutral relative flex w-full max-w-[460px] animate-in flex-col overflow-hidden rounded-[16px] bg-white shadow-2xl duration-150 zoom-in-95">
        {/* Header */}
        <div className="flex min-h-[50px] items-center justify-between px-5 py-3.5">
          <h3 className="text-[15px] font-semibold text-[#09090B]">Tambah Metode Pembayaran</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] text-[#71717A] transition-colors hover:bg-zinc-100 hover:text-[#09090B]"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="h-[1px] w-full bg-[#E4E4E7]" />

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="flex flex-col gap-4 p-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-medium text-[#18181B]">
                Nama Metode Pembayaran
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Contoh: QRIS Statis Meja / EDC Mandiri"
                className="border-specular-neutral h-[38px] w-full rounded-[8px] bg-[#F7F7FA] px-3.5 text-[13px] font-medium text-[#09090B] transition-all outline-none placeholder:text-[#A1A1AA] focus-visible:ring-1 focus-visible:ring-[#2563EB]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-medium text-[#18181B]">Deskripsi</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Contoh: Verifikasi pembayaran manual via struk EDC"
                className="border-specular-neutral h-[38px] w-full rounded-[8px] bg-[#F7F7FA] px-3.5 text-[13px] font-medium text-[#09090B] transition-all outline-none placeholder:text-[#A1A1AA] focus-visible:ring-1 focus-visible:ring-[#2563EB]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-medium text-[#18181B]">Biaya MDR / Fee</label>
                <input
                  type="text"
                  value={feeBadge}
                  onChange={(e) => setFeeBadge(e.target.value)}
                  placeholder="Contoh: MDR 0.7% / 0% Fee"
                  className="border-specular-neutral h-[38px] w-full rounded-[8px] bg-[#F7F7FA] px-3.5 text-[13px] font-medium text-[#09090B] transition-all outline-none placeholder:text-[#A1A1AA] focus-visible:ring-1 focus-visible:ring-[#2563EB]"
                />
              </div>

              <SelectField
                label="Tipe Ikon"
                value={icon}
                onValueChange={(val) => setIcon(val as PaymentIconType)}
                options={[
                  { value: "wallet", label: "Dompet / QRIS (Wallet)" },
                  { value: "dollar-sign", label: "Tunai / Cash (Dollar)" },
                  { value: "credit-card", label: "Kartu EDC / Debit (Card)" },
                ]}
                className="[&_label]:text-[13px] [&_label]:text-[#18181B]"
                triggerClassName="h-[38px] rounded-[8px] bg-[#F7F7FA] px-3 text-[13px] font-medium text-[#09090B]"
              />
            </div>
          </div>

          <div className="h-[1px] w-full bg-[#E4E4E7]" />

          {/* Footer */}
          <div className="flex min-h-[62px] items-center justify-end gap-2.5 px-5 py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="border-specular-neutral flex h-[34px] cursor-pointer items-center rounded-[8px] bg-white px-4 text-[13px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98"
            >
              Batal
            </button>

            <button
              type="submit"
              className="border-specular-primary flex h-[34px] cursor-pointer items-center rounded-[8px] px-4 text-[13px] font-semibold text-white shadow-sm transition-opacity hover:opacity-90 active:scale-98"
              style={{
                background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
              }}
            >
              Tambahkan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
