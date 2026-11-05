"use client";

import { useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Lock, AlertTriangle, Check, Info } from "lucide-react";
import { ROLE_INFOS, PERMISSIONS, PERMISSION_CATEGORIES } from "../data";
import type { PermissionCategoryId, PermissionItem, RolePermissionsMatrix } from "../types";
import type { Role } from "@/lib/constants";

interface RoleMatrixTableProps {
  matrix: RolePermissionsMatrix;
  onTogglePermission: (role: Role, permissionId: string, nextValue: boolean) => void;
  onToggleCategoryForRole: (
    role: Role,
    categoryId: PermissionCategoryId,
    nextValue: boolean,
  ) => void;
  searchQuery: string;
  selectedCategory: PermissionCategoryId | "all";
}

export function RoleMatrixTable({
  matrix,
  onTogglePermission,
  onToggleCategoryForRole,
  searchQuery,
  selectedCategory,
}: RoleMatrixTableProps) {
  // Filter permissions by category and search
  const filteredPermissions = useMemo(() => {
    return PERMISSIONS.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.label.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  // Group filtered permissions by category
  const groupedCategories = useMemo(() => {
    return PERMISSION_CATEGORIES.map((cat) => ({
      category: cat,
      items: filteredPermissions.filter((p) => p.category === cat.id),
    })).filter((group) => group.items.length > 0);
  }, [filteredPermissions]);

  if (groupedCategories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-12 text-center">
        <Info className="size-8 text-muted-foreground" />
        <h3 className="mt-3 text-sm font-semibold text-foreground">Tidak Ada Izin Ditemukan</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Tidak ada hak akses yang cocok dengan pencarian &quot;{searchQuery}&quot;.
        </p>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-xs">
        <div className="overflow-x-auto">
          <Table className="w-full min-w-[960px]">
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent">
                {/* Column 1: Permission Name */}
                <TableHead className="w-[340px] px-4 py-3 text-xs font-semibold text-foreground">
                  Modul &amp; Hak Akses
                </TableHead>

                {/* Role Columns */}
                {ROLE_INFOS.map((info) => (
                  <TableHead
                    key={info.role}
                    className="w-[120px] px-3 py-3 text-center align-middle"
                  >
                    <div className="flex flex-col items-center justify-center gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span
                            className={`inline-flex cursor-help items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-bold ${info.badgeTone}`}
                          >
                            {info.name}
                            {info.isImmutable && <Lock className="ml-0.5 size-2.5" />}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs">
                          {info.description}
                        </TooltipContent>
                      </Tooltip>
                      <span className="text-[10px] text-muted-foreground">
                        {info.isImmutable ? "Superadmin" : "Staff"}
                      </span>
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody>
              {groupedCategories.map(({ category, items }) => (
                <CategorySection
                  key={category.id}
                  categoryName={category.name}
                  categoryDesc={category.description}
                  categoryId={category.id}
                  items={items}
                  matrix={matrix}
                  onTogglePermission={onTogglePermission}
                  onToggleCategoryForRole={onToggleCategoryForRole}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </TooltipProvider>
  );
}

interface CategorySectionProps {
  categoryName: string;
  categoryDesc: string;
  _categoryId?: PermissionCategoryId;
  items: PermissionItem[];
  matrix: RolePermissionsMatrix;
  onTogglePermission: (role: Role, permissionId: string, nextValue: boolean) => void;
  _onToggleCategoryForRole?: (
    role: Role,
    categoryId: PermissionCategoryId,
    nextValue: boolean,
  ) => void;
}

function CategorySection({
  categoryName,
  categoryDesc,
  items,
  matrix,
  onTogglePermission,
}: CategorySectionProps) {
  return (
    <>
      {/* Category Divider Header Row */}
      <TableRow className="border-y border-border/80 bg-muted/60 hover:bg-muted/70">
        <TableCell colSpan={1 + ROLE_INFOS.length} className="px-4 py-2.5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold tracking-wider text-foreground uppercase">
                {categoryName}
              </span>
              <span className="ml-2 text-[11px] text-muted-foreground">
                · {categoryDesc} ({items.length} izin)
              </span>
            </div>
          </div>
        </TableCell>
      </TableRow>

      {/* Permission Rows */}
      {items.map((item, idx) => (
        <TableRow
          key={item.id}
          className={`transition-colors hover:bg-muted/30 ${
            idx % 2 === 1 ? "bg-muted/10" : "bg-card"
          }`}
        >
          {/* Permission Details */}
          <TableCell className="px-4 py-3 align-top">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-foreground">{item.label}</span>
                {item.isHighRisk && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Badge
                        variant="destructive"
                        className="h-4 cursor-help gap-0.5 px-1 text-[9px] font-bold uppercase"
                      >
                        <AlertTriangle className="size-2.5" /> Berisiko
                      </Badge>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="max-w-xs text-xs">
                      Hak akses ini berisiko tinggi terhadap finansial atau integritas sistem
                      (misal: Void, Refund, Ubah Harga, atau Reset PIN).
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                {item.description}
              </p>
              <code className="inline-block font-mono text-[10px] text-muted-foreground/80">
                {item.code}
              </code>
            </div>
          </TableCell>

          {/* Role Checkboxes / Switches */}
          {ROLE_INFOS.map((info) => {
            const role = info.role;
            const isGranted = matrix[role]?.[item.id] ?? false;

            if (info.isImmutable) {
              return (
                <TableCell key={role} className="text-center align-middle">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="inline-flex items-center justify-center">
                        <span className="inline-flex cursor-help items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-semibold text-purple-900 dark:bg-purple-950 dark:text-purple-200">
                          <Check className="size-3 text-purple-700 dark:text-purple-300" />
                          Penuh
                        </span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs">
                      Owner memiliki izin permanen ke semua fitur demi keamanan sistem.
                    </TooltipContent>
                  </Tooltip>
                </TableCell>
              );
            }

            return (
              <TableCell key={role} className="text-center align-middle">
                <div className="flex items-center justify-center">
                  <Switch
                    checked={isGranted}
                    onCheckedChange={(checked) => onTogglePermission(role, item.id, checked)}
                    aria-label={`Izin ${item.label} untuk role ${info.name}`}
                  />
                </div>
              </TableCell>
            );
          })}
        </TableRow>
      ))}
    </>
  );
}
