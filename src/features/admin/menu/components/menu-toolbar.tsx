"use client";

import { useState } from "react";
import { Search, ChevronDown, ChevronUp, Plus, Check, X } from "lucide-react";

interface MenuToolbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  selectedStation: string;
  onStationChange: (station: string) => void;
  onAddMenuClick: () => void;
  onManageCategoriesClick: () => void;
  isCategoryOpen?: boolean;
  onToggleCategoryOpen?: () => void;
}

const CATEGORY_ITEMS = [
  { name: "Semua Kategori", count: 48 },
  { isDivider: true },
  { name: "Curries & Mains", count: 14 },
  { name: "Tandoor & Grill", count: 10 },
  { name: "Breads & Naan", count: 8 },
  { name: "Beverages", count: 9 },
  { name: "Desserts", count: 7 },
];

const STATION_ITEMS = [
  { name: "Semua Station", count: 48 },
  { isDivider: true },
  { name: "Curry Station", count: 16 },
  { name: "Grill Station", count: 12 },
  { name: "Tandoor Station", count: 8 },
  { name: "Bar & Drinks", count: 9 },
  { name: "Fry Station", count: 3 },
  { name: "Dessert Station", count: 7 },
];

export function MenuToolbar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedStation,
  onStationChange,
  onAddMenuClick,
  onManageCategoriesClick,
  isCategoryOpen: controlledCategoryOpen,
  onToggleCategoryOpen,
}: MenuToolbarProps) {
  const [internalCategoryOpen, setInternalCategoryOpen] = useState(false);
  const [isStationOpen, setIsStationOpen] = useState(false);

  const isCategoryOpen =
    controlledCategoryOpen !== undefined ? controlledCategoryOpen : internalCategoryOpen;

  const handleCategoryToggle = () => {
    if (onToggleCategoryOpen) {
      onToggleCategoryOpen();
    } else {
      setInternalCategoryOpen((prev) => !prev);
    }
    setIsStationOpen(false);
  };

  return (
    <div className="relative z-20 flex min-h-[62px] shrink-0 flex-col items-stretch justify-between gap-3 rounded-[14px] border border-[#EEF0F3] bg-white p-3 px-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] select-none md:flex-row md:items-center">
      {/* Toolbar Left: Search Input + Kategori Dropdown + Station Dropdown */}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
        {/* Search Field */}
        <div
          className={`relative flex h-[36px] w-full items-center gap-2 rounded-[8px] border bg-[#F4F4F5] px-3 transition-all sm:w-[260px] md:w-[300px] lg:w-[320px] ${
            searchQuery
              ? "border-[#18181B] bg-white shadow-2xs"
              : "border-zinc-200/60 focus-within:border-zinc-400 focus-within:bg-white"
          }`}
        >
          <Search className="h-4 w-4 shrink-0 text-[#A1A1AA]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari menu, SKU, atau kategori..."
            className="w-full bg-transparent text-[13px] font-normal text-zinc-900 outline-none placeholder:text-[#A1A1AA]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="flex h-4 w-4 items-center justify-center rounded-full bg-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-300"
              title="Hapus pencarian"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          )}
        </div>

        {/* Dropdown 1: Kategori (Semua Kategori ⌵ / ^) */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={handleCategoryToggle}
            className={`flex h-[36px] items-center gap-2 rounded-[8px] border bg-white px-3.5 text-[13px] font-medium text-[#18181B] shadow-2xs transition-all active:scale-95 ${
              isCategoryOpen
                ? "border-[#18181B] ring-1 ring-[#18181B]"
                : "border-[#E4E4E7] hover:bg-zinc-50"
            }`}
          >
            <span>{selectedCategory}</span>
            {isCategoryOpen ? (
              <ChevronUp className="h-3.5 w-3.5 text-[#18181B]" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
            )}
          </button>

          {/* Option Select Popover · Kategori (220px, exactly per Figma 25769806764) */}
          {isCategoryOpen && (
            <div className="absolute top-[42px] left-0 z-40 w-[220px] animate-in rounded-[12px] border border-[#E4E4E7] bg-white p-1.5 shadow-[0_10px_24px_-4px_rgba(0,0,0,0.12),0_2px_6px_rgba(0,0,0,0.04)] duration-100 zoom-in-95 fade-in">
              {CATEGORY_ITEMS.map((item, idx) => {
                if (item.isDivider) {
                  return <div key={`div-${idx}`} className="my-1 h-[1px] bg-[#F4F4F5]" />;
                }

                const isSelected = selectedCategory === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      if (item.name) {
                        onCategoryChange(item.name);
                      }
                      if (onToggleCategoryOpen) {
                        onToggleCategoryOpen();
                      } else {
                        setInternalCategoryOpen(false);
                      }
                    }}
                    className={`flex h-[32px] w-full items-center justify-between rounded-[8px] px-2.5 text-[13px] transition-colors ${
                      isSelected
                        ? "bg-[#F4F4F5] font-semibold text-[#09090B]"
                        : "font-normal text-[#09090B] hover:bg-zinc-50"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      {isSelected ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#09090B]" />
                      ) : (
                        <span className="w-3.5 shrink-0" />
                      )}
                      <span className="truncate">{item.name}</span>
                    </div>
                    {isSelected ? (
                      <span className="rounded-[4px] bg-[#E4E4E7] px-1.5 py-0.5 text-[11px] font-medium text-[#71717A]">
                        {item.count}
                      </span>
                    ) : (
                      <span className="text-[11px] font-normal text-[#A1A1AA]">{item.count}</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Dropdown 2: Station (Semua Station ⌵ / ^) */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => {
              setIsStationOpen((prev) => !prev);
              if (onToggleCategoryOpen) {
                // close category
              } else {
                setInternalCategoryOpen(false);
              }
            }}
            className={`flex h-[36px] items-center gap-2 rounded-[8px] border bg-white px-3.5 text-[13px] font-medium text-[#18181B] shadow-2xs transition-all active:scale-95 ${
              isStationOpen
                ? "border-[#18181B] ring-1 ring-[#18181B]"
                : "border-[#E4E4E7] hover:bg-zinc-50"
            }`}
          >
            <span>{selectedStation}</span>
            {isStationOpen ? (
              <ChevronUp className="h-3.5 w-3.5 text-[#18181B]" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
            )}
          </button>

          {isStationOpen && (
            <div className="absolute top-[42px] left-0 z-40 w-[220px] animate-in rounded-[12px] border border-[#E4E4E7] bg-white p-1.5 shadow-[0_10px_24px_-4px_rgba(0,0,0,0.12),0_2px_6px_rgba(0,0,0,0.04)] duration-100 zoom-in-95 fade-in">
              {STATION_ITEMS.map((item, idx) => {
                if (item.isDivider) {
                  return <div key={`div-st-${idx}`} className="my-1 h-[1px] bg-[#F4F4F5]" />;
                }

                const isSelected = selectedStation === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      if (item.name) {
                        onStationChange(item.name);
                      }
                      setIsStationOpen(false);
                    }}
                    className={`flex h-[32px] w-full items-center justify-between rounded-[8px] px-2.5 text-[13px] transition-colors ${
                      isSelected
                        ? "bg-[#F4F4F5] font-semibold text-[#09090B]"
                        : "font-normal text-[#09090B] hover:bg-zinc-50"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      {isSelected ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#09090B]" />
                      ) : (
                        <span className="w-3.5 shrink-0" />
                      )}
                      <span className="truncate">{item.name}</span>
                    </div>
                    {isSelected ? (
                      <span className="rounded-[4px] bg-[#E4E4E7] px-1.5 py-0.5 text-[11px] font-medium text-[#71717A]">
                        {item.count}
                      </span>
                    ) : (
                      <span className="text-[11px] font-normal text-[#A1A1AA]">{item.count}</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Toolbar Right: "Kelola Kategori" + "+ Tambah Menu" */}
      <div className="flex shrink-0 items-center gap-2.5 self-end md:self-center">
        {/* Button: Kelola Kategori */}
        <button
          type="button"
          onClick={onManageCategoriesClick}
          className="h-[36px] rounded-[8px] border border-[#E4E4E7] bg-white px-4 text-[13px] font-semibold text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
        >
          Kelola Kategori
        </button>

        {/* Button: + Tambah Menu */}
        <button
          type="button"
          onClick={onAddMenuClick}
          className="flex h-[36px] items-center gap-1.5 rounded-[8px] bg-[#18181B] px-4 text-[13px] font-semibold text-white shadow-sm transition-all hover:bg-black active:scale-95"
        >
          <Plus className="h-4 w-4 text-white" />
          <span>Tambah Menu</span>
        </button>
      </div>
    </div>
  );
}
