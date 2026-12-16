"use client";

import { useState } from "react";
import { Calendar, ChevronDown, Download } from "lucide-react";

export interface CustomDateRange {
  from: string;
  to: string;
}

interface ReportsToolbarProps {
  selectedPeriod: string;
  onPeriodChange: (p: string) => void;
  dateRange: string;
  currentFrom: string;
  currentTo: string;
  onApplyCustomRange: (range: CustomDateRange | null) => void;
  outlets: Array<{ id: number; name: string }>;
  selectedOutletId?: number;
  selectedOutletName: string;
  onOutletChange: (outletId: number) => void;
  onExport: () => void;
}

const PERIOD_OPTIONS = ["Hari Ini", "7 Hari", "Bulan Ini", "Tahun Ini"];

export function ReportsToolbar({
  selectedPeriod,
  onPeriodChange,
  dateRange,
  currentFrom,
  currentTo,
  onApplyCustomRange,
  outlets,
  selectedOutletId,
  selectedOutletName,
  onOutletChange,
  onExport,
}: ReportsToolbarProps) {
  const [isOutletOpen, setIsOutletOpen] = useState(false);
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [draftFrom, setDraftFrom] = useState(currentFrom);
  const [draftTo, setDraftTo] = useState(currentTo);

  const openDatePopover = () => {
    setDraftFrom(currentFrom);
    setDraftTo(currentTo);
    setIsDateOpen((prev) => !prev);
  };

  return (
    <div className="border-specular-neutral flex min-h-[60px] shrink-0 flex-col items-stretch justify-between gap-3 rounded-[14px] bg-white p-3 px-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] select-none md:flex-row md:items-center">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="border-specular-neutral flex items-center rounded-[8px] bg-[#F1F5F9] p-1">
          {PERIOD_OPTIONS.map((period) => {
            const isActive = selectedPeriod === period;
            return (
              <button
                key={period}
                type="button"
                onClick={() => onPeriodChange(period)}
                className={`h-[28px] shrink-0 cursor-pointer rounded-[6px] px-3 text-[12px] whitespace-nowrap transition-all ${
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

        <div className="relative">
          <button
            type="button"
            onClick={openDatePopover}
            className="border-specular-neutral flex h-[36px] shrink-0 cursor-pointer items-center gap-2 rounded-[8px] bg-white px-3 text-[12px] font-medium whitespace-nowrap text-[#09090B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
          >
            <Calendar className="h-3.5 w-3.5 text-zinc-500" />
            <span>{dateRange}</span>
            <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
          </button>

          {isDateOpen && (
            <div className="border-specular-neutral absolute left-0 z-30 mt-1.5 w-64 animate-in rounded-[12px] bg-white p-3 shadow-lg duration-100 zoom-in-95 fade-in">
              <p className="mb-2 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                Rentang Tanggal Kustom
              </p>
              <div className="space-y-2">
                <label className="block text-[11.5px] font-medium text-[#52525B]">
                  Dari
                  <input
                    type="date"
                    value={draftFrom}
                    onChange={(e) => setDraftFrom(e.target.value)}
                    className="mt-1 h-8 w-full rounded-lg border border-[#E4E4E7] px-2.5 text-[12px] text-[#09090B]"
                  />
                </label>
                <label className="block text-[11.5px] font-medium text-[#52525B]">
                  Sampai
                  <input
                    type="date"
                    value={draftTo}
                    onChange={(e) => setDraftTo(e.target.value)}
                    className="mt-1 h-8 w-full rounded-lg border border-[#E4E4E7] px-2.5 text-[12px] text-[#09090B]"
                  />
                </label>
                <div className="flex justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsDateOpen(false)}
                    className="h-8 cursor-pointer rounded-lg border border-[#E4E4E7] px-2.5 text-[12px] font-medium text-[#52525B]"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={!draftFrom || !draftTo || draftFrom > draftTo}
                    onClick={() => {
                      onApplyCustomRange({ from: draftFrom, to: draftTo });
                      setIsDateOpen(false);
                    }}
                    className="h-8 cursor-pointer rounded-lg bg-[#09090B] px-3 text-[12px] font-semibold text-white disabled:opacity-40"
                  >
                    Terapkan
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5 self-end md:self-center">
        {outlets.length > 0 && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsOutletOpen((prev) => !prev)}
              className="border-specular-neutral flex h-[36px] shrink-0 cursor-pointer items-center gap-2 rounded-[8px] bg-white px-3.5 text-[12px] font-medium whitespace-nowrap text-[#09090B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
            >
              <span>{selectedOutletName}</span>
              <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
            </button>

            {isOutletOpen && (
              <div className="border-specular-neutral absolute right-0 z-30 mt-1 w-56 animate-in rounded-[10px] bg-white py-1.5 shadow-lg duration-100 zoom-in-95 fade-in">
                {outlets.map((outlet) => (
                  <button
                    key={outlet.id}
                    type="button"
                    onClick={() => {
                      onOutletChange(outlet.id);
                      setIsOutletOpen(false);
                    }}
                    className={`w-full cursor-pointer px-3 py-1.5 text-left text-xs font-medium transition-colors hover:bg-zinc-50 ${
                      selectedOutletId === outlet.id
                        ? "bg-zinc-100 font-semibold text-[#09090B]"
                        : "text-zinc-600"
                    }`}
                  >
                    {outlet.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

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
