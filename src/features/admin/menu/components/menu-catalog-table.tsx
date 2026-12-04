"use client";

import { useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  MoreHorizontal,
  ChevronDown,
  Edit2,
  Trash2,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AdminMenuItem } from "../types";

interface MenuCatalogTableProps {
  items: AdminMenuItem[];
  searchQuery?: string;
  onToggleStatus: (id: string) => void;
  onEditItem: (item: AdminMenuItem) => void;
  onDeleteItem: (id: string) => void;
  selectedStation: string;
  onStationChange: (station: string) => void;
  stations?: string[];
  canManageCatalog?: boolean;
}

const STATION_OPTIONS: string[] = [
  "Semua Station",
  "Curry Station",
  "Grill Station",
  "Tandoor Station",
  "Bar & Drinks",
  "Fry Station",
  "Dessert Station",
];

const ITEMS_PER_PAGE = 8;

function formatRupiah(amount: number): string {
  return "Rp " + amount.toLocaleString("id-ID");
}

export function MenuCatalogTable({
  items,
  searchQuery = "",
  onToggleStatus,
  onEditItem,
  onDeleteItem,
  selectedStation,
  onStationChange,
  stations,
  canManageCatalog = true,
}: MenuCatalogTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const stationOptions = stations ? ["Semua Station", ...stations] : STATION_OPTIONS;

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, totalItems);
  const currentItems = items.slice(startIndex, endIndex);

  return (
    <div className="border-specular-neutral flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs select-none">
      {/* Table Card Header */}
      <div className="flex shrink-0 flex-col justify-between gap-2.5 border-b border-[#E4E4E7] px-5 py-3.5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-[15px] font-semibold text-[#09090B]">
            Katalog Menu &amp; Resep Aktif
          </h2>
          <p className="text-[12px] font-normal text-[#71717A]">
            {searchQuery.trim()
              ? `Ditemukan ${totalItems} menu yang cocok dengan "${searchQuery}"`
              : `Menampilkan ${totalItems} menu aktif lintas kitchen & bar station`}
          </p>
        </div>

        {/* Station Filter Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="border-specular-neutral flex h-[32px] shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-[8px] bg-[#F8F8FA] px-3 text-[12px] font-medium whitespace-nowrap text-[#18181B] shadow-2xs transition-colors hover:bg-zinc-100 active:scale-[0.98] sm:self-auto"
            >
              <span>
                {selectedStation === "Semua Station" ? "Filter Kitchen Station" : selectedStation}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[#71717A]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-48 rounded-[12px] bg-white p-1.5 shadow-[0_8px_20px_-4px_rgba(9,9,11,0.12)]"
          >
            {stationOptions.map((st) => (
              <DropdownMenuItem
                key={st}
                onSelect={() => {
                  onStationChange(st);
                  setCurrentPage(1);
                }}
                className={`cursor-pointer rounded-[8px] px-2.5 py-1.5 text-[12.5px] ${
                  selectedStation === st
                    ? "bg-[#F4F4F5] font-semibold text-[#09090B]"
                    : "font-normal text-[#52525B] hover:text-[#09090B]"
                }`}
              >
                {st}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Single Scrollable Semantic Table */}
      <div className="no-scrollbar flex-1 overflow-x-auto overflow-y-auto">
        <table className="w-full min-w-[880px] border-collapse text-left">
          <thead className="sticky top-0 z-10 bg-[#FAFAFA]">
            <tr className="border-b border-[#E4E4E7]">
              <th className="px-5 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                MENU &amp; SKU
              </th>
              <th className="w-[155px] px-3 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                KATEGORI
              </th>
              <th className="w-[110px] px-3 py-2.5 text-right text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                HPP / MODAL
              </th>
              <th className="w-[115px] px-3 py-2.5 text-right text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                HARGA JUAL
              </th>
              <th className="w-[90px] px-3 py-2.5 text-right text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                MARGIN
              </th>
              <th className="w-[140px] px-3 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                KITCHEN STATION
              </th>
              <th className="w-[125px] px-3 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                STATUS STOK
              </th>
              <th className="w-[72px] px-5 py-2.5 text-right text-[11px] font-semibold tracking-wider whitespace-nowrap text-[#71717A] uppercase">
                AKSI
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F4F4F5]">
            {currentItems.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center text-[#71717A]">
                    <AlertCircle className="mb-2 h-8 w-8 text-zinc-300" />
                    <p className="text-[13.5px] font-medium text-[#18181B]">
                      Tidak ada menu yang cocok
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#71717A]">
                      Coba ubah kata kunci pencarian atau filter kategori/stasiun.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              currentItems.map((item) => {
                const isAvailable = item.status === "available";

                return (
                  <tr key={item.id} className="group transition-colors hover:bg-zinc-50/70">
                    {/* MENU & SKU */}
                    <td className="px-5 py-2.5">
                      <div className="flex items-center gap-3">
                        <div className="border-specular-neutral relative h-10 w-10 shrink-0 overflow-hidden rounded-[8px] bg-zinc-100">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="40px"
                            className="object-cover transition-transform duration-200 group-hover:scale-105"
                          />
                        </div>
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-[13px] font-semibold text-[#09090B]">
                            {item.name}
                          </span>
                          <span className="font-mono text-[11px] font-normal text-[#71717A]">
                            {item.sku}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* KATEGORI */}
                    <td className="px-3 py-2.5">
                      <span className="inline-block max-w-[140px] truncate rounded-[6px] bg-[#F4F4F5] px-2.5 py-1 text-[11.5px] font-medium text-[#52525B]">
                        {item.category}
                      </span>
                    </td>

                    {/* HPP / MODAL */}
                    <td className="px-3 py-2.5 text-right text-[12.5px] font-normal text-[#71717A] tabular-nums">
                      {formatRupiah(item.costPrice)}
                    </td>

                    {/* HARGA JUAL */}
                    <td className="px-3 py-2.5 text-right text-[13px] font-semibold text-[#09090B] tabular-nums">
                      {formatRupiah(item.sellingPrice)}
                    </td>

                    {/* MARGIN */}
                    <td className="px-3 py-2.5 text-right text-[12.5px] font-semibold text-[#065F46] tabular-nums">
                      +{item.marginPercent}%
                    </td>

                    {/* KITCHEN STATION */}
                    <td className="px-3 py-2.5 text-[12.5px] font-medium text-[#52525B]">
                      {item.station}
                    </td>

                    {/* STATUS STOK */}
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(item.id)}
                        title="Klik untuk ubah status stok"
                        className={`inline-flex h-[24px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-medium whitespace-nowrap transition-transform active:scale-95 ${
                          isAvailable
                            ? "border-specular-status bg-[#ECFDF5] text-[#065F46] [--specular-color:#10B981]"
                            : "border-specular-status bg-[#FFE4E6] text-[#9F1239] [--specular-color:#F43F5E]"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isAvailable ? "bg-[#10B981]" : "bg-[#F43F5E]"
                          }`}
                        />
                        <span>{isAvailable ? "Tersedia" : "Sold Out"}</span>
                      </button>
                    </td>

                    {/* AKSI */}
                    <td className="px-5 py-2.5 text-right whitespace-nowrap">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            className="border-specular-neutral inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] bg-white text-[#71717A] shadow-2xs transition-colors hover:bg-zinc-50 hover:text-[#09090B]"
                            title="Opsi Menu"
                            aria-label={`Opsi untuk ${item.name}`}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="w-44 rounded-[12px] bg-white p-1.5 shadow-[0_8px_20px_-4px_rgba(9,9,11,0.12)]"
                        >
                          {canManageCatalog && (
                            <DropdownMenuItem
                              onSelect={() => onEditItem(item)}
                              className="cursor-pointer gap-2 rounded-[8px] px-2.5 py-2 text-[12px] font-medium text-[#18181B]"
                            >
                              <Edit2 className="h-3.5 w-3.5 text-[#71717A]" />
                              <span>Edit Detail / Harga</span>
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onSelect={() => onToggleStatus(item.id)}
                            className="cursor-pointer gap-2 rounded-[8px] px-2.5 py-2 text-[12px] font-medium text-[#18181B]"
                          >
                            {isAvailable ? (
                              <>
                                <ToggleLeft className="h-3.5 w-3.5 text-[#F43F5E]" />
                                <span>Tandai Sold Out</span>
                              </>
                            ) : (
                              <>
                                <ToggleRight className="h-3.5 w-3.5 text-[#10B981]" />
                                <span>Tandai Tersedia</span>
                              </>
                            )}
                          </DropdownMenuItem>
                          {canManageCatalog && (
                            <>
                              <DropdownMenuSeparator className="my-1 bg-[#F4F4F5]" />
                              <DropdownMenuItem
                                variant="destructive"
                                onSelect={() => onDeleteItem(item.id)}
                                className="cursor-pointer gap-2 rounded-[8px] px-2.5 py-2 text-[12px] font-medium text-[#E11D48]"
                              >
                                <Trash2 className="h-3.5 w-3.5 text-[#E11D48]" />
                                <span>Hapus Menu</span>
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer: Counter & Pagination */}
      <div className="flex shrink-0 items-center justify-between border-t border-[#E4E4E7] bg-white px-5 py-3 text-[12px]">
        <span className="font-normal text-[#71717A] tabular-nums">
          {searchQuery.trim()
            ? `Menampilkan ${totalItems} hasil untuk "${searchQuery}"`
            : `Menampilkan ${totalItems > 0 ? startIndex + 1 : 0}–${endIndex} dari ${totalItems} menu`}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="border-specular-neutral h-7 shrink-0 cursor-pointer rounded-[6px] bg-white px-2.5 text-[12px] font-medium whitespace-nowrap text-[#52525B] transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Sebelumnya
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
            const isActive = p === safePage;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setCurrentPage(p)}
                className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-[12px] font-medium tabular-nums transition-colors ${
                  isActive
                    ? "border-specular-status bg-[#EFF6FF] font-semibold text-[#2563EB] [--specular-color:#2563EB]"
                    : "text-[#52525B] hover:bg-zinc-100"
                }`}
              >
                {p}
              </button>
            );
          })}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="border-specular-neutral h-7 shrink-0 cursor-pointer rounded-[6px] bg-white px-2.5 text-[12px] font-medium whitespace-nowrap text-[#52525B] transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  );
}
