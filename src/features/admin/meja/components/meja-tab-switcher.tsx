"use client";

import { Printer, Plus, Check } from "lucide-react";

interface MejaTabSwitcherProps {
  activeTab: "daftar" | "denah";
  onTabChange: (tab: "daftar" | "denah") => void;
  onPrintAllQr?: () => void;
  onAddTable?: () => void;
  onAddArea?: () => void;
  onSaveLayout?: () => void;
}

export function MejaTabSwitcher({
  activeTab,
  onTabChange,
  onPrintAllQr,
  onAddTable,
  onAddArea,
  onSaveLayout,
}: MejaTabSwitcherProps) {
  const activeTabStyle = {
    backgroundColor: "#FFFFFF",
    border: "1px solid transparent",
    backgroundImage:
      "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, rgba(228, 228, 231, 0.9) 0%, rgba(228, 228, 231, 0.2) 100%)",
    backgroundOrigin: "border-box",
    backgroundClip: "padding-box, border-box",
  };

  const outlineBtnStyle = {
    backgroundColor: "#FFFFFF",
    border: "1px solid transparent",
    backgroundImage:
      "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
    backgroundOrigin: "border-box",
    backgroundClip: "padding-box, border-box",
  };

  const darkBtnStyle = {
    background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
  };

  return (
    <div className="flex shrink-0 flex-col items-stretch justify-between gap-3 select-none sm:flex-row sm:items-center">
      {/* Tab Switcher (Figcraft: size 324x42, bg #F4F4F5, rounded 10px, p-1) */}
      <div className="flex items-center rounded-[10px] border border-zinc-200/50 bg-[#F4F4F5] p-1">
        <button
          type="button"
          onClick={() => onTabChange("daftar")}
          className={`flex h-[34px] items-center justify-center rounded-[8px] px-3.5 text-[13px] transition-all ${
            activeTab === "daftar"
              ? "font-semibold text-[#09090B] shadow-2xs"
              : "font-medium text-[#52525B] hover:text-zinc-900"
          }`}
          style={activeTab === "daftar" ? activeTabStyle : undefined}
        >
          Daftar Meja &amp; QR (14)
        </button>
        <button
          type="button"
          onClick={() => onTabChange("denah")}
          className={`flex h-[34px] items-center justify-center rounded-[8px] px-3.5 text-[13px] transition-all ${
            activeTab === "denah"
              ? "font-semibold text-[#09090B] shadow-2xs"
              : "font-medium text-[#52525B] hover:text-zinc-900"
          }`}
          style={activeTab === "denah" ? activeTabStyle : undefined}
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
              className="flex h-[38px] items-center gap-2 rounded-[10px] px-4 text-[13px] font-medium text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
              style={outlineBtnStyle}
            >
              <Printer className="h-3.5 w-3.5 text-[#18181B]" />
              <span>Cetak Semua QR</span>
            </button>

            {/* Tambah Meja */}
            <button
              type="button"
              onClick={onAddTable}
              className="flex h-[38px] items-center gap-2 rounded-[10px] border-t border-white/20 px-4 text-[13px] font-semibold text-white shadow-[0_2px_4px_rgba(0,0,0,0.25)] transition-all hover:brightness-110 active:scale-95"
              style={darkBtnStyle}
            >
              <Plus className="h-4 w-4 text-white" />
              <span>Tambah Meja</span>
            </button>
          </>
        ) : (
          <>
            {/* Tambah Area (Figcraft Tab 2: size 137x38, bg #FFFFFF) */}
            <button
              type="button"
              onClick={onAddArea}
              className="flex h-[38px] items-center gap-2 rounded-[10px] px-4 text-[13px] font-medium text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
              style={outlineBtnStyle}
            >
              <Plus className="h-3.5 w-3.5 text-[#18181B]" />
              <span>Tambah Area</span>
            </button>

            {/* Simpan Tata Letak (Figcraft Tab 2: size 168x36, linear gradient) */}
            <button
              type="button"
              onClick={onSaveLayout}
              className="flex h-[36px] items-center gap-2 rounded-[10px] border-t border-white/20 px-4 text-[13px] font-semibold text-white shadow-[0_2px_4px_rgba(0,0,0,0.25)] transition-all hover:brightness-110 active:scale-95"
              style={darkBtnStyle}
            >
              <Check className="h-4 w-4 text-white" />
              <span>Simpan Tata Letak</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
