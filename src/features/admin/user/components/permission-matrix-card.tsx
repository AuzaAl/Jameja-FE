"use client";

import { useMemo, useState } from "react";
import { Shield } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/features/auth/hooks";
import { fetchRoleMatrix, matrixDtoToGrantMap } from "@/features/roles/api";
import { RoleMatrixTable } from "@/features/roles/components/role-matrix-table";
import type { PermissionCategoryId } from "@/features/roles/types";
import { queryKeys } from "@/lib/query-keys";

export function PermissionMatrixCard() {
  const { user } = useSession();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<PermissionCategoryId | "all">("all");

  const matrixQuery = useQuery({
    queryKey: queryKeys.users.roleMatrix(),
    queryFn: fetchRoleMatrix,
    enabled: Boolean(user),
  });

  const grantMap = useMemo(
    () => (matrixQuery.data ? matrixDtoToGrantMap(matrixQuery.data) : undefined),
    [matrixQuery.data],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-0.5">
      <RoleMatrixTable
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        grantMap={grantMap}
      />

      <div className="border-specular-status flex shrink-0 items-center gap-2.5 rounded-[12px] bg-[#EFF6FF] px-4 py-2.5 [--specular-color:#2563EB]">
        <Shield className="h-4 w-4 shrink-0 stroke-[2] text-[#2563EB]" />
        <span className="text-[12px] font-medium text-[#1E40AF] select-text">
          Pembatalan order (CANCELLED) dan tutup meja manual wajib tercatat dengan ID staff, alasan,
          dan waktu pada audit log.
        </span>
      </div>
    </div>
  );
}
