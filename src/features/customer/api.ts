import type { AxiosRequestConfig } from "axios";

import { FALLBACK_MENU_IMAGE } from "@/features/admin/menu/api";
import { apiDelete, apiGet, apiPost, toApiError, withIdempotency } from "@/lib/api-client";
import type { CustomerCartItem, CustomerMenuItem } from "./types";

export interface QrOutletDto {
  id: number;
  name: string;
  slug: string;
  address?: string | null;
  phone?: string | null;
  operating_hours?: string | null;
}

export interface QrSettingsDto {
  tax_percent: number;
  service_charge_percent: number;
  rounding_increment: number;
  pay_at_end: boolean;
  enabled_payment_methods: string[];
  wifi_info?: string | null;
}

export interface QrPromoBannerDto {
  id: number;
  outlet_id: number | null;
  title: string;
  subtitle?: string | null;
  badge_text?: string | null;
  image_url?: string | null;
  target_menu_id?: number | null;
  target_menu_name?: string | null;
  voucher_code?: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface QrTableDto {
  id: number;
  code: string;
  name?: string | null;
  capacity: number;
  status: string;
  status_label?: string;
  is_grouped?: boolean;
  area?: { id: number; name: string } | null;
  outlet?: { id: number; name: string; slug: string } | null;
}

export interface QrMenuDto {
  id: number;
  menu_category_id: number;
  name: string;
  description?: string | null;
  price: number;
  is_available: boolean;
  is_sold_out: boolean;
  photo_url?: string | null;
}

export interface QrCategoryDto {
  id: number;
  name: string;
  slug: string;
  station?: "kitchen" | "bar";
  icon?: string | null;
  sort_order: number;
  menus: QrMenuDto[];
}

export interface QrOrderItemDto {
  id: number;
  menu_id: number | null;
  menu_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
  status: string;
  status_label?: string;
  notes?: string | null;
}

export interface QrOrderDto {
  id: number;
  code: string;
  status: string;
  status_label?: string;
  payment_status: string;
  payment_status_label?: string;
  subtotal: number;
  discount_amount: number;
  voucher_code?: string | null;
  service_charge_percent?: number;
  service_charge_amount: number;
  tax_percent?: number;
  tax_amount: number;
  rounding_amount: number;
  total_amount: number;
  paid_amount: number;
  remaining_amount: number;
  opened_via?: string | null;
  source?: string | null;
  session_token?: string | null;
  items?: QrOrderItemDto[];
  created_at: string;
  closed_at?: string | null;
}

export interface QrPaymentDto {
  id: number;
  method: string;
  status: string;
  status_label?: string;
  amount: number;
  currency: string;
  qr_string?: string | null;
  qr_url?: string | null;
  expires_at?: string | null;
  paid_at?: string | null;
  failed_at?: string | null;
  refunded_at?: string | null;
  created_at: string;
}

export interface QrServiceRequestDto {
  id: number;
  type: "call_waiter" | "request_bill";
  status: "pending" | "completed" | "cancelled";
  notes?: string | null;
  request_count?: number;
  created_at: string;
}

export interface QrNotificationDto {
  id: string;
  category: string;
  title: string;
  message: string;
  timestamp: string;
  kind: "order" | "kitchen" | "bill" | "service" | "promo";
  action_path?: string | null;
}

export interface QrNotificationsResponse {
  table_code: string;
  unread_count: number;
  notifications: QrNotificationDto[];
}

export interface QrMenuResponse {
  table: QrTableDto;
  outlet?: QrOutletDto | null;
  settings?: QrSettingsDto | null;
  promos?: QrPromoBannerDto[];
  categories: QrCategoryDto[];
}

export interface QrSessionResponse {
  table: QrTableDto;
  outlet?: QrOutletDto | null;
  settings?: QrSettingsDto | null;
  session: QrOrderDto | null;
  latest_payment: QrPaymentDto | null;
  pending_service_requests?: QrServiceRequestDto[];
}

export interface QrResolveResponse {
  token: string;
  outlet: QrOutletDto;
  table: QrTableDto;
  settings: QrSettingsDto;
}

export interface QrVoucherDto {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  type: "fixed" | "percent";
  value: number;
  max_discount?: number | null;
  min_order_amount: number;
}

export interface QrVoucherValidationResponse {
  voucher: QrVoucherDto;
  discount_amount: number;
}

export function mapCategoryNameToCustomerBucket(name: string): string {
  return name.trim() || "Lainnya";
}

export function mapQrCategoriesToCustomerMenu(categories: QrCategoryDto[]): CustomerMenuItem[] {
  const result: CustomerMenuItem[] = [];
  for (const cat of categories) {
    for (const menu of cat.menus ?? []) {
      result.push({
        id: String(menu.id),
        slug: String(menu.id),
        name: menu.name,
        category: cat.name,
        categoryId: cat.id,
        categorySlug: cat.slug,
        station: cat.station,
        price: Number(menu.price ?? 0),
        description: menu.description?.trim() || "",
        image: menu.photo_url || FALLBACK_MENU_IMAGE,
        isSoldOut: !menu.is_available || menu.is_sold_out,
        tag: cat.name,
      });
    }
  }
  return result;
}

export function formatCartItemNotes(item: CustomerCartItem): string | null {
  const parts: string[] = [];
  if (item.portion?.name && !item.portion.isDefault && item.portion.name !== "Reguler") {
    parts.push(`Porsi: ${item.portion.name}`);
  }
  if (typeof item.spicyLevel === "number" && item.spicyLevel > 0) {
    parts.push(`Pedas Level ${item.spicyLevel}`);
  }
  if (item.selectedModifiers && item.selectedModifiers.length > 0) {
    parts.push(item.selectedModifiers.map((m) => m.name).join(", "));
  }
  if (item.specialNotes?.trim()) {
    parts.push(item.specialNotes.trim());
  }
  return parts.length > 0 ? parts.join(" · ").slice(0, 255) : null;
}

export function buildQrOrderItemsPayload(cart: CustomerCartItem[]) {
  return cart.map((item) => ({
    menu_id: Number(item.menuItem.id),
    quantity: item.quantity,
    notes: formatCartItemNotes(item),
  }));
}

const qrSessionTokens = new Map<string, string>();

function qrSessionStorageKey(token: string): string {
  return `jameja_qr_session:${token}`;
}

export function getStoredQrSessionToken(token: string): string | null {
  const mem = qrSessionTokens.get(token);
  if (mem) return mem;
  if (typeof window !== "undefined") {
    try {
      const stored = window.sessionStorage.getItem(qrSessionStorageKey(token));
      if (stored) {
        qrSessionTokens.set(token, stored);
        return stored;
      }
    } catch {
      // Ignore storage access errors in restricted browsers.
    }
  }
  return null;
}

export function setStoredQrSessionToken(
  token: string,
  sessionToken: string | null | undefined,
): void {
  if (!sessionToken) {
    clearStoredQrSessionToken(token);
    return;
  }
  qrSessionTokens.set(token, sessionToken);
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(qrSessionStorageKey(token), sessionToken);
    } catch {
      // Ignore storage access errors in restricted browsers.
    }
  }
}

