"use client";

import { useState } from "react";
import { Calendar, ChevronDown, Download } from "lucide-react";

interface ReportsToolbarProps {
  selectedPeriod: string;
  onPeriodChange: (p: string) => void;
  dateRange: string;
  onDateRangeChange?: (range: string) => void;
  selectedOutlet: string;
  onOutletChange: (outlet: string) => void;
  onExport: () => void;
}

const PERIOD_OPTIONS = ["Hari Ini", "7 Hari", "Bulan Ini", "Tahun Ini"];
const OUTLET_OPTIONS = [
  "Semua Outlet",
  "Outlet Utama (Pusat)",
  "Outlet Cabang Selatan",
  "Outlet Express",
];

export function ReportsToolbar({
  selectedPeriod,
  onPeriodChange,
  dateRange,
  onDateRangeChange,
  selectedOutlet,
  onOutletChange,
  onExport,
}: ReportsToolbarProps) {
  const [isOutletOpen, setIsOutletOpen] = useState(false);
  const [isDateOpen, setIsDateOpen] = useState(false);

  return (
    <div className="border-specular-neutral flex min-h-[60px] shrink-0 flex-col items-stretch justify-between gap-3 rounded-[14px] bg-white p-3 px-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] select-none md:flex-row md:items-center">
      {/* Left: Period Tabs + Date Range Picker */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Period Tabs */}
        <div className="border-specular-neutral flex items-center rounded-[8px] bg-[#F1F5F9] p-1">
          {PERIOD_OPTIONS.map((period) => {
            const isActive = selectedPeriod === period;
            return (
              <button
                key={period}
                type="button"
                onClick={() => onPeriodChange(period)}
                className={`h-[28px] rounded-[6px] px-3 text-[12px] transition-all ${
                  isActive
                    ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-2xs"
                    : "font-normal text-[#475569] hover:text-zinc-900"
                }`}
              >
                {period}
              </button>
            );
          })}
        </div>

        {/* Date Range Picker */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsDateOpen((prev) => !prev)}
            className="border-specular-neutral flex h-[36px] items-center gap-2 rounded-[8px] bg-white px-3 text-[12px] font-medium text-[#09090B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
          >
            <Calendar className="h-3.5 w-3.5 text-zinc-500" />
            <span>{dateRange}</span>
            <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
          </button>

          {isDateOpen && (
            <div className="border-specular-neutral absolute left-0 z-30 mt-1 w-52 animate-in rounded-[10px] bg-white py-1.5 shadow-lg duration-100 zoom-in-95 fade-in">
              <button
                type="button"
                onClick={() => {
                  onDateRangeChange?.("1 Nov - 11 Nov 2026");
                  setIsDateOpen(false);
                }}
                className="w-full bg-zinc-100 px-3 py-1.5 text-left text-xs font-semibold text-[#09090B]"
              >
                1 Nov - 11 Nov 2026 (Default)
              </button>
              <button
                type="button"
                onClick={() => {
                  onDateRangeChange?.("1 Okt - 31 Okt 2026");
                  setIsDateOpen(false);
                }}
                className="w-full px-3 py-1.5 text-left text-xs text-zinc-600 hover:bg-zinc-50"
              >
                1 Okt - 31 Okt 2026
              </button>
              <button
                type="button"
                onClick={() => setIsDateOpen(false)}
                className="w-full px-3 py-1.5 text-left text-xs text-zinc-600 hover:bg-zinc-50"
              >
                Kustom Rentang Tanggal...
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right: Outlet Dropdown + Export Button */}
      <div className="flex shrink-0 items-center gap-2.5 self-end md:self-center">
        {/* Outlet Selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsOutletOpen((prev) => !prev)}
            className="border-specular-neutral flex h-[36px] items-center gap-2 rounded-[8px] bg-white px-3.5 text-[12px] font-medium text-[#09090B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
          >
            <span>{selectedOutlet}</span>
            <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
          </button>

          {isOutletOpen && (
            <div className="border-specular-neutral absolute right-0 z-30 mt-1 w-52 animate-in rounded-[10px] bg-white py-1.5 shadow-lg duration-100 zoom-in-95 fade-in">
              {OUTLET_OPTIONS.map((outlet) => (
                <button
                  key={outlet}
                  type="button"
                  onClick={() => {
                    onOutletChange(outlet);
                    setIsOutletOpen(false);
                  }}
                  className={`w-full px-3 py-1.5 text-left text-xs font-medium transition-colors hover:bg-zinc-50 ${
                    selectedOutlet === outlet
                      ? "bg-zinc-100 font-semibold text-[#09090B]"
                      : "text-zinc-600"
                  }`}
                >
                  {outlet}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Export Laporan Button */}
        <button
          type="button"
          onClick={onExport}
          style={{
            background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
          }}
          className="border-specular-primary flex h-[36px] shrink-0 cursor-pointer items-center gap-2 rounded-[10px] px-4 text-[13px] font-semibold whitespace-nowrap text-white shadow-xs transition-all hover:opacity-95 active:scale-[0.98]"
        >
          <Download className="h-3.5 w-3.5 text-white" />
          <span>Export Laporan</span>
        </button>
      </div>
    </div>
  );
}
