"use client";

import Link from "next/link";
import type { Route } from "next";
import { ArrowRight, Plus } from "lucide-react";

interface UserTabSwitcherProps {
  activeTab: "daftar" | "peran";
  onTabChange: (tab: "daftar" | "peran") => void;
  staffCount: number;
  onAddStaff: () => void;
}

export function UserTabSwitcher({
  activeTab,
  onTabChange,
  staffCount,
  onAddStaff,
}: UserTabSwitcherProps) {
  return (
    <div className="flex shrink-0 flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
      {/* Tab Switcher Pills */}
      <div className="border-specular-neutral flex h-[42px] items-center gap-1 rounded-[10px] bg-[#F4F4F5] p-1">
        <button
          type="button"
          onClick={() => onTabChange("daftar")}
          className={`flex h-[34px] cursor-pointer items-center justify-center rounded-[8px] px-3.5 text-[13px] transition-all focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none ${
            activeTab === "daftar"
              ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-2xs"
              : "font-medium text-[#52525B] hover:text-[#09090B]"
          }`}
        >
          Daftar Staff ({staffCount})
        </button>

        <button
          type="button"
          onClick={() => onTabChange("peran")}
          className={`flex h-[34px] cursor-pointer items-center justify-center rounded-[8px] px-3.5 text-[13px] transition-all focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none ${
            activeTab === "peran"
              ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-2xs"
              : "font-medium text-[#52525B] hover:text-[#09090B]"
          }`}
        >
          Peran &amp; Hak Akses
        </button>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-2">
        {activeTab === "daftar" ? (
          <button
            type="button"
            onClick={onAddStaff}
            className="border-specular-primary flex h-[36px] cursor-pointer items-center gap-1.5 rounded-[10px] px-4 text-[13px] font-medium text-white shadow-xs transition-opacity hover:opacity-95 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            <Plus className="h-3.5 w-3.5 text-white" />
            <span>Tambah Staff</span>
          </button>
        ) : (
          <Link
            href={"/admin/settings/roles" as Route}
            className="border-specular-neutral flex h-[36px] items-center gap-1.5 rounded-[10px] bg-white px-4 text-[13px] font-medium text-[#18181B] shadow-2xs transition-colors hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none"
          >
            <span>Ubah Hak Akses</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#52525B]" />
          </Link>
        )}
      </div>
    </div>
  );
}
