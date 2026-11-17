"use client";

import { Plus, Check } from "lucide-react";

interface UserTabSwitcherProps {
  activeTab: "daftar" | "peran";
  onTabChange: (tab: "daftar" | "peran") => void;
  staffCount: number;
  onAddStaff: () => void;
  onResetDefault: () => void;
  onSaveChanges: () => void;
}

export function UserTabSwitcher({
  activeTab,
  onTabChange,
  staffCount,
  onAddStaff,
  onResetDefault,
  onSaveChanges,
}: UserTabSwitcherProps) {
  return (
    <div className="flex shrink-0 flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
      {/* Tab Switcher Pills */}
      <div className="flex h-[42px] items-center gap-1 rounded-[10px] border border-zinc-200/50 bg-[#F4F4F5] p-1">
        {/* Tab 1: Daftar Staff */}
        <button
          type="button"
          onClick={() => onTabChange("daftar")}
          className={`flex h-[34px] cursor-pointer items-center justify-center rounded-[8px] px-3.5 text-[13px] transition-all ${
            activeTab === "daftar"
              ? "bg-white font-semibold text-[#09090B] shadow-2xs"
              : "font-medium text-[#52525B] hover:text-[#09090B]"
          }`}
          style={
            activeTab === "daftar"
              ? {
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, rgba(228, 228, 231, 0.9) 0%, rgba(228, 228, 231, 0.2) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }
              : undefined
          }
        >
          Daftar Staff ({staffCount})
        </button>

        {/* Tab 2: Peran & Hak Akses */}
        <button
          type="button"
          onClick={() => onTabChange("peran")}
          className={`flex h-[34px] cursor-pointer items-center justify-center rounded-[8px] px-3.5 text-[13px] transition-all ${
            activeTab === "peran"
              ? "bg-white font-semibold text-[#09090B] shadow-2xs"
              : "font-medium text-[#52525B] hover:text-[#09090B]"
          }`}
          style={
            activeTab === "peran"
              ? {
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, rgba(228, 228, 231, 0.9) 0%, rgba(228, 228, 231, 0.2) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }
              : undefined
          }
        >
          Peran & Hak Akses
        </button>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-2">
        {activeTab === "daftar" ? (
          /* + Tambah Staff Button */
          <button
            type="button"
            onClick={onAddStaff}
            className="flex h-[36px] cursor-pointer items-center gap-1.5 rounded-[10px] px-4 text-[13px] font-medium text-white shadow-xs transition-opacity hover:opacity-95"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            <Plus className="h-3.5 w-3.5 text-white" />
            <span>Tambah Staff</span>
          </button>
        ) : (
          /* Tab 2 Actions: Reset Default & Simpan Perubahan */
          <>
            <button
              type="button"
              onClick={onResetDefault}
              className="flex h-[36px] cursor-pointer items-center rounded-[10px] bg-white px-4 text-[13px] font-medium text-[#18181B] shadow-2xs transition-colors hover:bg-zinc-50"
              style={{
                border: "1px solid transparent",
                backgroundImage:
                  "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                backgroundOrigin: "border-box",
                backgroundClip: "padding-box, border-box",
              }}
            >
              Reset Default
            </button>
            <button
              type="button"
              onClick={onSaveChanges}
              className="flex h-[36px] cursor-pointer items-center gap-1.5 rounded-[10px] px-4 text-[13px] font-medium text-white shadow-xs transition-opacity hover:opacity-95"
              style={{
                background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
              }}
            >
              <Check className="h-3.5 w-3.5 stroke-[2.5] text-white" />
              <span>Simpan Perubahan</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
