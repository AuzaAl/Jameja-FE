"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Tag } from "lucide-react";
import { RightOverlayDrawer } from "@/components/shared/right-overlay-drawer";
import { clearFormDraft, readFormDraft, writeFormDraft } from "@/lib/form-draft";
import type { BeStationCode } from "../api";
import type { AdminMenuItem } from "../types";

const NEW_CATEGORY_DRAFT_KEY = "jameja_new_category_draft_v1";

interface NewCategoryDraft {
  newCategory: string;
  station: BeStationCode;
}

interface KelolaKategoriDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: string[];
  items: AdminMenuItem[];
  onAddCategory: (categoryName: string, station?: BeStationCode) => void | Promise<void>;
  onDeleteCategory: (categoryName: string) => void | Promise<void>;
  onSelectCategoryFilter: (categoryName: string) => void;
}

export function KelolaKategoriDrawer({
  isOpen,
  onClose,
  categories,
  items,
  onAddCategory,
  onDeleteCategory,
  onSelectCategoryFilter,
}: KelolaKategoriDrawerProps) {
  const [draft] = useState<Partial<NewCategoryDraft> | null>(() =>
    readFormDraft<NewCategoryDraft>(NEW_CATEGORY_DRAFT_KEY),
  );
  const [newCategory, setNewCategory] = useState(draft?.newCategory ?? "");
  const [station, setStation] = useState<BeStationCode>(draft?.station ?? "kitchen");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    writeFormDraft<NewCategoryDraft>(NEW_CATEGORY_DRAFT_KEY, { newCategory, station });
  }, [newCategory, station]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategory.trim();
    if (!trimmed) {
      setErrorMsg("Nama kategori wajib diisi.");
      return;
    }
    if (categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setErrorMsg("Kategori ini sudah terdaftar.");
      return;
    }
    await onAddCategory(trimmed, station);
    clearFormDraft(NEW_CATEGORY_DRAFT_KEY);
    setNewCategory("");
    setStation("kitchen");
    setErrorMsg(null);
  };

  return (
    <RightOverlayDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Kelola Kategori Menu"
      subtitle="Tambah atau kelola pengelompokan menu di katalog POS & QR"
      icon={<Tag className="h-4 w-4" />}
      maxWidthClassName="max-w-[440px]"
    >
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Form Tambah Kategori */}
        <form onSubmit={handleSubmit} className="border-b border-[#E4E4E7] p-5">
          <label className="mb-1.5 block text-[12px] font-medium text-[#18181B]">
            Tambah Kategori Baru
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => {
                setNewCategory(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Contoh: Signature Coffee / Kids Meal"
              className="h-[38px] min-w-0 flex-1 rounded-[10px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-[13px] text-[#09090B] transition-all outline-none placeholder:text-[#71717A] focus:border-[#71717A] focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
            />
            <button
              type="submit"
              className="border-specular-primary flex h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] px-4 text-[13px] font-medium text-white shadow-xs transition-opacity hover:opacity-95 active:scale-[0.98]"
              style={{
                background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
              }}
            >
              <Plus className="h-3.5 w-3.5 text-white" />
              <span>Tambah</span>
            </button>
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <span className="text-[11.5px] font-medium text-[#71717A]">Station tujuan:</span>
            {(
              [
                { value: "kitchen", label: "Dapur (KDS)" },
                { value: "bar", label: "Bar (BDS)" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStation(opt.value)}
                className={`h-[26px] cursor-pointer rounded-full px-2.5 text-[11.5px] font-medium transition-colors ${
                  station === opt.value
                    ? "border-specular-status bg-[#EFF6FF] text-[#2563EB] [--specular-color:#2563EB]"
                    : "bg-[#F4F4F5] text-[#52525B] hover:text-[#09090B]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {errorMsg && (
            <p className="mt-1.5 text-[11.5px] font-medium text-[#E11D48]">{errorMsg}</p>
          )}
        </form>

        {/* Daftar Kategori */}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
              Kategori Terdaftar ({categories.length})
            </span>
            <span className="text-[11.5px] text-[#71717A]">Klik nama untuk filter</span>
          </div>

          <div className="border-specular-neutral divide-y divide-[#F4F4F5] overflow-hidden rounded-[12px] bg-white">
            {categories.map((cat) => {
              const count = items.filter((i) => i.category === cat).length;
              return (
                <div
                  key={cat}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-zinc-50/70"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategoryFilter(cat);
                      onClose();
                    }}
                    className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 text-left"
                  >
                    <span className="truncate text-[13px] font-medium text-[#09090B]">{cat}</span>
                    <span className="rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-[11.5px] font-medium text-[#52525B] tabular-nums">
                      {count} menu
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteCategory(cat)}
                    disabled={count > 0}
                    title={
                      count > 0 ? "Kategori masih memiliki item menu" : `Hapus kategori ${cat}`
                    }
                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-[#71717A] transition-colors hover:bg-rose-50 hover:text-[#E11D48] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end border-t border-[#E4E4E7] bg-[#FAFAFA] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="border-specular-neutral flex h-[36px] cursor-pointer items-center justify-center rounded-[10px] bg-white px-4 text-[13px] font-medium text-[#18181B] shadow-2xs transition-colors hover:bg-zinc-50"
          >
            Selesai
          </button>
        </div>
      </div>
    </RightOverlayDrawer>
  );
}
