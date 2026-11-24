"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Check,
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
}: MenuCatalogTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  // Pagination calculation
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, totalItems);
  const currentItems = items.slice(startIndex, endIndex);

  return (
    <div className="border-specular-neutral flex min-h-0 flex-1 flex-col gap-3.5 rounded-[16px] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] select-none lg:p-5">
      {/* Table Card Header */}
      <div className="flex shrink-0 flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-[15px] font-semibold text-[#111827]">
            Katalog Menu &amp; Resep Aktif
          </h2>
          <p className="text-[12px] font-normal text-[#6B7280]">
            {searchQuery.trim()
              ? `Ditemukan ${totalItems} menu yang cocok dengan kata kunci "${searchQuery}"`
              : `Menampilkan ${totalItems} menu aktif di 3 kitchen station outlet`}
          </p>
        </div>

        {/* Station Filter Button ("Filter Kitchen Station") */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="border-specular-neutral flex h-[29px] items-center gap-1.5 self-start rounded-[8px] bg-[#F4F4F5] px-3.5 text-[12px] font-medium text-[#64748B] shadow-2xs transition-all hover:bg-zinc-200/70 active:scale-95 sm:self-auto"
            >
              <span>
                {selectedStation === "Semua Station" ? "Filter Kitchen Station" : selectedStation}
              </span>
              <ChevronDown className="h-3 w-3 text-[#64748B]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 rounded-[10px] bg-white py-1 shadow-xl">
            {STATION_OPTIONS.map((st) => (
              <DropdownMenuItem
                key={st}
                onSelect={() => {
                  onStationChange(st);
                  setCurrentPage(1);
                }}
                className={`cursor-pointer px-3 py-1.5 text-xs font-medium ${
                  selectedStation === st
                    ? "bg-zinc-100 font-semibold text-[#09090B]"
                    : "text-zinc-600"
                }`}
              >
                {st}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Table Container with Horizontal Scroll */}
      <div className="border-specular-neutral min-h-0 flex-1 overflow-x-auto overflow-y-auto rounded-[10px]">
        <div className="flex h-full min-w-[880px] flex-col">
          {/* Table Thead */}
          <div className="flex h-[38px] shrink-0 items-center rounded-[8px] bg-[#F4F4F5] px-3 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
            <div className="w-[270px] shrink-0">MENU &amp; SKU</div>
            <div className="w-[130px] shrink-0">KATEGORI</div>
            <div className="w-[100px] shrink-0">HPP / MODAL</div>
            <div className="w-[110px] shrink-0">HARGA JUAL</div>
            <div className="w-[90px] shrink-0">MARGIN</div>
            <div className="w-[130px] shrink-0">KITCHEN STATION</div>
            <div className="w-[110px] shrink-0">STATUS STOK</div>
            <div className="w-[45px] shrink-0 text-center">AKSI</div>
          </div>

          {/* Table Rows Stack */}
          <div className="flex-1 divide-y divide-[#F4F4F5] overflow-y-auto">
            {currentItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-zinc-400">
                <AlertCircle className="mb-2 h-8 w-8 text-zinc-300" />
                <p className="text-sm font-medium text-zinc-600">Tidak ada menu yang cocok</p>
                <p className="text-xs text-zinc-400">
                  Coba ubah kata kunci pencarian atau filter kategori/stasiun
                </p>
              </div>
            ) : (
              currentItems.map((item) => {
                const isAvailable = item.status === "available";

                return (
                  <div
                    key={item.id}
                    className="group relative flex h-[60px] items-center px-3 transition-colors hover:bg-[#F9FAFB]"
                  >
                    {/* Col 1: MENU & SKU */}
                    <div className="flex w-[270px] shrink-0 items-center gap-3 pr-2">
                      <div className="border-specular-neutral relative h-[38px] w-[38px] shrink-0 overflow-hidden rounded-[8px] bg-zinc-100">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="38px"
                          className="object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-[13px] font-semibold text-[#111827] group-hover:text-black">
                          {item.name}
                        </span>
                        <span className="text-[11px] font-normal tracking-tight text-[#9CA3AF]">
                          {item.sku}
                        </span>
                      </div>
                    </div>

                    {/* Col 2: KATEGORI */}
                    <div className="w-[130px] shrink-0 pr-2">
                      <span className="inline-block max-w-[120px] truncate rounded-[6px] bg-[#F4F4F5] px-2.5 py-1 text-[11px] font-medium text-[#4B5563]">
                        {item.category}
                      </span>
                    </div>

                    {/* Col 3: HPP / MODAL */}
                    <div className="w-[100px] shrink-0 text-[12px] font-normal text-[#64748B] tabular-nums">
                      {formatRupiah(item.costPrice)}
                    </div>

                    {/* Col 4: HARGA JUAL */}
                    <div className="w-[110px] shrink-0 text-[13px] font-semibold text-[#111827] tabular-nums">
                      {formatRupiah(item.sellingPrice)}
                    </div>

                    {/* Col 5: MARGIN */}
                    <div className="w-[90px] shrink-0 text-[12px] font-semibold text-[#059669] tabular-nums">
                      +{item.marginPercent}%
                    </div>

                    {/* Col 6: KITCHEN STATION */}
                    <div className="w-[130px] shrink-0 truncate pr-2 text-[12px] font-medium text-[#4B5563]">
                      {item.station}
                    </div>

                    {/* Col 7: STATUS STOK */}
                    <div className="w-[110px] shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(item.id)}
                        title="Klik untuk ubah status stok"
                        className={`flex h-[24px] items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold transition-all hover:scale-105 active:scale-95 ${
                          isAvailable
                            ? "bg-[#DCFCE7] text-[#15803D]"
                            : "bg-[#FFE4E6] text-[#E11D48]"
                        }`}
                      >
                        {isAvailable ? (
                          <>
                            <Check className="h-3 w-3 stroke-[2.5]" />
                            <span>Kosong</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="h-3 w-3 stroke-[2.5]" />
                            <span>Dibatalkan</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Col 8: AKSI */}
                    <div className="flex w-[45px] shrink-0 items-center justify-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#71717A] transition-all hover:bg-zinc-200/60 hover:text-[#111827] active:scale-95"
                            title="Opsi Menu"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="w-44 rounded-[10px] bg-white py-1 shadow-xl"
                        >
                          <DropdownMenuItem
                            onSelect={() => onEditItem(item)}
                            className="cursor-pointer gap-2 px-3 py-2 text-xs font-medium text-zinc-700"
                          >
                            <Edit2 className="h-3.5 w-3.5 text-zinc-500" />
                            <span>Edit Detail / Harga</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => onToggleStatus(item.id)}
                            className="cursor-pointer gap-2 px-3 py-2 text-xs font-medium text-zinc-700"
                          >
                            {isAvailable ? (
                              <>
                                <ToggleLeft className="h-3.5 w-3.5 text-rose-500" />
                                <span>Tandai Dibatalkan</span>
                              </>
                            ) : (
                              <>
                                <ToggleRight className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Tandai Kosong (Aktif)</span>
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="my-1 bg-zinc-100" />
                          <DropdownMenuItem
                            variant="destructive"
                            onSelect={() => onDeleteItem(item.id)}
                            className="cursor-pointer gap-2 px-3 py-2 text-xs font-medium text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                            <span>Hapus Menu</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Table Footer: Counter & Pagination */}
      <div className="flex h-[40px] shrink-0 items-center justify-between pt-1 text-[12px]">
        {/* Count text */}
        <span className="font-normal text-[#6B7280] tabular-nums">
          {searchQuery.trim()
            ? `Menampilkan ${totalItems} hasil untuk "${searchQuery}"`
            : `Menampilkan ${totalItems > 0 ? startIndex + 1 : 0}-${endIndex} dari ${totalItems} menu`}
        </span>

        {/* Pagination Controls */}
        <div className="flex items-center gap-2">
          {/* Sebelumnya */}
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="border-specular-neutral h-[24px] rounded-[6px] bg-white px-2.5 text-[11px] font-normal text-[#6B7280] transition-all hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Sebelumnya
          </button>

          {/* Page numbers */}
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
            const isActive = p === safePage;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setCurrentPage(p)}
                className={`flex h-[24px] min-w-[24px] items-center justify-center rounded-[6px] px-2 text-[11px] tabular-nums transition-all ${
                  isActive
                    ? "bg-[#09090B] font-semibold text-white"
                    : "border-specular-neutral bg-white font-medium text-[#6B7280] hover:bg-zinc-50"
                }`}
              >
                {p}
              </button>
            );
          })}

          {/* Berikutnya */}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="border-specular-neutral h-[24px] rounded-[6px] bg-white px-2.5 text-[11px] font-normal text-[#6B7280] transition-all hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  );
}
