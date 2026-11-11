"use client";

import { useState } from "react";
import { X, Image as ImageIcon, Sparkles } from "lucide-react";
import type { AdminMenuItem, MenuCategory, KitchenStation, MenuStockStatus } from "../types";

interface AddMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: AdminMenuItem) => void;
  editItem?: AdminMenuItem | null;
}

const CATEGORIES: MenuCategory[] = [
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
  onClose: () => void;
  onSave: (item: AdminMenuItem) => void;
}

function MenuForm({ editItem, onClose, onSave }: FormProps) {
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
            className="h-[38px] rounded-[8px] border border-zinc-200 px-3 text-[13px] text-zinc-900 outline-none focus:border-zinc-400"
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
            className="h-[38px] rounded-[8px] border border-zinc-200 px-3 text-[13px] text-zinc-900 outline-none focus:border-zinc-400"
          />
        </div>
      </div>

      {/* Category & Station */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-zinc-700">Kategori</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as MenuCategory)}
            className="h-[38px] rounded-[8px] border border-zinc-200 bg-white px-3 text-[13px] text-zinc-900 outline-none focus:border-zinc-400"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-zinc-700">Kitchen Station</label>
          <select
            value={station}
            onChange={(e) => setStation(e.target.value as KitchenStation)}
            className="h-[38px] rounded-[8px] border border-zinc-200 bg-white px-3 text-[13px] text-zinc-900 outline-none focus:border-zinc-400"
          >
            {STATIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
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
            className="h-[38px] rounded-[8px] border border-zinc-200 px-3 text-[13px] text-zinc-900 outline-none focus:border-zinc-400"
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
            className="h-[38px] rounded-[8px] border border-zinc-200 px-3 text-[13px] font-semibold text-zinc-900 outline-none focus:border-zinc-400"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-zinc-700">Margin Profit</label>
          <div className="flex h-[38px] items-center rounded-[8px] border border-emerald-200 bg-emerald-50 px-3 text-[13px] font-semibold text-emerald-700">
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
            className={`h-[36px] flex-1 rounded-[8px] border text-[13px] font-semibold transition-all ${
              status === "available"
                ? "border-[#86EFAC] bg-[#DCFCE7] text-[#15803D]"
                : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            ✓ Tersedia
          </button>
          <button
            type="button"
            onClick={() => setStatus("sold_out")}
            className={`h-[36px] flex-1 rounded-[8px] border text-[13px] font-semibold transition-all ${
              status === "sold_out"
                ? "border-[#FDA4AF] bg-[#FFE4E6] text-[#E11D48]"
                : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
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
          className="h-[38px] rounded-[8px] border border-zinc-200 px-3 font-mono text-xs text-[13px] text-zinc-900 outline-none focus:border-zinc-400"
        />
      </div>

      {/* Modal Footer */}
      <div className="flex items-center justify-end gap-2.5 border-t border-zinc-100 pt-3">
        <button
          type="button"
          onClick={onClose}
          className="h-[38px] rounded-[10px] border border-zinc-200 px-4 text-[13px] font-medium text-zinc-600 transition-all hover:bg-zinc-50 active:scale-95"
        >
          Batal
        </button>
        <button
          type="submit"
          className="flex h-[38px] items-center gap-1.5 rounded-[10px] bg-[#09090B] px-5 text-[13px] font-semibold text-white shadow-sm transition-all hover:opacity-90 active:scale-95"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          <span>{editItem ? "Simpan Perubahan" : "Simpan Menu"}</span>
        </button>
      </div>
    </form>
  );
}

export function AddMenuModal({ isOpen, onClose, onSave, editItem }: AddMenuModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/40 p-4 backdrop-blur-xs duration-150 fade-in">
      <div className="flex max-h-[90vh] w-full max-w-[520px] flex-col overflow-hidden rounded-[20px] border border-[#EEF0F3] bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#EEF0F3] bg-[#FAFAFA] px-6 py-4">
          <div>
            <h3 className="text-[16px] font-semibold text-[#111827]">
              {editItem ? "Edit Katalog Menu" : "Tambah Menu Baru"}
            </h3>
            <p className="text-[12px] text-[#6B7280]">
              Kelola detail resep, harga pokok, dan stasiun dapur JaMeja
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-200/60 hover:text-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body Form keyed by item id or 'new' */}
        <MenuForm
          key={editItem ? editItem.id : "new"}
          editItem={editItem}
          onClose={onClose}
          onSave={onSave}
        />
      </div>
    </div>
  );
}
