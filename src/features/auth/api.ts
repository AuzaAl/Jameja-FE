import { apiGet, apiPost, ensureCsrfCookie } from "@/lib/api-client";
import type { Role } from "@/lib/constants";

/**
 * Auth service (task [02.11]).
 *
 * Sanctum SPA flow:
 *   1. GET  /sanctum/csrf-cookie      → prime the XSRF-TOKEN cookie
 *   2. POST /api/login                → creates the session cookie
 *   3. GET  /api/me                   → current user + role + outlet
 *   4. POST /api/logout               → destroys the session
 *
 * Device tokens (tablet waiter / KDS) use the same endpoints but send
 * `Authorization: Bearer <token>` instead of relying on the cookie.
 */

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  outlet_id: number | null;
  /** True when the account must change its password before continuing. */
  must_change_password?: boolean;
  permissions?: string[];
}

export interface LoginPayload {
  email: string;
  password: string;
  remember?: boolean;
}

export interface PinLoginPayload {
  outlet_id: number;
  pin: string;
}

export const authService = {
  /** Current authenticated user (throws 401 when no session). */
  me: () => apiGet<AuthUser>("/me"),

  /** Email + password login (owner / admin). */
  login: (payload: LoginPayload) => apiPost<{ user: AuthUser }, LoginPayload>("/login", payload),

  /** Fast PIN login for kasir / waiter. */
  loginWithPin: (payload: PinLoginPayload) =>
    apiPost<{ user: AuthUser }, PinLoginPayload>("/login/pin", payload),

  /** Switch the active outlet for staff assigned to multiple branches. */
  selectOutlet: (outletId: number) =>
    apiPost<{ user: AuthUser }, { outlet_id: number }>("/auth/outlet", { outlet_id: outletId }),

  logout: () => apiPost<null>("/logout"),

  forgotPassword: (email: string) =>
    apiPost<null, { email: string }>("/forgot-password", { email }),

  resetPassword: (payload: { token: string; email: string; password: string }) =>
    apiPost<null, typeof payload>("/reset-password", payload),

  changePassword: (payload: { current_password: string; password: string }) =>
    apiPost<null, typeof payload>("/password", payload),

  /** Ensure the CSRF cookie exists before the first mutating request. */
  primeCsrf: () => ensureCsrfCookie(),
};