export function clearStoredQrSessionToken(token: string): void {
  qrSessionTokens.delete(token);
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(qrSessionStorageKey(token));
    } catch {
      // Ignore storage access errors in restricted browsers.
    }
  }
}

function withQrSessionHeader(token: string, config?: AxiosRequestConfig): AxiosRequestConfig {
  const sessionToken = getStoredQrSessionToken(token);
  if (!sessionToken) return config ?? {};
  return {
    ...config,
    headers: {
      ...config?.headers,
      "X-Qr-Session": sessionToken,
    },
  };
}

export async function resolveQrTableByPath(
  outletSlug: string,
  tableCode: string,
  token?: string | null,
  recordScan = false,
): Promise<QrResolveResponse> {
  const params = new URLSearchParams();
  if (token) params.set("token", token);
  params.set("scan", recordScan ? "1" : "0");
  return apiGet<QrResolveResponse>(
    `/qr/resolve/${encodeURIComponent(outletSlug)}/${encodeURIComponent(tableCode)}?${params.toString()}`,
  );
}

export async function resolveQrTokenToPath(
  token: string,
): Promise<{ outlet_slug: string; table_code: string; token: string }> {
  return apiGet<{ outlet_slug: string; table_code: string; token: string }>(
    `/qr/token/${encodeURIComponent(token)}/resolve`,
  );
}

export async function fetchQrMenu(token: string): Promise<QrMenuResponse> {
  return apiGet<QrMenuResponse>(`/qr/${encodeURIComponent(token)}/menu`);
}

export async function fetchQrSession(token: string): Promise<QrSessionResponse> {
  const res = await apiGet<QrSessionResponse>(
    `/qr/${encodeURIComponent(token)}/session`,
    withQrSessionHeader(token),
  );
  setStoredQrSessionToken(token, res.session?.session_token);
  return res;
}

export async function fetchQrNotifications(token: string): Promise<QrNotificationsResponse> {
  return apiGet<QrNotificationsResponse>(
    `/qr/${encodeURIComponent(token)}/notifications`,
    withQrSessionHeader(token),
  );
}

export async function openQrSession(token: string) {
  const res = await apiPost<{ table: QrTableDto; session: QrOrderDto; created: boolean }>(
    `/qr/${encodeURIComponent(token)}/session`,
    undefined,
    withQrSessionHeader(token),
  );
  setStoredQrSessionToken(token, res.session.session_token);
  return res;
}

export async function validateQrVoucher(
  token: string,
  code: string,
  subtotal: number,
): Promise<QrVoucherValidationResponse> {
  return apiPost<QrVoucherValidationResponse>(
    `/qr/${encodeURIComponent(token)}/vouchers/validate`,
    { code: code.trim().toUpperCase(), subtotal },
    withQrSessionHeader(token),
  );
}

