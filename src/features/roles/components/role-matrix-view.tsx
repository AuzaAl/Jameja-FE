"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SettingsPageShell } from "@/features/admin/settings/components/settings-page-shell";
import { useSession } from "@/features/auth/hooks";
import { RoleMatrixTable } from "@/features/roles/components/role-matrix-table";
import {
  fetchRoleMatrix,
  matrixDtoToGrantMap,
  resetRoleMatrix,
  updateRoleMatrix,
  type EditableRoleKey,
  type RoleGrantMap,
} from "@/features/roles/api";
import type { BackendRoleKey, PermissionCategoryId } from "@/features/roles/types";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { toastAction } from "@/lib/toast-action";

const EDITABLE_ROLES: EditableRoleKey[] = ["supervisor", "kasir", "waiter", "kitchen", "bar"];

export function RoleMatrixView() {
  const queryClient = useQueryClient();
  const { user } = useSession();
  const canEdit = user?.role === "admin";

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<PermissionCategoryId | "all">("all");
  const [draftGrants, setDraftGrants] = useState<RoleGrantMap | null>(null);

  const matrixQuery = useQuery({
    queryKey: queryKeys.users.roleMatrix(),
    queryFn: fetchRoleMatrix,
    enabled: Boolean(user),
  });

  const serverGrants = useMemo(
    () => (matrixQuery.data ? matrixDtoToGrantMap(matrixQuery.data) : undefined),
    [matrixQuery.data],
  );

  const resolvedGrants = draftGrants ?? serverGrants;

  const isDirty = useMemo(() => {
    if (!draftGrants || !serverGrants) return false;
    return EDITABLE_ROLES.some((role) => {
      const a = [...(draftGrants[role] ?? [])].sort().join(",");
      const b = [...(serverGrants[role] ?? [])].sort().join(",");
      return a !== b;
    });
  }, [draftGrants, serverGrants]);

  const invalidateAfterMutation = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.users.roleMatrix() }),
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() }),
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
    ]);
  }, [queryClient]);

  const saveMutation = useMutation({
    mutationFn: async (grants: RoleGrantMap) =>
      updateRoleMatrix({
        supervisor: grants.supervisor,
        kasir: grants.kasir,
        waiter: grants.waiter,
        kitchen: grants.kitchen,
        bar: grants.bar,
      }),
    onSuccess: async () => {
      setDraftGrants(null);
      await invalidateAfterMutation();
      toastAction("save", "Matriks hak akses berhasil disimpan dan langsung aktif");
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const resetMutation = useMutation({
    mutationFn: resetRoleMatrix,
    onSuccess: async () => {
      setDraftGrants(null);
      await invalidateAfterMutation();
      toastAction("restore", "Matriks hak akses dikembalikan ke standar awal");
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const handleTogglePermission = useCallback(
    (role: BackendRoleKey, permissionKey: string, nextValue: boolean) => {
      if (!canEdit || role === "admin") return;
      const base = draftGrants ?? serverGrants;
      if (!base) return;

      const currentSet = new Set(base[role] ?? []);
      if (nextValue) {
        currentSet.add(permissionKey);
      } else {
        currentSet.delete(permissionKey);
      }

      setDraftGrants({
        ...base,
        [role]: Array.from(currentSet).sort(),
      });
    },
    [canEdit, draftGrants, serverGrants],
  );

  useEffect(() => {
    if (!canEdit || !isDirty || !resolvedGrants || saveMutation.isPending) return;
    const grantsToSave = resolvedGrants;
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveMutation.mutate(grantsToSave);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canEdit, isDirty, resolvedGrants, saveMutation]);

  const isBusy = saveMutation.isPending || resetMutation.isPending;

  return (
    <SettingsPageShell
      activeKey="roles"
      greeting="Hak Akses & Peran Staff"
      allowSupervisor={true}
      contextNote={
        canEdit
          ? "Atur hak akses langsung untuk tiap peran staff. Perubahan langsung berlaku pada server setelah disimpan."
          : "Mode lihat saja · Hanya Admin Outlet yang dapat mengubah matriks izin peran staff."
      }
      statusBadge={
        isDirty ? (
          <span
            role="status"
            aria-live="polite"
            className="border-specular-status inline-flex items-center rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E] [--specular-color:#F59E0B]"
          >
            Perubahan belum disimpan
          </span>
        ) : undefined
      }
      actions={
        <>
          <Link
            href={"/admin/user" as Route}
            className="border-specular-neutral flex h-[36px] items-center gap-1.5 rounded-[8px] bg-white px-3.5 text-[12.5px] font-medium text-[#18181B] transition-colors hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none"
          >
            <span>Kelola Staff</span>
            <ArrowRight className="size-3.5 text-[#52525B]" />
          </Link>

          {canEdit && (
            <>
              <button
                type="button"
                onClick={() => resetMutation.mutate()}
                disabled={isBusy}
                className="border-specular-neutral flex h-[36px] cursor-pointer items-center gap-1.5 rounded-[8px] bg-white px-3.5 text-[12.5px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none active:scale-98 disabled:opacity-50"
              >
                <RotateCcw className="size-3.5 text-[#52525B]" />
                <span>{resetMutation.isPending ? "Mereset..." : "Reset Default"}</span>
              </button>

              <button
                type="button"
                onClick={() => resolvedGrants && saveMutation.mutate(resolvedGrants)}
                disabled={!isDirty || isBusy}
                className="border-specular-primary flex h-[36px] cursor-pointer items-center gap-2 rounded-[8px] px-4 text-[13px] font-semibold text-white shadow-sm transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none active:scale-98 disabled:cursor-not-allowed disabled:opacity-50"
                style={{
                  background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                }}
              >
                <Check className="size-4 text-white" />
                <span>{saveMutation.isPending ? "Menyimpan..." : "Simpan Perubahan"}</span>
              </button>
            </>
          )}
        </>
      }
    >
      {matrixQuery.isError && (
        <div className="rounded-[12px] border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-700">
          Gagal memuat matriks hak akses: {toApiError(matrixQuery.error).message}
        </div>
      )}

      {matrixQuery.isLoading ? (
        <div className="border-specular-neutral h-[460px] animate-pulse rounded-[16px] bg-white p-6" />
      ) : (
        <RoleMatrixTable
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          grantMap={resolvedGrants}
          canEdit={canEdit}
          isDisabled={isBusy}
          onTogglePermission={handleTogglePermission}
        />
      )}
    </SettingsPageShell>
  );
}
