import { getBrowserQueryClient } from "@/app/providers/query-provider";
import {
  apiGet,
  apiPost,
  apiPut,
  ensureCsrfCookie,
  getAuthToken,
  setAuthToken,
} from "@/lib/api-client";
import { SESSION_COOKIE_NAME, setSessionMarker } from "@/lib/auth-cookie";
import { clearClientAuthStorage, syncSessionScope } from "@/lib/auth-session";
import { normalizeRole, type Role } from "@/lib/constants";

/**
 * Auth & Outlet service aligned with Jameja-BE (`/api/auth/*`, `/api/outlets`).
 */

export interface OutletDto {
  id: number;
  name: string;
  slug: string;
  code?: string | null;
  address?: string | null;
  phone?: string | null;
  is_active: boolean;
}

export interface BeUserDto {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  outlet_id: number | null;
  is_active?: boolean;
  must_change_password?: boolean;
  roles?: string[];
  role?: string;
  permissions?: string[];
  outlet?: OutletDto | null;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: Role;
  roles: string[];
  permissions: string[];
  outlet_id: number | null;
  outlet?: OutletDto | null;
  must_change_password: boolean;
}

export interface AuthSessionResponse {
  token: string;
  token_type: string;
  user: AuthUser;
  current_outlet: OutletDto | null;
  requires_outlet_selection: boolean;
  must_change_password: boolean;
}

export interface MeResponse {
  user: AuthUser;
  current_outlet: OutletDto | null;
  requires_outlet_selection: boolean;
  session_locked: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
  device_name?: string;
}

export interface PinLoginPayload {
  email: string;
  pin: string;
  device_name?: string;
}

export interface VerifyPinAuthorizer {
  id: number;
  name: string;
  roles?: string[];
}

export interface VerifyPinResponse {
  authorized: boolean;
  permission: string;
  step_up_token: string;
  expires_at?: string;
  authorizer: VerifyPinAuthorizer;
}

function normalizeUser(raw: BeUserDto): AuthUser {
  const roles =
    Array.isArray(raw.roles) && raw.roles.length > 0 ? raw.roles : raw.role ? [raw.role] : [];
  const role = normalizeRole(roles);

  return {
    id: raw.id,
    name: raw.name,
    email: raw.email,
    phone: raw.phone ?? null,
    role,
    roles,
    permissions: raw.permissions ?? [],
    outlet_id: raw.outlet_id ?? null,
    outlet: raw.outlet ?? null,
    must_change_password: Boolean(raw.must_change_password),
  };
}

function normalizeSession(raw: {
  token: string;
  token_type: string;
  user: BeUserDto;
  current_outlet: OutletDto | null;
  requires_outlet_selection: boolean;
  must_change_password: boolean;
}): AuthSessionResponse {
  const user = normalizeUser(raw.user);
  syncSessionScope(user.id, raw.current_outlet?.id ?? user.outlet_id, getBrowserQueryClient());
  if (raw.token) {
    setAuthToken(raw.token);
  }
  setSessionMarker(user.role);

  return {
    ...raw,
    user,
  };
}

export const authService = {
  /** Current authenticated user & session gate status (throws 401 when unauthenticated). */
  me: async (): Promise<MeResponse> => {
    const res = await apiGet<{
      user: BeUserDto;
      current_outlet: OutletDto | null;
      requires_outlet_selection: boolean;
      session_locked: boolean;
    }>("/auth/me");
    const user = normalizeUser(res.user);
    syncSessionScope(user.id, res.current_outlet?.id ?? user.outlet_id, getBrowserQueryClient());
    setSessionMarker(user.role);
    return {
      ...res,
      user,
    };
  },

  /** Email + password login. */
  login: async (payload: LoginPayload): Promise<AuthSessionResponse> => {
    await ensureCsrfCookie(true);
    const res = await apiPost<
      {
        token: string;
        token_type: string;
        user: BeUserDto;
        current_outlet: OutletDto | null;
        requires_outlet_selection: boolean;
        must_change_password: boolean;
      },
      LoginPayload
    >("/auth/login", payload);
    return normalizeSession(res);
  },

  /** Fast PIN login for supervisor / kasir / waiter. */
  loginWithPin: async (payload: PinLoginPayload): Promise<AuthSessionResponse> => {
    await ensureCsrfCookie(true);
    const res = await apiPost<
      {
        token: string;
        token_type: string;
        user: BeUserDto;
        current_outlet: OutletDto | null;
        requires_outlet_selection: boolean;
        must_change_password: boolean;
      },
      PinLoginPayload
    >("/auth/login-pin", payload);
    return normalizeSession(res);
  },

  /** List active outlets the user can access. */
  outlets: () => apiGet<OutletDto[]>("/outlets"),

  /** Select active outlet for the current session/token. */
  selectOutlet: (outletId: number) =>
    apiPut<{ outlet: OutletDto }, { outlet_id: number }>("/auth/outlet", {
      outlet_id: outletId,
    }),

  /** Unlock idle session via PIN or password. */
  unlock: (payload: { pin?: string; password?: string }) =>
    apiPost<{ locked: boolean; user?: BeUserDto }, typeof payload>("/auth/unlock", payload),

  /** Verify supervisor/admin PIN for sensitive actions (void, discount, cancel, close). */
  verifyPin: async (payload: {
    pin: string;
    permission?: string;
    authorizer_id?: number;
  }): Promise<VerifyPinResponse> => {
    return apiPost<VerifyPinResponse, typeof payload>("/auth/verify-pin", payload);
  },

  logout: async () => {
    const hasSessionCookie =
      typeof document !== "undefined" && document.cookie.includes(`${SESSION_COOKIE_NAME}=`);

    if (getAuthToken() || hasSessionCookie) {
      try {
        await apiPost<null>("/auth/logout");
      } catch {
        // Clear local credentials and caches even if the remote token already expired.
      }
    }

    clearClientAuthStorage(getBrowserQueryClient());
  },

  forgotPassword: (email: string) =>
    apiPost<null, { email: string }>("/auth/forgot-password", { email }),

  resetPassword: (payload: {
    token: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) => apiPost<null, typeof payload>("/auth/reset-password", payload),

  changePassword: async (payload: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) => {
    const res = await apiPost<{ user: BeUserDto }, typeof payload>(
      "/auth/change-password",
      payload,
    );
    return {
      user: normalizeUser(res.user),
    };
  },

  /** Ensure the CSRF cookie exists before the first mutating request. */
  primeCsrf: () => ensureCsrfCookie(),
};
