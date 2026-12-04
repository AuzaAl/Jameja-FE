export type BackendRoleKey = "admin" | "supervisor" | "kasir" | "waiter" | "kitchen" | "bar";

export type PermissionCategoryId = "orders" | "tables_payments" | "kds" | "menu" | "management";

export interface PermissionCategory {
  id: PermissionCategoryId;
  name: string;
  description: string;
}

export interface PermissionDefinition {
  key: string;
  label: string;
  description: string;
  category: PermissionCategoryId;
  isSensitive?: boolean;
}

export interface SystemRoleDefinition {
  role: BackendRoleKey;
  name: string;
  scopeLabel: string;
  description: string;
  isFullAccess?: boolean;
}
