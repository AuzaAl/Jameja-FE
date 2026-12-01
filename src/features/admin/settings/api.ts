import { apiGet, apiPut } from "@/lib/api-client";

export interface OperationalSettingDto {
  id: number;
  outlet_id: number;
  tax_percent: number;
  service_charge_percent: number;
  rounding_increment: number;
  pay_at_end: boolean;
}

export interface UpdateOperationalSettingPayload {
  tax_percent: number;
  service_charge_percent: number;
  rounding_increment: number;
  pay_at_end: boolean;
}

export async function fetchOperationalSettings(): Promise<OperationalSettingDto> {
  return apiGet<OperationalSettingDto>("/settings/operational");
}

export async function updateOperationalSettings(
  payload: UpdateOperationalSettingPayload,
): Promise<OperationalSettingDto> {
  return apiPut<OperationalSettingDto>("/settings/operational", payload);
}
