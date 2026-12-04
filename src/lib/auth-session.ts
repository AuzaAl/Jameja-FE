import type { QueryClient } from "@tanstack/react-query";

import { resetCsrfPrimed, setAuthToken } from "@/lib/api-client";
import { clearSessionMarker } from "@/lib/auth-cookie";
import { disconnectEcho } from "@/lib/echo";

export const QUERY_CACHE_STORAGE_KEY = "jameja-query-cache";
export const SESSION_SCOPE_STORAGE_KEY = "jameja_session_scope";

export function clearPersistedQueryCache(): void {
  if (typeof window === "undefined") return;

  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(QUERY_CACHE_STORAGE_KEY)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Ignore storage access errors in restricted browsers.
  }
}

export function clearServiceWorkerAuthCaches(): void {
  if (typeof window === "undefined") return;

  if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({ type: "CLEAR_NAV_CACHE" });
  }

  if ("caches" in window) {
    void window.caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("jameja-static-"))
            .map((key) => window.caches.delete(key)),
        ),
      )
      .catch(() => undefined);
  }
}

export function syncSessionScope(
  userId: number | string,
  outletId?: number | string | null,
  queryClient?: QueryClient | null,
): void {
  if (typeof window === "undefined") return;

  const nextScope = `${userId}:${outletId ?? "none"}`;

  try {
    const prevScope = window.localStorage.getItem(SESSION_SCOPE_STORAGE_KEY);
    if (prevScope !== null && prevScope !== nextScope) {
      queryClient?.clear();
      clearPersistedQueryCache();
      disconnectEcho();
    }
    window.localStorage.setItem(SESSION_SCOPE_STORAGE_KEY, nextScope);
  } catch {
    // Ignore storage access errors in restricted browsers.
  }
}

export function clearClientAuthStorage(queryClient?: QueryClient | null): void {
  setAuthToken(null);
  resetCsrfPrimed();
  clearSessionMarker();
  disconnectEcho();

  if (queryClient) {
    void queryClient.cancelQueries();
    queryClient.clear();
  }

  clearPersistedQueryCache();

  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(SESSION_SCOPE_STORAGE_KEY);
      window.sessionStorage.removeItem(SESSION_SCOPE_STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted browsers.
    }
  }

  clearServiceWorkerAuthCaches();
}
