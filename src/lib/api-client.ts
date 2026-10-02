import axios, { AxiosError, type AxiosInstance, type AxiosRequestConfig } from "axios";

import { apiBaseUrl, csrfCookieUrl, env } from "@/config/env";

/**
 * Laravel API response envelope (task [01.13] backend format).
 *
 *   { "success": true, "data": ..., "message": "..." }
 */
export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: Record<string, unknown>;
}

/** Normalised error shape surfaced to the UI. */
export interface ApiErrorBody {
  message: string;
  status: number;
  errors?: Record<string, string[]>;
}

/**
 * A single axios instance for all Laravel calls.
 *
 * Sanctum SPA auth: the browser holds an httpOnly session cookie, so every
 * request must send `withCredentials`. XSRF-TOKEN is a readable cookie that
 * axios echoes back as the X-XSRF-TOKEN header automatically.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
  timeout: 20_000,
});

// ---------------------------------------------------------------------------
// 401 / 403 handling (task [02.11])
// ---------------------------------------------------------------------------

export type AuthEventType = "unauthorized" | "forbidden";

type AuthEventHandler = (type: AuthEventType, error: ApiErrorBody) => void;

const authHandlers = new Set<AuthEventHandler>();

/**
 * Subscribe to auth failures. The app shell registers one handler that
 * redirects to /auth/login on 401 and /error/403 on 403.
 * Returns an unsubscribe function.
 */
export function onAuthError(handler: AuthEventHandler): () => void {
  authHandlers.add(handler);
  return () => authHandlers.delete(handler);
}

function emitAuthError(type: AuthEventType, error: ApiErrorBody) {
  authHandlers.forEach((handler) => handler(type, error));
}

/** True when the failing request is the login attempt itself (don't redirect). */
function isAuthEndpoint(url?: string): boolean {
  if (!url) return false;
  return /(^|\/)(login|logout|pin|sanctum\/csrf-cookie|broadcasting\/auth)/.test(url);
}

// ---------------------------------------------------------------------------
// Response / error interceptors
// ---------------------------------------------------------------------------

export function toApiError(error: unknown): ApiErrorBody {
  if (error instanceof AxiosError) {
    const status = error.response?.status ?? 0;
    const payload = error.response?.data as
      { message?: string; errors?: Record<string, string[]> } | undefined;

    if (!error.response) {
      return { status: 0, message: "Tidak dapat terhubung ke server. Periksa koneksi Anda." };
    }

    return {
      status,
      message: payload?.message ?? error.message ?? "Terjadi kesalahan.",
      errors: payload?.errors,
    };
  }

  return { status: 0, message: "Terjadi kesalahan yang tidak terduga." };
}

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const apiError = toApiError(error);
    const originalUrl = error instanceof AxiosError ? error.config?.url : undefined;

    if (apiError.status === 401 && !isAuthEndpoint(originalUrl)) {
      emitAuthError("unauthorized", apiError);
    } else if (apiError.status === 403) {
      emitAuthError("forbidden", apiError);
    }

    return Promise.reject(apiError);
  },
);

// ---------------------------------------------------------------------------
// Sanctum CSRF bootstrap
// ---------------------------------------------------------------------------

let csrfPrimed = false;

/**
 * Fetch the Sanctum CSRF cookie so subsequent state-changing requests
 * (POST/PUT/PATCH/DELETE) carry a valid X-XSRF-TOKEN.
 * Safe to call repeatedly — the cookie is only primed once per page load.
 */
export async function ensureCsrfCookie(force = false): Promise<void> {
  if (csrfPrimed && !force) return;
  await axios.get(csrfCookieUrl, { withCredentials: true });
  csrfPrimed = true;
}

// ---------------------------------------------------------------------------
// Typed helpers
// ---------------------------------------------------------------------------

/** Unwrap the Laravel `{ success, data }` envelope. */
function unwrap<T>(envelope: ApiEnvelope<T> | T): T {
  if (envelope && typeof envelope === "object" && "data" in (envelope as object)) {
    return (envelope as ApiEnvelope<T>).data;
  }
  return envelope as T;
}

export async function apiGet<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const { data } = await apiClient.get<ApiEnvelope<T>>(url, config);
  return unwrap<T>(data);
}

export async function apiPost<T, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> {
  await ensureCsrfCookie();
  const { data } = await apiClient.post<ApiEnvelope<T>>(url, body, config);
  return unwrap<T>(data);
}

export async function apiPut<T, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> {
  await ensureCsrfCookie();
  const { data } = await apiClient.put<ApiEnvelope<T>>(url, body, config);
  return unwrap<T>(data);
}

export async function apiPatch<T, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> {
  await ensureCsrfCookie();
  const { data } = await apiClient.patch<ApiEnvelope<T>>(url, body, config);
  return unwrap<T>(data);
}

export async function apiDelete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  await ensureCsrfCookie();
  const { data } = await apiClient.delete<ApiEnvelope<T>>(url, config);
  return unwrap<T>(data);
}

/** Absolute URL helper for endpoints outside the axios instance (e.g. Echo auth). */
export function absoluteApiUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${env.NEXT_PUBLIC_API_URL.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}
