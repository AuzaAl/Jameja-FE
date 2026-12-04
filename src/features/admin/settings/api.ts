import { apiGet, apiPut } from "@/lib/api-client";
import type { PrinterStationItem } from "./types";

export interface OperationalSettingDto {
  id: number;
  outlet_id: number;
  tax_percent: number;
  service_charge_percent: number;
  rounding_increment: number;
  pay_at_end: boolean;
  receipt_contact?: string | null;
  receipt_header?: string | null;
  receipt_footer?: string | null;
  auto_open_session_on_qr?: boolean;
  require_opening_cash?: boolean;
  blind_cash_count?: boolean;
  default_opening_cash?: number;
  cash_tolerance_amount?: number;
  auto_lock_minutes?: number;
  printer_routing?: PrinterStationItem[] | null;
}

export interface UpdateOperationalSettingPayload {
  tax_percent?: number;
  service_charge_percent?: number;
  rounding_increment?: number;
  pay_at_end?: boolean;
  receipt_contact?: string | null;
  receipt_header?: string | null;
  receipt_footer?: string | null;
  auto_open_session_on_qr?: boolean;
  require_opening_cash?: boolean;
  blind_cash_count?: boolean;
  default_opening_cash?: number;
  cash_tolerance_amount?: number;
  auto_lock_minutes?: number;
  printer_routing?: PrinterStationItem[] | null;
}

export interface ManageableOutletDto {
  id: number;
  name: string;
  slug: string;
  address?: string | null;
  phone?: string | null;
  operating_hours?: string | null;
  timezone: string;
  is_active: boolean;
}

export interface UpdateOutletPayload {
  name?: string;
  address?: string | null;
  phone?: string | null;
  operating_hours?: string | null;
  is_active?: boolean;
}

export async function fetchOperationalSettings(): Promise<OperationalSettingDto> {
  return apiGet<OperationalSettingDto>("/settings/operational");
}

export async function updateOperationalSettings(
  payload: UpdateOperationalSettingPayload,
): Promise<OperationalSettingDto> {
  return apiPut<OperationalSettingDto>("/settings/operational", payload);
}

export async function fetchManageableOutlets(): Promise<ManageableOutletDto[]> {
  return apiGet<ManageableOutletDto[]>("/outlets", {
    params: { include_inactive: 1 },
  });
}

export async function updateOutlet(
  outletId: number | string,
  payload: UpdateOutletPayload,
): Promise<ManageableOutletDto> {
  return apiPut<ManageableOutletDto>(`/outlets/${outletId}`, payload);
}
