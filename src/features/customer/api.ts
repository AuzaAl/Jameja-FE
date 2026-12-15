import type { AxiosRequestConfig } from "axios";

import { FALLBACK_MENU_IMAGE } from "@/features/admin/menu/api";
import { apiGet, apiPost, toApiError, withIdempotency } from "@/lib/api-client";
import type { CustomerCartItem, CustomerMenuItem } from "./types";

export interface QrTableDto {
  id: number;
  code: string;
  name?: string | null;
  capacity: number;
  status: string;
  status_label?: string;
  is_grouped?: boolean;
  area?: { id: number; name: string } | null;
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
  service_charge_amount: number;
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

export interface QrMenuResponse {
  table: QrTableDto;
  categories: QrCategoryDto[];
}

export interface QrSessionResponse {
  table: QrTableDto;
  session: QrOrderDto | null;
  latest_payment: QrPaymentDto | null;
}

export function mapCategoryNameToCustomerBucket(name: string): CustomerMenuItem["category"] {
  const normalized = name.toLowerCase();
  if (
    normalized.includes("minum") ||
    normalized.includes("bever") ||
    normalized.includes("drink") ||
    normalized.includes("coffee") ||
    normalized.includes("tea")
  ) {
    return "Minuman";
  }
  if (normalized.includes("roti") || normalized.includes("naan") || normalized.includes("bread")) {
    return "Roti";
  }
  if (
    normalized.includes("camil") ||
    normalized.includes("snack") ||
    normalized.includes("appetizer")
  ) {
    return "Camilan";
  }
  if (normalized.includes("dessert") || normalized.includes("manis")) {
    return "Lainnya";
  }
  return "Makanan";
}

export function mapQrCategoriesToCustomerMenu(categories: QrCategoryDto[]): CustomerMenuItem[] {
  const result: CustomerMenuItem[] = [];
  for (const cat of categories) {
    const mappedCat = mapCategoryNameToCustomerBucket(cat.name);
    for (const menu of cat.menus ?? []) {
      result.push({
        id: String(menu.id),
        slug: String(menu.id),
        name: menu.name,
        category: mappedCat,
        price: Number(menu.price ?? 0),
        description: menu.description?.trim() || cat.name,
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
  if (item.portion?.name && !item.portion.isDefault) {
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

export async function openQrSession(token: string) {
  const res = await apiPost<{ table: QrTableDto; session: QrOrderDto; created: boolean }>(
    `/qr/${encodeURIComponent(token)}/session`,
    undefined,
    withQrSessionHeader(token),
  );
  setStoredQrSessionToken(token, res.session.session_token);
  return res;
}

export async function submitQrOrder(
  token: string,
  cart: CustomerCartItem[],
  notes?: string,
): Promise<QrOrderDto> {
  const items = buildQrOrderItemsPayload(cart);
  const existingSessionToken = getStoredQrSessionToken(token);

  if (existingSessionToken) {
    try {
      const res = await apiPost<{ order: QrOrderDto }>(
        `/qr/${encodeURIComponent(token)}/orders/items`,
        { items },
        withQrSessionHeader(token, withIdempotency()),
      );
      setStoredQrSessionToken(token, res.order.session_token);
      return res.order;
    } catch (err) {
      const apiErr = toApiError(err);
      if (apiErr.status !== 404 && apiErr.status !== 409) {
        throw err;
      }
      // Fall through to open a fresh QR order if the cached session token is stale.
    }
  }

  try {
    const res = await apiPost<{ order: QrOrderDto }>(
      `/qr/${encodeURIComponent(token)}/orders`,
      { items, notes: notes?.trim() || null },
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
        { items },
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

export async function callQrWaiter(token: string, notes?: string) {
  return apiPost(
    `/qr/${encodeURIComponent(token)}/call-waiter`,
    notes ? { notes } : {},
    withQrSessionHeader(token),
  );
}

export async function requestQrBill(token: string, notes?: string) {
  return apiPost(
    `/qr/${encodeURIComponent(token)}/request-bill`,
    notes ? { notes } : {},
    withQrSessionHeader(token),
  );
}
