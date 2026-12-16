import { apiGet, apiPost, apiPut } from "@/lib/api-client";
import type { PaymentMethodItem, SettlementAccount } from "@/features/admin/pembayaran/types";
import type { NotificationPreferences, PrinterStationItem } from "./types";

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
  payment_methods_config?: PaymentMethodItem[] | null;
  mdr_bearer?: string | null;
  settlement_account?: SettlementAccount | null;
  notification_preferences?: NotificationPreferences | null;
  wifi_info?: string | null;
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
  payment_methods_config?: PaymentMethodItem[] | null;
  mdr_bearer?: string | null;
  settlement_account?: SettlementAccount | null;
  notification_preferences?: NotificationPreferences | null;
  wifi_info?: string | null;
}

export interface GatewayStatusDto {
  provider: string;
  mode: "Production" | "Sandbox";
  server_key_masked: string;
  is_configured: boolean;
  webhook_url: string;
  status: "Terhubung" | "Belum Dikonfigurasi";
}

export interface GatewayWebhookTestDto {
  webhook_url: string;
  mode: string;
  signature_verification: string;
  verified_at: string;
}

export interface SystemHealthSummaryDto {
  database: { ok: boolean; driver: string };
  cache_redis: { ok: boolean; driver: string };
  queue: {
    driver: string;
    horizon_enabled: boolean;
    pending: Record<string, number>;
  };
  broadcast: {
    driver: string;
    reverb_host: string;
  };
  mail: {
    mailer: string;
    host: string;
  };
  pulse_enabled: boolean;
  links: {
    horizon: string;
    pulse: string;
  };
  checked_at: string;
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

export async function fetchGatewayStatus(): Promise<GatewayStatusDto> {
  return apiGet<GatewayStatusDto>("/settings/gateway");
}

export async function testGatewayWebhook(): Promise<GatewayWebhookTestDto> {
  return apiPost<GatewayWebhookTestDto>("/settings/gateway/test-webhook");
}

export async function fetchSystemHealthSummary(): Promise<SystemHealthSummaryDto> {
  return apiGet<SystemHealthSummaryDto>("/system/health-summary");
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