export async function applyQrVoucherToSession(
  token: string,
  code: string,
): Promise<{ order: QrOrderDto }> {
  return apiPost<{ order: QrOrderDto }>(
    `/qr/${encodeURIComponent(token)}/orders/voucher`,
    { code: code.trim().toUpperCase() },
    withQrSessionHeader(token),
  );
}

export async function removeQrVoucherFromSession(token: string): Promise<{ order: QrOrderDto }> {
  return apiDelete<{ order: QrOrderDto }>(
    `/qr/${encodeURIComponent(token)}/orders/voucher`,
    withQrSessionHeader(token),
  );
}

export async function submitQrOrder(
  token: string,
  cart: CustomerCartItem[],
  notes?: string,
  voucherCode?: string | null,
): Promise<QrOrderDto> {
  const items = buildQrOrderItemsPayload(cart);
  const cleanVoucher = voucherCode?.trim().toUpperCase() || undefined;
  const existingSessionToken = getStoredQrSessionToken(token);

  if (existingSessionToken) {
    try {
      const res = await apiPost<{ order: QrOrderDto }>(
        `/qr/${encodeURIComponent(token)}/orders/items`,
        { items, ...(cleanVoucher ? { voucher_code: cleanVoucher } : {}) },
        withQrSessionHeader(token, withIdempotency()),
      );
      setStoredQrSessionToken(token, res.order.session_token);
      return res.order;
    } catch (err) {
      const apiErr = toApiError(err);
      if (apiErr.status !== 404 && apiErr.status !== 409) {
        throw err;
      }
    }
  }

  try {
    const res = await apiPost<{ order: QrOrderDto }>(
      `/qr/${encodeURIComponent(token)}/orders`,
      {
        items,
        notes: notes?.trim() || null,
        ...(cleanVoucher ? { voucher_code: cleanVoucher } : {}),
      },
      withQrSessionHeader(token, withIdempotency()),
    );
    setStoredQrSessionToken(token, res.order.session_token);
    return res.order;
  } catch (err) {
    const apiErr = toApiError(err);
    if (apiErr.status === 409 && apiErr.code === "active_session_exists") {
      if (!getStoredQrSessionToken(token)) {
        await fetchQrSession(token);
      }
      const res = await apiPost<{ order: QrOrderDto }>(
        `/qr/${encodeURIComponent(token)}/orders/items`,
        { items, ...(cleanVoucher ? { voucher_code: cleanVoucher } : {}) },
        withQrSessionHeader(token, withIdempotency()),
      );
      setStoredQrSessionToken(token, res.order.session_token);
      return res.order;
    }
    throw err;
  }
}

export async function createQrPaymentQris(
  token: string,
): Promise<{ order: QrOrderDto; payment: QrPaymentDto }> {
  if (!getStoredQrSessionToken(token)) {
    await fetchQrSession(token);
  }
  const res = await apiPost<{ order: QrOrderDto; payment: QrPaymentDto }>(
    `/qr/${encodeURIComponent(token)}/payments/qris`,
    {},
    withQrSessionHeader(token, withIdempotency()),
  );
  setStoredQrSessionToken(token, res.order.session_token);
  return res;
}

export async function fetchQrPaymentStatus(token: string, paymentId: number | string) {
  return apiGet<{
    order_id: number;
    order_code: string;
    payment_status: string;
    payment_status_label: string;
    total_amount: number;
    paid_amount: number;
    remaining_amount: number;
    payment: QrPaymentDto;
  }>(`/qr/${encodeURIComponent(token)}/payments/${paymentId}`, withQrSessionHeader(token));
}

export async function callQrWaiter(
  token: string,
  notes?: string,
): Promise<{ request: QrServiceRequestDto; duplicate: boolean }> {
  return apiPost<{ request: QrServiceRequestDto; duplicate: boolean }>(
    `/qr/${encodeURIComponent(token)}/call-waiter`,
    notes ? { notes } : {},
    withQrSessionHeader(token),
  );
}

export async function requestQrBill(
  token: string,
  notes?: string,
): Promise<{ request: QrServiceRequestDto; duplicate: boolean }> {
  return apiPost<{ request: QrServiceRequestDto; duplicate: boolean }>(
    `/qr/${encodeURIComponent(token)}/request-bill`,
    notes ? { notes } : {},
    withQrSessionHeader(token),
  );
}

export async function cancelQrServiceRequest(token: string, requestId: number) {
  return apiDelete(
    `/qr/${encodeURIComponent(token)}/service-requests/${requestId}`,
    withQrSessionHeader(token),
  );
}

export async function sendQrEmailReceipt(token: string, email: string) {
  return apiPost<{ order_code: string; email: string }>(
    `/qr/${encodeURIComponent(token)}/receipt/email`,
    { email },
    withQrSessionHeader(token),
  );
}
