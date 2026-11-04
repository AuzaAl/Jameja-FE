import type { Role } from "@/lib/constants";

/**
 * Client-side helper for managing the session and role marker cookies.
 * These cookies are checked by proxy.ts and UI navigation to route
 * users to their role-appropriate home screen.
 */
export const SESSION_COOKIE_NAME = "jameja_session";
export const ROLE_COOKIE_NAME = "jameja_role";

export function setSessionMarker(role?: Role) {
  if (typeof document !== "undefined") {
    document.cookie = `${SESSION_COOKIE_NAME}=true; path=/; max-age=86400; SameSite=Lax`;
    if (role) {
      document.cookie = `${ROLE_COOKIE_NAME}=${encodeURIComponent(role)}; path=/; max-age=86400; SameSite=Lax`;
    }
  }
}

export function getSessionRole(): Role | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${ROLE_COOKIE_NAME}=([^;]*)`));
  return (match ? decodeURIComponent(match[1]) : null) as Role | null;
}

export function clearSessionMarker() {
  if (typeof document !== "undefined") {
    document.cookie = `${SESSION_COOKIE_NAME}=; path=/; max-age=0`;
    document.cookie = `${ROLE_COOKIE_NAME}=; path=/; max-age=0`;
  }
}
