"use client";

import { Printer, Plus, Check } from "lucide-react";

interface MejaTabSwitcherProps {
  activeTab: "daftar" | "denah";
  totalTables: number;
  onTabChange: (tab: "daftar" | "denah") => void;
  onPrintAllQr?: () => void;
  onAddTable?: () => void;
  onSaveLayout?: () => void;
  isSavingLayout?: boolean;
  hasUnsavedLayout?: boolean;
}

export function MejaTabSwitcher({
  activeTab,
  totalTables,
  onTabChange,
  onPrintAllQr,
  onAddTable,
  onSaveLayout,
  isSavingLayout = false,
  hasUnsavedLayout = false,
}: MejaTabSwitcherProps) {
  const darkBtnStyle = {
    background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
  };

  return (
    <div className="flex shrink-0 flex-col items-stretch justify-between gap-3 select-none sm:flex-row sm:items-center">
      {/* Tab Switcher (Figcraft: size 324x42, bg #F4F4F5, rounded 10px, p-1) */}
      <div className="border-specular-neutral flex items-center rounded-[10px] bg-[#F4F4F5] p-1">
        <button
          type="button"
          onClick={() => onTabChange("daftar")}
          className={`flex h-[34px] items-center justify-center rounded-[8px] px-3.5 text-[13px] transition-all ${
            activeTab === "daftar"
              ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-2xs"
              : "font-medium text-[#52525B] hover:text-zinc-900"
          }`}
        >
          Daftar Meja &amp; QR ({totalTables})
        </button>
        <button
          type="button"
          onClick={() => onTabChange("denah")}
          className={`flex h-[34px] items-center justify-center rounded-[8px] px-3.5 text-[13px] transition-all ${
            activeTab === "denah"
              ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-2xs"
              : "font-medium text-[#52525B] hover:text-zinc-900"
          }`}
        >
          Denah &amp; Tata Letak
        </button>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-2.5 self-end sm:self-center">
        {activeTab === "daftar" ? (
          <>
            {/* Cetak Semua QR */}
            <button
              type="button"
              onClick={onPrintAllQr}
              className="border-specular-neutral flex h-[38px] items-center gap-2 rounded-[10px] bg-white px-4 text-[13px] font-medium text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
            >
              <Printer className="h-3.5 w-3.5 text-[#18181B]" />
              <span>Cetak Semua QR</span>
            </button>

            {/* Tambah Meja */}
            <button
              type="button"
              onClick={onAddTable}
              className="border-specular-primary flex h-[38px] items-center gap-2 rounded-[10px] px-4 text-[13px] font-semibold text-white shadow-[0_2px_4px_rgba(0,0,0,0.25)] transition-all hover:brightness-110 active:scale-95"
              style={darkBtnStyle}
            >
              <Plus className="h-4 w-4 text-white" />
              <span>Tambah Meja</span>
            </button>
          </>
        ) : (
          <>
            {/* Tambah Meja langsung dari tab Denah */}
            <button
              type="button"
              onClick={onAddTable}
              className="border-specular-neutral flex h-[38px] cursor-pointer items-center gap-2 rounded-[10px] bg-white px-4 text-[13px] font-medium text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
            >
              <Plus className="h-3.5 w-3.5 text-[#18181B]" />
              <span>Tambah Meja</span>
            </button>

            {/* Simpan Tata Letak */}
            <button
              type="button"
              onClick={onSaveLayout}
              disabled={isSavingLayout}
              className="border-specular-primary flex h-[36px] cursor-pointer items-center gap-2 rounded-[10px] px-4 text-[13px] font-semibold text-white shadow-[0_2px_4px_rgba(0,0,0,0.25)] transition-all hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
              style={darkBtnStyle}
            >
              <Check className="h-4 w-4 text-white" />
              <span>
                {isSavingLayout
                  ? "Menyimpan..."
                  : hasUnsavedLayout
                    ? "Simpan Tata Letak *"
                    : "Simpan Tata Letak"}
              </span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
