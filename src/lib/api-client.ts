import axios, { AxiosError, type AxiosInstance, type AxiosRequestConfig } from "axios";

import { apiBaseUrl, csrfCookieUrl, env } from "@/config/env";

/**
 * Laravel API response envelope.
 *
 *   { "success": true, "data": ..., "message": "...", "meta"?: ... }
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
  code?: string;
  data?: Record<string, unknown> | null;
  retryAfter?: number;
  errors?: Record<string, string[]>;
}

// ---------------------------------------------------------------------------
// Optional Bearer token support (Sanctum SPA cookie is primary; token is fallback/device)
// ---------------------------------------------------------------------------

let bearerToken: string | null = null;

export function setAuthToken(token: string | null): void {
  bearerToken = token;
  if (typeof window !== "undefined") {
    try {
      if (token) {
        window.sessionStorage.setItem("jameja_api_token", token);
      } else {
        window.sessionStorage.removeItem("jameja_api_token");
      }
    } catch {
      // Ignore storage access errors in restricted browsers.
    }
  }
}

export function getAuthToken(): string | null {
  if (bearerToken) return bearerToken;
  if (typeof window !== "undefined") {
    try {
      bearerToken = window.sessionStorage.getItem("jameja_api_token");
    } catch {
      return null;
    }
  }
  return bearerToken;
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

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---------------------------------------------------------------------------
// Auth & Business Error Event Bridge (401 / 403 / 409 / 423)
// ---------------------------------------------------------------------------

export type AuthEventType =
  "unauthorized" | "forbidden" | "password_change_required" | "outlet_required" | "session_locked";

type AuthEventHandler = (type: AuthEventType, error: ApiErrorBody) => void;

const authHandlers = new Set<AuthEventHandler>();

/**
 * Subscribe to auth/session gate failures. The app shell registers one handler
 * that routes to /auth/login, /auth/ganti-password, /auth/outlet,
 * /auth/kunci-sesi, or /error/403.
 */
export function onAuthError(handler: AuthEventHandler): () => void {
  authHandlers.add(handler);
  return () => authHandlers.delete(handler);
}

function emitAuthError(type: AuthEventType, error: ApiErrorBody) {
  authHandlers.forEach((handler) => handler(type, error));
}

/** True when the failing request is a login/unlock attempt itself (don't auto-redirect). */
function isAuthEndpoint(url?: string): boolean {
  if (!url) return false;
  return /(^|\/)(auth\/)?(login|login-pin|logout|unlock|pin|verify-pin|sanctum\/csrf-cookie|broadcasting\/auth)(\/|$)/.test(
    url,
  );
}

// ---------------------------------------------------------------------------
// Response / error interceptors
// ---------------------------------------------------------------------------

export function toApiError(error: unknown): ApiErrorBody {
  if (error instanceof AxiosError) {
    const status = error.response?.status ?? 0;
    const payload = error.response?.data as
      | {
          message?: string;
          code?: string;
          data?: Record<string, unknown> | null;
          errors?: Record<string, string[]>;
        }
      | undefined;

    if (!error.response) {
      return { status: 0, message: "Tidak dapat terhubung ke server. Periksa koneksi Anda." };
    }

    const headerRetry = error.response.headers?.["retry-after"];
    const payloadRetry =
      typeof payload?.data?.retry_after_seconds === "number"
        ? payload.data.retry_after_seconds
        : undefined;
    const parsedHeaderRetry = headerRetry ? Number(headerRetry) : undefined;
    const retryAfter =
      payloadRetry ?? (Number.isFinite(parsedHeaderRetry) ? parsedHeaderRetry : undefined);

    return {
      status,
      code: payload?.code,
      data: payload?.data ?? null,
      retryAfter,
      message: payload?.message ?? error.message ?? "Terjadi kesalahan.",
      errors: payload?.errors,
    };
  }

  if (error && typeof error === "object" && "message" in error && "status" in error) {
    return error as ApiErrorBody;
  }

  return { status: 0, message: "Terjadi kesalahan yang tidak terduga." };
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (error instanceof AxiosError && error.response?.status === 419 && error.config) {
      const retryConfig = error.config as AxiosRequestConfig & { _csrfRetried?: boolean };
      if (!retryConfig._csrfRetried) {
        retryConfig._csrfRetried = true;
        csrfPrimed = false;
        try {
          await ensureCsrfCookie(true);
          return await apiClient.request(retryConfig);
        } catch (retryError) {
          return Promise.reject(toApiError(retryError));
        }
      }
    }

    const apiError = toApiError(error);
    const originalUrl = error instanceof AxiosError ? error.config?.url : undefined;

    if (apiError.status === 401 && !isAuthEndpoint(originalUrl)) {
      emitAuthError("unauthorized", apiError);
    } else if (apiError.status === 403) {
      if (apiError.code === "password_change_required") {
        emitAuthError("password_change_required", apiError);
      } else {
        emitAuthError("forbidden", apiError);
      }
    } else if (apiError.status === 409 && apiError.code === "outlet_required") {
      emitAuthError("outlet_required", apiError);
    } else if (apiError.status === 423 && apiError.code === "session_locked") {
      emitAuthError("session_locked", apiError);
    }

    return Promise.reject(apiError);
  },
);

// ---------------------------------------------------------------------------
// Idempotency helper
// ---------------------------------------------------------------------------

export function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export function withIdempotency(
  config?: AxiosRequestConfig,
  key: string = createIdempotencyKey(),
): AxiosRequestConfig {
  return {
    ...config,
    headers: {
      ...config?.headers,
      "Idempotency-Key": key,
    },
  };
}

// ---------------------------------------------------------------------------
// Sanctum CSRF bootstrap
// ---------------------------------------------------------------------------

let csrfPrimed = false;

/** Reset cached CSRF cookie state (e.g. after logout or session invalidation). */
export function resetCsrfPrimed(): void {
  csrfPrimed = false;
}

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
