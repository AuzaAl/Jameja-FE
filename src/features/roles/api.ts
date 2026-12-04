import { apiGet, apiPost, apiPut } from "@/lib/api-client";
import type { BackendRoleKey } from "./types";

export type EditableRoleKey = Exclude<BackendRoleKey, "admin">;

export interface RoleMatrixRoleDto {
  role: BackendRoleKey;
  label: string;
  is_immutable: boolean;
  permissions: string[];
}

export interface RoleMatrixPermissionDto {
  key: string;
  label: string;
  is_sensitive: boolean;
}

export interface RoleMatrixDto {
  roles: RoleMatrixRoleDto[];
  permissions: RoleMatrixPermissionDto[];
  defaults: Record<string, string[]>;
}

export type RoleGrantMap = Record<BackendRoleKey, string[]>;

export function matrixDtoToGrantMap(dto: RoleMatrixDto): RoleGrantMap {
  const map: RoleGrantMap = {
    admin: [],
    supervisor: [],
    kasir: [],
    waiter: [],
    kitchen: [],
    bar: [],
  };

  for (const entry of dto.roles) {
    map[entry.role] = [...entry.permissions].sort();
  }

  return map;
}

export async function fetchRoleMatrix(): Promise<RoleMatrixDto> {
  return apiGet<RoleMatrixDto>("/roles/matrix");
}

export async function updateRoleMatrix(
  roles: Partial<Record<EditableRoleKey, string[]>>,
): Promise<RoleMatrixDto> {
  return apiPut<RoleMatrixDto>("/roles/matrix", { roles });
}

export async function resetRoleMatrix(): Promise<RoleMatrixDto> {
  return apiPost<RoleMatrixDto>("/roles/matrix/reset");
}
