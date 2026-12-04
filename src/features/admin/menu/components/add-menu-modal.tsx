"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Image as ImageIcon, RotateCcw, Save, Trash2, Upload, Utensils } from "lucide-react";
import { SelectField } from "@/components/shared/form-field";
import { RightOverlayDrawer } from "@/components/shared/right-overlay-drawer";
import type { MenuCategoryDto } from "../api";
import type { AdminMenuItem, MenuCategory, KitchenStation, MenuStockStatus } from "../types";

const NEW_MENU_DRAFT_STORAGE_KEY = "jameja_new_menu_draft_v1";

interface NewMenuDraft {
  name: string;
  sku: string;
  category: MenuCategory;
  categoryId?: number;
  station: KitchenStation;
  costPrice: number;
  sellingPrice: number;
  status: MenuStockStatus;
}

function readNewMenuDraft(): Partial<NewMenuDraft> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(NEW_MENU_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as Partial<NewMenuDraft>) : null;
  } catch {
    return null;
  }
}

function writeNewMenuDraft(draft: NewMenuDraft): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(NEW_MENU_DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota or private browsing restrictions.
  }
}

export function clearNewMenuDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(NEW_MENU_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export interface AddMenuSubmitMeta {
  categoryId?: number;
  photoFile?: File | null;
  removePhoto?: boolean;
}

interface AddMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: AdminMenuItem, meta?: AddMenuSubmitMeta) => void | Promise<void>;
  editItem?: AdminMenuItem | null;
  categories?: string[];
  categoryOptions?: MenuCategoryDto[];
  isSubmitting?: boolean;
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
  categoryOptions?: MenuCategoryDto[];
  isSubmitting?: boolean;
  onClose: () => void;
  onSave: (item: AdminMenuItem, meta?: AddMenuSubmitMeta) => void | Promise<void>;
}

