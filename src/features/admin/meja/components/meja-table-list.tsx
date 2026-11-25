"use client";

import type { CSSProperties } from "react";
import type { AdminTableItem } from "../types";
import { TABLE_STATUS_THEMES, getTableVisualStatus } from "../status-themes";

interface MejaTableListProps {
  tables: AdminTableItem[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onSelectTableQr: (table: AdminTableItem) => void;
}

export function MejaTableList({
  tables,
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
  onSelectTableQr,
}: MejaTableListProps) {
  const startIndex = (currentPage - 1) * 10 + 1;
  const endIndex = Math.min(currentPage * 10, totalItems);

  return (
    <div className="flex min-h-0 flex-1 flex-col select-none">
      {/* Table Header (Figcraft: size 984x37, bg #FAFAFA, pad 12px 20px) */}
      <div className="flex items-center justify-between border-y border-[#E4E4E7] bg-[#FAFAFA] px-5 py-3 text-[11px] font-semibold tracking-wider text-[#71717A]">
        <div className="w-[220px]">MEJA</div>
        <div className="w-[220px]">AREA / ZONA</div>
        <div className="w-[130px]">KAPASITAS</div>
        <div className="w-[140px]">STATUS QR</div>
        <div className="w-[120px]">SCAN HARI INI</div>
        <div className="w-[104px] shrink-0 text-right">AKSI</div>
      </div>

      {/* Table Rows */}
      <div className="flex-1 divide-y divide-[#F4F4F5] overflow-y-auto">
        {tables.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center text-[#71717A]">
            <span className="text-[14px] font-medium">Tidak ada meja ditemukan</span>
            <span className="mt-1 text-[12px] text-[#A1A1AA]">
              Coba gunakan kata kunci pencarian atau filter lain.
            </span>
          </div>
        ) : (
          tables.map((table) => {
            const isActive = table.status === "QR Aktif";
            const visualStatus = getTableVisualStatus(table);
            const theme = TABLE_STATUS_THEMES[visualStatus];

            return (
              <div
                key={table.id}
                className="flex h-[58px] items-center justify-between px-5 py-3 transition-colors hover:bg-[#FAFAFA]"
              >
                {/* Col Meja (Figcraft: width 220px, badge 34x34, text 14px SemiBold) */}
                <div className="flex w-[220px] min-w-0 items-center gap-2.5">
                  <div
                    title={`Status Denah: ${visualStatus}`}
                    style={
                      {
                        backgroundColor: theme.bodyBg,
                        color: theme.codeColor,
                        "--specular-color": theme.strokeTop,
                      } as CSSProperties
                    }
                    className="border-specular-status flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[8px] text-[11px] font-semibold transition-colors"
                  >
                    {table.code}
                  </div>
                  <span className="truncate text-[14px] font-semibold text-[#09090B]">
                    {table.name}
                  </span>
                </div>

                {/* Col Area (Figcraft: width 220px, text 13px Medium #18181B) */}
                <div className="w-[220px] truncate text-[13px] font-medium text-[#18181B]">
                  {table.area}
                </div>

                {/* Col Cap (Figcraft: width 130px, text 13px Regular #52525B) */}
                <div className="w-[130px] text-[13px] font-normal text-[#52525B]">
                  {table.capacity} Kursi
                </div>

                {/* Col QR (Figcraft: width 140px, badge 80x23 rounded-full, text 12px Medium) */}
                <div className="w-[140px]">
                  {isActive ? (
                    <div className="inline-flex h-[23px] items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 text-[12px] font-medium text-[#065F46]">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#065F46]" />
                      <span>QR Aktif</span>
                    </div>
                  ) : (
                    <div className="inline-flex h-[23px] items-center gap-1.5 rounded-full bg-[#F4F4F5] px-2.5 text-[12px] font-medium text-[#52525B]">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#52525B]" />
                      <span>Nonaktif</span>
                    </div>
                  )}
                </div>

                {/* Col Scans (Figcraft: width 120px, text 13px Medium #52525B) */}
                <div className="w-[120px] text-[13px] font-medium text-[#52525B]">
                  {table.todayScans}&times;
                </div>

                {/* Col Action (Figcraft: width 104px shrink-0 text-right, btn rounded 8px) */}
                <div className="w-[104px] shrink-0 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onSelectTableQr(table)}
                    className="border-specular-neutral inline-flex h-[29px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-white px-3 text-[12px] font-medium whitespace-nowrap text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
                  >
                    QR &amp; Detail
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Table Footer (Figcraft: size 984x47, pad 12px 20px) */}
      <div className="flex h-[47px] items-center justify-between border-t border-[#E4E4E7] bg-white px-5 py-3">
        {/* Left: Info Text (Figcraft: text 12px Regular #71717A) */}
        <span className="text-[12px] text-[#71717A]">
          Menampilkan {totalItems > 0 ? `${startIndex}–${endIndex}` : "0"} dari {totalItems} meja
          terdaftar
        </span>

        {/* Right: Pager (Figcraft: 1 active blue, 2 inactive gray) */}
        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
              const isPageActive = currentPage === page;
              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => onPageChange(page)}
                  className={`flex h-[23px] min-w-[26px] items-center justify-center rounded-[6px] px-2.5 text-[12px] transition-all ${
                    isPageActive
                      ? "border-specular-status bg-[#EFF6FF] font-semibold text-[#2563EB] shadow-2xs [--specular-color:#2563EB]"
                      : "bg-[#F4F4F5] font-medium text-[#52525B] hover:bg-zinc-200"
                  }`}
                >
                  {page}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
