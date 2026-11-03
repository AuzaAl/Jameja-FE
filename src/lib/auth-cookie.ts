/**
 * Client-side helper for managing the session marker cookie.
 * This cookie is checked by proxy.ts to allow access to protected routes.
 */
export function setSessionMarker() {
  if (typeof document !== "undefined") {
    document.cookie = "jameja_session=true; path=/; max-age=86400";
  }
}

export function clearSessionMarker() {
  if (typeof document !== "undefined") {
    document.cookie = "jameja_session=; path=/; max-age=0";
  }
}
