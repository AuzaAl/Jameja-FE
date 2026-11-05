import type { Role } from "@/lib/constants";

export type PermissionCategoryId = "pos" | "cashier" | "kds" | "menu" | "reports" | "settings";

export interface PermissionCategory {
  id: PermissionCategoryId;
  name: string;
  description: string;
  iconName: string;
}

export interface PermissionItem {
  id: string;
  code: string;
  label: string;
  description: string;
  category: PermissionCategoryId;
  isHighRisk?: boolean; // Izin sensitif (misal: Void, Refund, Ubah Hak Akses)
}

export type RolePermissionsMatrix = Record<Role, Record<string, boolean>>;

export interface RoleInfo {
  role: Role;
  name: string;
  description: string;
  badgeTone: string;
  isImmutable?: boolean; // Misal owner yang selalu punya akses penuh
}
