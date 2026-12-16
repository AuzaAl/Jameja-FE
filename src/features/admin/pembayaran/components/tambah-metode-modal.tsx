"use client";

import { useState } from "react";
import { SelectField } from "@/components/shared/form-field";
import {
  getSupportingBrandsForKind,
  PaymentBrandStrip,
  PaymentMethodBrandBadge,
  resolveMethodBrandKind,
} from "@/components/shared/payment-brand-logos";
import { RightOverlayDrawer } from "@/components/shared/right-overlay-drawer";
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
  const [icon, setIcon] = useState<PaymentIconType>("qris");

  const previewKind = resolveMethodBrandKind({ icon, name });
  const previewBrands = getSupportingBrandsForKind(previewKind);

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
    setIcon("qris");
    onClose();
  };

  return (
    <RightOverlayDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Tambah Metode Pembayaran"
      subtitle="Tambahkan kanal pembayaran baru untuk kasir & self-service QR"
      icon={<PaymentMethodBrandBadge kind={previewKind} bankName={name} size="xs" />}
      maxWidthClassName="max-w-[460px]"
    >
      {/* Body */}
      <form onSubmit={handleSubmit} className="flex flex-1 flex-col">
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-medium text-[#18181B]">Nama Metode Pembayaran</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Contoh: QRIS Statis Meja / EDC Mandiri"
              className="h-[38px] w-full rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3.5 text-[13px] font-medium text-[#09090B] transition-all outline-none placeholder:text-[#71717A] focus:border-[#71717A] focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-medium text-[#18181B]">Deskripsi</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contoh: Verifikasi pembayaran manual via struk EDC"
              className="h-[38px] w-full rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3.5 text-[13px] font-medium text-[#09090B] transition-all outline-none placeholder:text-[#71717A] focus:border-[#71717A] focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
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
                className="h-[38px] w-full rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3.5 text-[13px] font-medium text-[#09090B] transition-all outline-none placeholder:text-[#71717A] focus:border-[#71717A] focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
              />
            </div>

            <SelectField
              label="Kategori & Logo Brand"
              value={icon}
              onValueChange={(val) => setIcon(val as PaymentIconType)}
              options={[
                { value: "qris", label: "QRIS" },
                { value: "ewallet", label: "E-Wallet (GoPay/OVO/DANA)" },
                { value: "debit", label: "Kartu Debit / EDC Bank" },
                { value: "credit", label: "Kartu Kredit (Visa/MC)" },
                { value: "cash", label: "Tunai (Rp)" },
              ]}
              className="[&_label]:text-[13px] [&_label]:text-[#18181B]"
              triggerClassName="h-[38px] rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-[13px] font-medium text-[#09090B] transition-all focus-visible:border-[#71717A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#09090B]/10"
            />
          </div>

          {/* Live Brand Preview */}
          <div className="border-specular-neutral flex items-center gap-3 rounded-xl bg-[#FAFAFA] p-3">
            <PaymentMethodBrandBadge kind={previewKind} bankName={name} size="md" />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[13px] font-semibold text-[#09090B]">
                {name.trim() || "Pratinjau Tampilan Logo"}
              </span>
              <span className="truncate text-[11.5px] text-[#71717A]">
                {description.trim() || "Logo resmi ditampilkan otomatis di Kasir & Self-Service QR"}
              </span>
              {previewBrands.length > 0 && (
                <PaymentBrandStrip brands={previewBrands} size="xs" className="mt-1.5" />
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#E4E4E7] bg-[#FAFAFA] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="border-specular-neutral flex h-[36px] cursor-pointer items-center rounded-[10px] bg-white px-4 text-[13px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98"
          >
            Batal
          </button>

          <button
            type="submit"
            className="border-specular-primary flex h-[36px] cursor-pointer items-center rounded-[10px] px-4 text-[13px] font-semibold text-white shadow-sm transition-opacity hover:opacity-90 active:scale-98"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            Tambahkan
          </button>
        </div>
      </form>
    </RightOverlayDrawer>
  );
}
