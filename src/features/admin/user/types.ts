export type RoleType = "Manager" | "Kasir" | "Waiter" | "Kitchen" | "Bar";

export type StaffStatus = "Online Shift" | "Off-Duty";

export interface StaffItem {
  id: string;
  name: string;
  email: string;
  initials: string;
  roleTitle: string;
  roleType: RoleType;
  pinDisplay: string;
  pinCode: string;
  status: StaffStatus;
  isActive: boolean;
}

export type StaffFilterTab =
  "Semua" | "Online" | "Manager" | "Kasir" | "Waiter" | "Kitchen" | "Bar";

export interface PermissionRow {
  id: string;
  title: string;
  description: string;
  manager: boolean;
  kasir: boolean;
  waiter: boolean;
  kitchen: boolean;
  bar: boolean;
}
