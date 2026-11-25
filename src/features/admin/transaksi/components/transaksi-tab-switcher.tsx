"use client";

import Link from "next/link";
import type { Route } from "next";
import { Download, ExternalLink } from "lucide-react";

interface TransaksiTabSwitcherProps {
  activeTab: "transaksi" | "sesi";
  onTabChange: (tab: "transaksi" | "sesi") => void;
  transaksiCount: number;
  sesiCount: number;
  onExportCsv: () => void;
}

export function TransaksiTabSwitcher({
  activeTab,
  onTabChange,
  transaksiCount,
  sesiCount,
  onExportCsv,
}: TransaksiTabSwitcherProps) {
  return (
    <div className="flex shrink-0 flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
      {/* Tab Switcher Pills */}
      <div className="border-specular-neutral flex h-[42px] items-center gap-1 rounded-[10px] bg-[#F4F4F5] p-1">
        <button
          type="button"
          onClick={() => onTabChange("transaksi")}
          className={`flex h-[34px] cursor-pointer items-center justify-center rounded-[8px] px-3.5 text-[13px] transition-all ${
            activeTab === "transaksi"
              ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-2xs"
              : "font-medium text-[#52525B] hover:text-[#09090B]"
          }`}
        >
          Riwayat Transaksi ({transaksiCount})
        </button>

        <button
          type="button"
          onClick={() => onTabChange("sesi")}
          className={`flex h-[34px] cursor-pointer items-center justify-center rounded-[8px] px-3.5 text-[13px] transition-all ${
            activeTab === "sesi"
              ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-2xs"
              : "font-medium text-[#52525B] hover:text-[#09090B]"
          }`}
        >
          Sesi Meja &amp; Shift ({sesiCount})
        </button>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onExportCsv}
          className="border-specular-neutral flex h-[36px] cursor-pointer items-center gap-1.5 rounded-[10px] bg-white px-4 text-[13px] font-medium text-[#18181B] shadow-2xs transition-colors hover:bg-zinc-50 active:scale-[0.99]"
        >
          <Download className="h-3.5 w-3.5 text-[#52525B]" />
          <span>Export CSV</span>
        </button>

        <Link
          href={"/pos/transaksi" as Route}
          className="border-specular-primary flex h-[36px] cursor-pointer items-center gap-1.5 rounded-[10px] px-4 text-[13px] font-medium text-white shadow-xs transition-opacity hover:opacity-95"
          style={{
            background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
          }}
        >
          <ExternalLink className="h-3.5 w-3.5 text-white" />
          <span>Buka POS Kasir</span>
        </Link>
      </div>
    </div>
  );
}
