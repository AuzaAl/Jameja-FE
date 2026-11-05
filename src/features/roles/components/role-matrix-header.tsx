"use client";

import Link from "next/link";
import { ArrowLeft, RotateCcw, Save, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SearchIcon } from "@/components/icons/animated";
import { PERMISSION_CATEGORIES } from "../data";
import type { PermissionCategoryId } from "../types";

interface RoleMatrixHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: PermissionCategoryId | "all";
  onSelectCategory: (category: PermissionCategoryId | "all") => void;
  hasUnsavedChanges: boolean;
  onResetDefault: () => void;
  onSave: () => void;
  isSaving: boolean;
  onApplyStrictPreset: () => void;
}

export function RoleMatrixHeader({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  hasUnsavedChanges,
  onResetDefault,
  onSave,
  isSaving,
  onApplyStrictPreset,
}: RoleMatrixHeaderProps) {
  return (
    <div className="space-y-4">
      {/* Top Bar: Navigation & Action Buttons */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Button asChild variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
            <Link href="/admin">
              <ArrowLeft className="size-3.5" /> Kembali
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Matriks Hak Akses (Role &amp; Permissions)
              </h1>
              {hasUnsavedChanges && (
                <Badge variant="destructive" className="animate-pulse text-[10px] font-semibold">
                  Perubahan Belum Disimpan
                </Badge>
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Atur hak akses operasional, transaksi kasir, dapur, dan laporan untuk setiap role
              staff
            </p>
          </div>
        </div>

        {/* Global Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onApplyStrictPreset}
            className="h-8 gap-1.5 text-xs"
            title="Terapkan preset keamanan tinggi: hanya Supervisor & Admin yang boleh void/diskon"
          >
            <Sparkles className="size-3.5 text-amber-500" />
            <span>Preset Ketat</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetDefault}
            className="h-8 gap-1.5 text-xs"
            title="Kembalikan semua perizinan ke standar rekomendasi F&B"
          >
            <RotateCcw className="size-3.5" />
            <span>Reset Default</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={onSave}
            disabled={!hasUnsavedChanges || isSaving}
            className="h-8 gap-1.5 bg-[#09090B] text-xs font-semibold text-white hover:bg-[#09090B]/90 disabled:opacity-50"
          >
            <Save className="size-3.5" />
            <span>{isSaving ? "Menyimpan..." : "Simpan Perubahan"}</span>
          </Button>
        </div>
      </div>

      {/* Filter Row: Search & Category Pills */}
      <div className="flex flex-col justify-between gap-3 border-y border-border/60 py-3 lg:flex-row lg:items-center">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={selectedCategory === "all" ? "default" : "outline"}
            onClick={() => onSelectCategory("all")}
            className="h-7 px-3 text-xs font-medium"
          >
            Semua Modul
          </Button>
          {PERMISSION_CATEGORIES.map((cat) => (
            <Button
              key={cat.id}
              type="button"
              size="sm"
              variant={selectedCategory === cat.id ? "default" : "outline"}
              onClick={() => onSelectCategory(cat.id)}
              className="h-7 px-2.5 text-xs font-medium"
            >
              {cat.name}
            </Button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <div className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center">
            <SearchIcon size={14} className="text-muted-foreground" />
          </div>
          <Input
            type="search"
            placeholder="Cari izin akses atau kode..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-8 pl-8 text-xs"
          />
        </div>
      </div>
    </div>
  );
}
