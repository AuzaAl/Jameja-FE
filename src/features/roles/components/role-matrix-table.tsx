"use client";

import { useMemo } from "react";
import { Check, Info, Lock, Minus } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { SearchInput } from "@/components/shared/search-input";
import { cn } from "@/lib/utils";
import type { RoleGrantMap } from "../api";
import {
  PERMISSION_CATEGORIES,
  ROLE_PERMISSION_GRANTS,
  SYSTEM_PERMISSIONS,
  SYSTEM_ROLES,
} from "../data";
import type { BackendRoleKey, PermissionCategoryId, PermissionDefinition } from "../types";

interface RoleMatrixTableProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: PermissionCategoryId | "all";
  onSelectCategory: (category: PermissionCategoryId | "all") => void;
  grantMap?: RoleGrantMap;
  canEdit?: boolean;
  isDisabled?: boolean;
  onTogglePermission?: (role: BackendRoleKey, permissionKey: string, nextValue: boolean) => void;
}

export function RoleMatrixTable({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  grantMap,
  canEdit = false,
  isDisabled = false,
  onTogglePermission,
}: RoleMatrixTableProps) {
  const filteredPermissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SYSTEM_PERMISSIONS.filter((perm) => {
      if (selectedCategory !== "all" && perm.category !== selectedCategory) {
        return false;
      }
      if (q) {
        return perm.label.toLowerCase().includes(q) || perm.description.toLowerCase().includes(q);
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  const groupedCategories = useMemo(() => {
    return PERMISSION_CATEGORIES.map((category) => ({
      category,
      items: filteredPermissions.filter((perm) => perm.category === category.id),
    })).filter((group) => group.items.length > 0);
  }, [filteredPermissions]);

  const isRoleGranted = (role: BackendRoleKey, permKey: string): boolean => {
    if (grantMap) {
      return grantMap[role]?.includes(permKey) ?? false;
    }
    return ROLE_PERMISSION_GRANTS[role].has(permKey);
  };

  return (
    <TooltipProvider>
      <section className="border-specular-neutral flex w-full flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs">
        {/* Filter & Search Toolbar */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#E4E4E7] px-5 py-4 lg:flex-row lg:items-center">
          <div
            role="tablist"
            aria-label="Filter modul hak akses"
            className="flex max-w-full [scrollbar-width:none] items-center gap-1 overflow-x-auto rounded-[10px] bg-[#F4F4F5] p-[3px] select-none [&::-webkit-scrollbar]:hidden"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => onSelectCategory("all")}
              className={cn(
                "inline-flex h-[30px] shrink-0 cursor-pointer items-center rounded-[8px] px-3 text-[12px] whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none",
                selectedCategory === "all"
                  ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-2xs"
                  : "font-medium text-[#52525B] hover:text-[#09090B]",
              )}
            >
              Semua Modul
            </button>

            {PERMISSION_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectCategory(cat.id)}
                  className={cn(
                    "inline-flex h-[30px] shrink-0 cursor-pointer items-center rounded-[8px] px-3 text-[12px] whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none",
                    active
                      ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-2xs"
                      : "font-medium text-[#52525B] hover:text-[#09090B]",
                  )}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          <div className="w-full shrink-0 lg:w-[220px]">
            <SearchInput
              value={searchQuery}
              onValueChange={onSearchChange}
              placeholder="Cari hak akses..."
              className="h-[36px] text-[12.5px]"
            />
          </div>
        </div>

        {groupedCategories.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <Info className="size-7 text-[#71717A]" />
            <h3 className="mt-3 text-[14px] font-semibold text-[#09090B]">
              Tidak Ada Hak Akses Ditemukan
            </h3>
            <p className="mt-1 text-[12px] text-[#52525B] select-text">
              Tidak ada kemampuan yang cocok dengan kata kunci &quot;{searchQuery}&quot;.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full min-w-[820px]">
              <TableHeader className="bg-[#FAFAFB]">
                <TableRow className="border-b border-[#E4E4E7] hover:bg-transparent">
                  <TableHead className="w-[340px] px-5 py-3 text-[11px] font-semibold tracking-wider text-[#52525B] uppercase">
                    Modul &amp; Kemampuan
                  </TableHead>

                  {SYSTEM_ROLES.map((roleInfo) => (
                    <TableHead
                      key={roleInfo.role}
                      className="w-[96px] px-2 py-3 text-center align-middle"
                    >
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="inline-flex cursor-help flex-col items-center gap-0.5">
                            <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#09090B]">
                              <span>{roleInfo.name}</span>
                              {roleInfo.isFullAccess && (
                                <Lock className="size-3 text-[#52525B]" aria-hidden="true" />
                              )}
                            </span>
                            <span className="text-[10.5px] font-medium text-[#52525B]">
                              {roleInfo.scopeLabel}
                            </span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-xs text-[12px]">
                          {roleInfo.description}
                        </TooltipContent>
                      </Tooltip>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {groupedCategories.map(({ category, items }) => (
                  <CategoryRows
                    key={category.id}
                    name={category.name}
                    description={category.description}
                    items={items}
                    isRoleGranted={isRoleGranted}
                    canEdit={canEdit}
                    isDisabled={isDisabled}
                    onTogglePermission={onTogglePermission}
                  />
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </TooltipProvider>
  );
}

interface CategoryRowsProps {
  name: string;
  description: string;
  items: PermissionDefinition[];
  isRoleGranted: (role: BackendRoleKey, permKey: string) => boolean;
  canEdit: boolean;
  isDisabled: boolean;
  onTogglePermission?: (role: BackendRoleKey, permissionKey: string, nextValue: boolean) => void;
}

function CategoryRows({
  name,
  description,
  items,
  isRoleGranted,
  canEdit,
  isDisabled,
  onTogglePermission,
}: CategoryRowsProps) {
  return (
    <>
      <TableRow className="border-y border-[#E4E4E7] bg-[#F8F8FA] hover:bg-[#F8F8FA]">
        <TableCell colSpan={1 + SYSTEM_ROLES.length} className="px-5 py-2.5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-[11px] font-semibold tracking-wider text-[#09090B] uppercase">
              {name}
            </span>
            <span className="text-[11.5px] text-[#52525B] select-text">
              · {description} ({items.length})
            </span>
          </div>
        </TableCell>
      </TableRow>

      {items.map((perm) => (
        <TableRow key={perm.key} className="border-b border-[#F4F4F5] hover:bg-[#FAFAFB]">
          <TableCell className="px-5 py-3.5 align-middle whitespace-normal">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[13.5px] font-medium text-[#09090B]">{perm.label}</span>
                {perm.isSensitive && (
                  <span className="inline-flex items-center rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-semibold text-[#92400E]">
                    Sensitif
                  </span>
                )}
              </div>
              <p className="text-[12px] leading-relaxed text-[#52525B] select-text">
                {perm.description}
              </p>
            </div>
          </TableCell>

          {SYSTEM_ROLES.map((roleInfo) => {
            const isGranted = isRoleGranted(roleInfo.role, perm.key);

            if (canEdit && !roleInfo.isFullAccess && onTogglePermission) {
              return (
                <TableCell key={roleInfo.role} className="px-2 py-3 text-center align-middle">
                  <div className="flex items-center justify-center">
                    <Switch
                      checked={isGranted}
                      disabled={isDisabled}
                      onCheckedChange={(checked) =>
                        onTogglePermission(roleInfo.role, perm.key, checked)
                      }
                      aria-label={`Izin ${perm.label} untuk role ${roleInfo.name}`}
                    />
                  </div>
                </TableCell>
              );
            }

            return (
              <TableCell key={roleInfo.role} className="px-2 py-3 text-center align-middle">
                <div className="flex items-center justify-center">
                  {isGranted ? (
                    roleInfo.isFullAccess ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span
                            className="inline-flex size-6 cursor-help items-center justify-center rounded-full bg-[#F4F4F5] text-[#09090B]"
                            aria-label={`${perm.label}: akses permanen untuk ${roleInfo.name}`}
                          >
                            <Check className="size-3.5 stroke-[2.25]" aria-hidden="true" />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-[11.5px]">
                          Role Admin memiliki otoritas penuh permanen.
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      <span
                        className="inline-flex size-6 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]"
                        aria-label={`${perm.label}: diizinkan untuk ${roleInfo.name}`}
                      >
                        <Check className="size-3.5 stroke-[2.25]" aria-hidden="true" />
                      </span>
                    )
                  ) : (
                    <span
                      className="inline-flex size-6 items-center justify-center text-[#D4D4D8]"
                      aria-label={`${perm.label}: tidak diizinkan untuk ${roleInfo.name}`}
                    >
                      <Minus className="size-3.5" aria-hidden="true" />
                    </span>
                  )}
                </div>
              </TableCell>
            );
          })}
        </TableRow>
      ))}
    </>
  );
}