function MenuForm({
  editItem,
  categories,
  categoryOptions,
  isSubmitting = false,
  onClose,
  onSave,
}: FormProps) {
  const [draftSnapshot] = useState<Partial<NewMenuDraft> | null>(() =>
    editItem ? null : readNewMenuDraft(),
  );

  const defaultCategory =
    editItem?.category ??
    draftSnapshot?.category ??
    categoryOptions?.[0]?.name ??
    categories[0] ??
    "Curries & Mains";
  const matchedOption = categoryOptions?.find((cat) => cat.name === defaultCategory);

  const [name, setName] = useState(editItem?.name ?? draftSnapshot?.name ?? "");
  const [sku, setSku] = useState(editItem?.sku ?? draftSnapshot?.sku ?? "MENU-BARU");
  const [category, setCategory] = useState<MenuCategory>(defaultCategory);
  const [categoryId, setCategoryId] = useState<number | undefined>(
    editItem?.categoryId ??
      draftSnapshot?.categoryId ??
      matchedOption?.id ??
      categoryOptions?.[0]?.id,
  );
  const [station, setStation] = useState<KitchenStation>(
    editItem?.station ?? draftSnapshot?.station ?? matchedOption?.station_label ?? "Dapur",
  );
  const [costPrice, setCostPrice] = useState<number>(
    editItem?.costPrice ?? draftSnapshot?.costPrice ?? 0,
  );
  const [sellingPrice, setSellingPrice] = useState<number>(
    editItem?.sellingPrice ?? draftSnapshot?.sellingPrice ?? 45000,
  );
  const [status, setStatus] = useState<MenuStockStatus>(
    editItem?.status ?? draftSnapshot?.status ?? "available",
  );
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);

  // Revoke previous object URL cleanly whenever preview changes or drawer unmounts
  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  // Persist unsaved new-menu inputs in sessionStorage so accidental drawer closes keep user input
  useEffect(() => {
    if (editItem) return;
    writeNewMenuDraft({
      name,
      sku,
      category,
      categoryId,
      station,
      costPrice,
      sellingPrice,
      status,
    });
  }, [editItem, name, sku, category, categoryId, station, costPrice, sellingPrice, status]);

  const effectivePreviewUrl =
    localPreviewUrl ?? (!removePhoto ? (editItem?.photoUrl ?? null) : null);

  const hasUnsavedDraft =
    !editItem &&
    (name.trim() !== "" ||
      sku !== "MENU-BARU" ||
      costPrice !== 0 ||
      sellingPrice !== 45000 ||
      status !== "available" ||
      Boolean(photoFile));

  const handleResetDraft = () => {
    clearNewMenuDraft();
    const fallbackCategory = categoryOptions?.[0]?.name ?? categories[0] ?? "Curries & Mains";
    const fallbackOpt = categoryOptions?.find((cat) => cat.name === fallbackCategory);
    setName("");
    setSku("MENU-BARU");
    setCategory(fallbackCategory);
    setCategoryId(fallbackOpt?.id);
    setStation(fallbackOpt?.station_label ?? "Dapur");
    setCostPrice(0);
    setSellingPrice(45000);
    setStatus("available");
    setPhotoFile(null);
    setLocalPreviewUrl(null);
    setRemovePhoto(false);
  };

  // Resolve defaults dynamically if categoryOptions finishes loading after the modal opens
  const resolvedOption =
    categoryOptions?.find((opt) => opt.name === category) ??
    (!editItem ? categoryOptions?.[0] : undefined);
  const effectiveCategory = resolvedOption?.name ?? category;
  const effectiveCategoryId = categoryId ?? resolvedOption?.id;
  const effectiveStation =
    station !== "Dapur" || !resolvedOption
      ? station
      : resolvedOption.station_label || (resolvedOption.station === "bar" ? "Bar" : "Dapur");

  const marginPercent =
    sellingPrice > 0 ? Number((((sellingPrice - costPrice) / sellingPrice) * 100).toFixed(1)) : 0;

  const handleCategoryChange = (val: string) => {
    setCategory(val);
    const found = categoryOptions?.find((opt) => opt.name === val);
    if (found) {
      setCategoryId(found.id);
      setStation(found.station_label || (found.station === "bar" ? "Bar" : "Dapur"));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newItem: AdminMenuItem = {
      id: editItem ? editItem.id : `item-${Date.now()}`,
      categoryId: effectiveCategoryId,
      sku: sku.trim() || `MENU-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      category: effectiveCategory,
      station: effectiveStation,
      costPrice: Number(costPrice) || 0,
      sellingPrice: Number(sellingPrice) || 0,
      marginPercent,
      status,
      image: editItem?.image ?? "",
      photoUrl: removePhoto ? null : editItem?.photoUrl,
    };

    try {
      await onSave(newItem, { categoryId: effectiveCategoryId, photoFile, removePhoto });
      clearNewMenuDraft();
      onClose();
    } catch {
      // Mutation onError handles user feedback cleanly without closing the drawer.
    }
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
          value={effectiveCategory}
          onValueChange={handleCategoryChange}
          options={categories.map((cat) => ({ value: cat, label: cat }))}
          className="[&_label]:text-[12px] [&_label]:text-zinc-700"
          triggerClassName="h-[38px] rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-[13px] text-zinc-900 transition-all focus-visible:border-[#71717A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#09090B]/10"
        />
        {categoryOptions ? (
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-medium text-zinc-700">Kitchen Station</label>
            <div className="flex h-[38px] items-center rounded-[8px] border border-[#E4E4E7] bg-[#F4F4F5] px-3 text-[13px] font-medium text-zinc-700">
              {effectiveStation} (otomatis dari kategori)
            </div>
          </div>
        ) : (
          <SelectField
            label="Kitchen Station"
            value={effectiveStation}
            onValueChange={(val) => setStation(val as KitchenStation)}
            options={STATIONS.map((st) => ({ value: st, label: st }))}
            className="[&_label]:text-[12px] [&_label]:text-zinc-700"
            triggerClassName="h-[38px] rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-[13px] text-zinc-900 transition-all focus-visible:border-[#71717A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#09090B]/10"
          />
        )}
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

      {/* Photo Upload & Live Preview */}
      <div className="flex flex-col gap-2">
        <label className="flex items-center gap-1.5 text-[12px] font-medium text-zinc-700">
          <ImageIcon className="h-3.5 w-3.5 text-zinc-500" />
          <span>Foto Menu (JPG, PNG, WEBP maks. 5MB)</span>
        </label>
        <div className="flex items-center gap-3">
          {effectivePreviewUrl ? (
            <div className="border-specular-neutral relative h-[52px] w-[52px] shrink-0 overflow-hidden rounded-[8px] bg-zinc-100">
              <Image
                src={effectivePreviewUrl}
                alt="Preview foto menu"
                width={52}
                height={52}
                unoptimized
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="border-specular-neutral flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[8px] bg-[#F8F8FA] text-zinc-400">
              <ImageIcon className="h-5 w-5" />
            </div>
          )}

          <div className="flex min-w-0 flex-1 items-center gap-2">
            <label className="border-specular-neutral flex h-[38px] min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-[8px] bg-[#F8F8FA] px-3 text-[12.5px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100">
              <Upload className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
              <span className="truncate">
                {photoFile
                  ? photoFile.name
                  : removePhoto
                    ? "Foto akan dihapus"
                    : editItem?.photoUrl
                      ? "Ganti foto menu tersimpan"
                      : "Pilih file foto..."}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  setPhotoFile(file);
                  setLocalPreviewUrl(file ? URL.createObjectURL(file) : null);
                  if (file) setRemovePhoto(false);
                }}
              />
            </label>
            {(photoFile || (editItem?.photoUrl && !removePhoto)) && (
              <button
                type="button"
                onClick={() => {
                  setPhotoFile(null);
                  setLocalPreviewUrl(null);
                  setRemovePhoto(true);
                }}
                className="border-specular-neutral flex h-[38px] shrink-0 cursor-pointer items-center gap-1 rounded-[8px] bg-white px-3 text-[12px] font-medium text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Hapus</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Drawer Footer */}
      <div className="mt-auto flex items-center justify-between gap-2.5 border-t border-[#E4E4E7] pt-4">
        <div>
          {hasUnsavedDraft && (
            <button
              type="button"
              onClick={handleResetDraft}
              disabled={isSubmitting}
              className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[12px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Draft</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="border-specular-neutral h-[38px] cursor-pointer rounded-[10px] bg-white px-4 text-[13px] font-medium text-zinc-600 transition-all hover:bg-zinc-50 active:scale-95 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSubmitting || (categoryOptions !== undefined && !effectiveCategoryId)}
            className="border-specular-primary flex h-[38px] cursor-pointer items-center gap-1.5 rounded-[10px] px-5 text-[13px] font-semibold text-white shadow-sm transition-opacity hover:opacity-90 active:scale-95 disabled:opacity-60"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            <Save className="h-3.5 w-3.5 text-white" />
            <span>
              {isSubmitting ? "Menyimpan..." : editItem ? "Simpan Perubahan" : "Simpan Menu"}
            </span>
          </button>
        </div>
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
  categoryOptions,
  isSubmitting = false,
}: AddMenuModalProps) {
  // Keep form session identity stable if a failed photo upload promotes a new menu into edit mode.
  const [formSessionKey] = useState(() => (editItem ? `edit-${editItem.id}` : "new"));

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
        key={formSessionKey}
        editItem={editItem}
        categories={categories}
        categoryOptions={categoryOptions}
        isSubmitting={isSubmitting}
        onClose={onClose}
        onSave={onSave}
      />
    </RightOverlayDrawer>
  );
}
