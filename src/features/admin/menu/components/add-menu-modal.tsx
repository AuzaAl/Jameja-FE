"use client";

import { useState } from "react";
import { Image as ImageIcon, Sparkles, Utensils } from "lucide-react";
import { SelectField } from "@/components/shared/form-field";
import { RightOverlayDrawer } from "@/components/shared/right-overlay-drawer";
import type { AdminMenuItem, MenuCategory, KitchenStation, MenuStockStatus } from "../types";

interface AddMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: AdminMenuItem) => void;
  editItem?: AdminMenuItem | null;
  categories?: string[];
}

const DEFAULT_CATEGORIES: MenuCategory[] = [
  "Curries & Mains",
  "Tandoor & Grill",
  "Breads & Naan",
  "Beverages",
  "Appetizers & Snacks",
  "Desserts",
];

const STATIONS: KitchenStation[] = [
  "Curry Station",
  "Grill Station",
  "Tandoor Station",
  "Bar & Drinks",
  "Fry Station",
  "Dessert Station",
];

interface FormProps {
  editItem?: AdminMenuItem | null;
  categories: string[];
  onClose: () => void;
  onSave: (item: AdminMenuItem) => void;
}

function MenuForm({ editItem, categories, onClose, onSave }: FormProps) {
  const [name, setName] = useState(editItem?.name ?? "");
  const [sku, setSku] = useState(editItem?.sku ?? "SKU-NEW-01");
  const [category, setCategory] = useState<MenuCategory>(editItem?.category ?? "Curries & Mains");
  const [station, setStation] = useState<KitchenStation>(editItem?.station ?? "Curry Station");
  const [costPrice, setCostPrice] = useState<number>(editItem?.costPrice ?? 20000);
  const [sellingPrice, setSellingPrice] = useState<number>(editItem?.sellingPrice ?? 45000);
  const [status, setStatus] = useState<MenuStockStatus>(editItem?.status ?? "available");
  const [image, setImage] = useState(
    editItem?.image ??
      "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=600&auto=format&fit=crop&q=80",
  );

  const marginPercent =
    sellingPrice > 0 ? Number((((sellingPrice - costPrice) / sellingPrice) * 100).toFixed(1)) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newItem: AdminMenuItem = {
      id: editItem ? editItem.id : `item-${Date.now()}`,
      sku: sku.trim() || `SKU-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      category,
      station,
      costPrice: Number(costPrice) || 0,
      sellingPrice: Number(sellingPrice) || 0,
      marginPercent,
      status,
      image:
        image.trim() ||
        "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=600&auto=format&fit=crop&q=80",
    };

    onSave(newItem);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4 overflow-y-auto p-6">
      {/* Name & SKU */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label className="text-[12px] font-medium text-zinc-700">Nama Menu</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Chicken Biryani Special"
            className="h-[38px] rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-[13px] text-zinc-900 transition-all outline-none placeholder:text-[#71717A] focus:border-[#71717A] focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-zinc-700">Kode SKU</label>
          <input
            type="text"
            required
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            placeholder="SKU-CUR-01"
            className="h-[38px] rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-[13px] text-zinc-900 transition-all outline-none placeholder:text-[#71717A] focus:border-[#71717A] focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
          />
        </div>
      </div>

      {/* Category & Station */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SelectField
          label="Kategori"
          value={category}
          onValueChange={(val) => setCategory(val as MenuCategory)}
          options={categories.map((cat) => ({ value: cat, label: cat }))}
          className="[&_label]:text-[12px] [&_label]:text-zinc-700"
          triggerClassName="h-[38px] rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-[13px] text-zinc-900 transition-all focus-visible:border-[#71717A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#09090B]/10"
        />
        <SelectField
          label="Kitchen Station"
          value={station}
          onValueChange={(val) => setStation(val as KitchenStation)}
          options={STATIONS.map((st) => ({ value: st, label: st }))}
          className="[&_label]:text-[12px] [&_label]:text-zinc-700"
          triggerClassName="h-[38px] rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-[13px] text-zinc-900 transition-all focus-visible:border-[#71717A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#09090B]/10"
        />
      </div>

      {/* Cost Price, Selling Price & Calculated Margin */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-zinc-700">HPP / Modal (Rp)</label>
          <input
            type="number"
            min={0}
            step={500}
            required
            value={costPrice}
            onChange={(e) => setCostPrice(Number(e.target.value))}
            className="h-[38px] rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-[13px] text-zinc-900 tabular-nums transition-all outline-none focus:border-[#71717A] focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-zinc-700">Harga Jual (Rp)</label>
          <input
            type="number"
            min={0}
            step={500}
            required
            value={sellingPrice}
            onChange={(e) => setSellingPrice(Number(e.target.value))}
            className="h-[38px] rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-[13px] font-semibold text-zinc-900 tabular-nums transition-all outline-none focus:border-[#71717A] focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-zinc-700">Margin Profit</label>
          <div className="border-specular-status flex h-[38px] items-center rounded-[8px] bg-emerald-50 px-3 text-[13px] font-semibold text-emerald-700 [--specular-color:#10B981]">
            +{marginPercent}%
          </div>
        </div>
      </div>

      {/* Status Stok */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[12px] font-medium text-zinc-700">Status Awal</label>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setStatus("available")}
            className={`h-[36px] flex-1 rounded-[8px] text-[13px] font-semibold transition-all ${
              status === "available"
                ? "border-specular-status bg-[#DCFCE7] text-[#15803D] [--specular-color:#15803D]"
                : "border-specular-neutral bg-white text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            ✓ Tersedia
          </button>
          <button
            type="button"
            onClick={() => setStatus("sold_out")}
            className={`h-[36px] flex-1 rounded-[8px] text-[13px] font-semibold transition-all ${
              status === "sold_out"
                ? "border-specular-status bg-[#FFE4E6] text-[#E11D48] [--specular-color:#E11D48]"
                : "border-specular-neutral bg-white text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            ✕ Habis / Sold Out
          </button>
        </div>
      </div>

      {/* Photo URL */}
      <div className="flex flex-col gap-1.5">
        <label className="flex items-center gap-1.5 text-[12px] font-medium text-zinc-700">
          <ImageIcon className="h-3.5 w-3.5 text-zinc-500" />
          <span>Foto Makanan (URL)</span>
        </label>
        <input
          type="url"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          placeholder="https://..."
          className="h-[38px] rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 font-mono text-[13px] text-zinc-900 transition-all outline-none placeholder:text-[#71717A] focus:border-[#71717A] focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
        />
      </div>

      {/* Drawer Footer */}
      <div className="mt-auto flex items-center justify-end gap-2.5 border-t border-[#E4E4E7] pt-4">
        <button
          type="button"
          onClick={onClose}
          className="border-specular-neutral h-[38px] cursor-pointer rounded-[10px] bg-white px-4 text-[13px] font-medium text-zinc-600 transition-all hover:bg-zinc-50 active:scale-95"
        >
          Batal
        </button>
        <button
          type="submit"
          className="border-specular-primary flex h-[38px] cursor-pointer items-center gap-1.5 rounded-[10px] px-5 text-[13px] font-semibold text-white shadow-sm transition-opacity hover:opacity-90 active:scale-95"
          style={{
            background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
          }}
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          <span>{editItem ? "Simpan Perubahan" : "Simpan Menu"}</span>
        </button>
      </div>
    </form>
  );
}

export function AddMenuModal({
  isOpen,
  onClose,
  onSave,
  editItem,
  categories = DEFAULT_CATEGORIES,
}: AddMenuModalProps) {
  return (
    <RightOverlayDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={editItem ? "Edit Katalog Menu" : "Tambah Menu Baru"}
      subtitle="Kelola detail resep, harga pokok, dan stasiun dapur JaMeja"
      icon={<Utensils className="h-4 w-4" />}
      maxWidthClassName="max-w-[520px]"
    >
      <MenuForm
        key={editItem ? editItem.id : "new"}
        editItem={editItem}
        categories={categories}
        onClose={onClose}
        onSave={onSave}
      />
    </RightOverlayDrawer>
  );
}
