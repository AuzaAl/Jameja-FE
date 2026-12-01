import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from "@/lib/api-client";
import type { RoleType, StaffItem } from "./types";

export type BeStaffRole = "supervisor" | "kasir" | "waiter" | "kitchen" | "bar";

export interface StaffUserDto {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  outlet_id: number | null;
  is_active: boolean;
  must_change_password?: boolean;
  has_pin?: boolean;
  roles: string[];
  permissions?: string[];
}

export interface StaffRoleOptionDto {
  value: BeStaffRole;
  label: string;
}

const BE_TO_UI_ROLE: Record<string, { roleType: RoleType; roleTitle: string }> = {
  supervisor: { roleType: "Manager", roleTitle: "Supervisor Outlet" },
  manager: { roleType: "Manager", roleTitle: "Manager Outlet" },
  admin: { roleType: "Manager", roleTitle: "Admin Outlet" },
  owner: { roleType: "Manager", roleTitle: "Owner" },
  kasir: { roleType: "Kasir", roleTitle: "Kasir POS" },
  waiter: { roleType: "Waiter", roleTitle: "Waiter / Pelayan" },
  kitchen: { roleType: "Kitchen", roleTitle: "Kitchen Staff" },
  bar: { roleType: "Bar", roleTitle: "Barista / Bar" },
};

const UI_TO_BE_ROLE: Record<RoleType, BeStaffRole> = {
  Manager: "supervisor",
  Kasir: "kasir",
  Waiter: "waiter",
  Kitchen: "kitchen",
  Bar: "bar",
};

export function mapUiRoleToBeRole(roleType: RoleType): BeStaffRole {
  return UI_TO_BE_ROLE[roleType] ?? "kasir";
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "JM";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function mapUserDtoToStaffItem(dto: StaffUserDto): StaffItem {
  const primaryRole = (dto.roles?.[0] ?? "kasir").toLowerCase();
  const mappedRole = BE_TO_UI_ROLE[primaryRole] ?? BE_TO_UI_ROLE.kasir;

  return {
    id: String(dto.id),
    name: dto.name,
    email: dto.email,
    initials: getInitials(dto.name),
    roleTitle: mappedRole.roleTitle,
    roleType: mappedRole.roleType,
    pinDisplay: dto.has_pin ? "•••• (Aktif)" : "Belum diset",
    pinCode: "",
    status: dto.is_active ? "Online Shift" : "Off-Duty",
    isActive: Boolean(dto.is_active),
  };
}

export async function fetchStaffUsers(): Promise<StaffUserDto[]> {
  return apiGet<StaffUserDto[]>("/users");
}

export async function fetchStaffRoles(): Promise<StaffRoleOptionDto[]> {
  return apiGet<StaffRoleOptionDto[]>("/users/roles");
}

export async function createStaffUser(payload: {
  name: string;
  email: string;
  phone?: string | null;
  password: string;
  password_confirmation: string;
  pin?: string | null;
  role: BeStaffRole;
  must_change_password?: boolean;
}): Promise<StaffUserDto> {
  return apiPost<StaffUserDto>("/users", payload);
}

export async function updateStaffUser(
  userId: number | string,
  payload: {
    name?: string;
    email?: string;
    phone?: string | null;
    pin?: string | null;
    is_active?: boolean;
  },
): Promise<StaffUserDto> {
  return apiPatch<StaffUserDto>(`/users/${userId}`, payload);
}

export async function updateStaffUserRole(
  userId: number | string,
  role: BeStaffRole,
): Promise<StaffUserDto> {
  return apiPut<StaffUserDto>(`/users/${userId}/role`, { role });
}

export async function deactivateStaffUser(userId: number | string): Promise<void> {
  await apiDelete(`/users/${userId}`);
}
