"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { Save, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RoleMatrixHeader } from "@/features/roles/components/role-matrix-header";
import { RoleSummaryCards } from "@/features/roles/components/role-summary-cards";
import { RoleMatrixTable } from "@/features/roles/components/role-matrix-table";
import { DEFAULT_ROLE_PERMISSIONS, PERMISSIONS } from "@/features/roles/data";
import type { PermissionCategoryId, RolePermissionsMatrix } from "@/features/roles/types";
import type { Role } from "@/lib/constants";

const STORAGE_KEY = "jameja_roles_matrix_v1";

export default function RolesSettingsPage() {
  const [matrix, setMatrix] = useState<RolePermissionsMatrix>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as RolePermissionsMatrix;
          parsed.owner = DEFAULT_ROLE_PERMISSIONS.owner;
          return parsed;
        }
      } catch {
        // Fallback to default
      }
    }
    return DEFAULT_ROLE_PERMISSIONS;
  });
  const [savedMatrix, setSavedMatrix] = useState<RolePermissionsMatrix>(() => matrix);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<PermissionCategoryId | "all">("all");
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Compute whether there are unsaved changes
  const hasUnsavedChanges = useMemo(() => {
    return JSON.stringify(matrix) !== JSON.stringify(savedMatrix);
  }, [matrix, savedMatrix]);

  // Handler: Toggle single permission for a role
  function handleTogglePermission(role: Role, permissionId: string, nextValue: boolean) {
    if (role === "owner") return; // Owner is immutable
    setMatrix((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        [permissionId]: nextValue,
      },
    }));
  }

  // Handler: Bulk toggle all permissions in a category for a role
  function handleToggleCategoryForRole(
    role: Role,
    categoryId: PermissionCategoryId,
    nextValue: boolean,
  ) {
    if (role === "owner") return;
    const categoryPermissions = PERMISSIONS.filter((p) => p.category === categoryId);

    setMatrix((prev) => {
      const updatedRolePermissions = { ...prev[role] };
      categoryPermissions.forEach((p) => {
        updatedRolePermissions[p.id] = nextValue;
      });
      return {
        ...prev,
        [role]: updatedRolePermissions,
      };
    });
  }

  // Handler: Reset to standard default matrix
  function handleResetDefault() {
    setMatrix(DEFAULT_ROLE_PERMISSIONS);
    toast.info("Matriks hak akses dikembalikan ke preset standar F&B.");
  }

  // Handler: Apply Strict Security Preset
  function handleApplyStrictPreset() {
    // In strict mode, Kasir & Waiter cannot give manual discount or void item
    setMatrix(() => {
      const updated = JSON.parse(JSON.stringify(DEFAULT_ROLE_PERMISSIONS)) as RolePermissionsMatrix;
      // Kasir & Waiter: Disable any high-risk permissions
      PERMISSIONS.filter((p) => p.isHighRisk).forEach((p) => {
        if (updated.kasir) updated.kasir[p.id] = false;
        if (updated.waiter) updated.waiter[p.id] = false;
        if (updated.kitchen) updated.kitchen[p.id] = false;
        if (updated.bar) updated.bar[p.id] = false;
      });
      return updated;
    });
    toast.success(
      "Preset Keamanan Ketat diterapkan (Otorisasi void & diskon dibatasi hanya ke Supervisor & Admin).",
    );
  }

  // Handler: Save changes
  function handleSave() {
    setIsSaving(true);
    setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(matrix));
        setSavedMatrix(matrix);
        setIsSaving(false);
        toast.success("Matriks hak akses berhasil disimpan dan langsung aktif di sistem.");
      } catch {
        setIsSaving(false);
        toast.error("Gagal menyimpan matriks ke penyimpanan lokal.");
      }
    }, 400);
  }

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
        {/* Header & Controls */}
        <RoleMatrixHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          hasUnsavedChanges={hasUnsavedChanges}
          onResetDefault={handleResetDefault}
          onSave={handleSave}
          isSaving={isSaving}
          onApplyStrictPreset={handleApplyStrictPreset}
        />

        {/* Metric Summary Cards */}
        <RoleSummaryCards hasUnsavedChanges={hasUnsavedChanges} />

        {/* Matrix Table */}
        <RoleMatrixTable
          matrix={matrix}
          onTogglePermission={handleTogglePermission}
          onToggleCategoryForRole={handleToggleCategoryForRole}
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
        />
      </div>

      {/* Floating Sticky Save Bar when unsaved changes exist */}
      {hasUnsavedChanges && (
        <div className="fixed inset-x-0 bottom-4 z-40 mx-auto max-w-2xl animate-in px-4 duration-200 fade-in slide-in-from-bottom-3">
          <div className="flex items-center justify-between rounded-xl border border-amber-300 bg-amber-50/95 p-3.5 shadow-lg backdrop-blur-md dark:border-amber-800 dark:bg-amber-950/95">
            <div className="flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <ShieldAlert className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <span className="font-bold">Ada perubahan hak akses belum disimpan.</span>
                <p className="text-[11px] text-amber-800/80 dark:text-amber-300/80">
                  Simpan agar staf mendapatkan perizinan sesuai aturan terbaru.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setMatrix(savedMatrix)}
                className="h-8 text-xs text-amber-900 hover:bg-amber-200/60 dark:text-amber-200 dark:hover:bg-amber-900/60"
              >
                Batal
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleSave}
                disabled={isSaving}
                className="h-8 gap-1.5 bg-[#09090B] text-xs font-semibold text-white hover:bg-[#09090B]/90"
              >
                <Save className="size-3.5" />
                <span>{isSaving ? "Menyimpan..." : "Simpan Sekarang"}</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
