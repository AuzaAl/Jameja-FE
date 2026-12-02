"use client";

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  persistQueryClientRestore,
  persistQueryClientSubscribe,
  type PersistQueryClientOptions,
} from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";

import { resolveSafeNextRoute } from "@/features/auth/routing";
import { onAuthError } from "@/lib/api-client";
import { clearClientAuthStorage, QUERY_CACHE_STORAGE_KEY } from "@/lib/auth-session";

/**
 * TanStack Query setup (task [02.8]).
 *
 * - 90% of app state is server data and lives here (see STACK.md).
 * - `staleTime` is > 0 so SSR-hydrated data is not refetched immediately.
 * - The cache is persisted to localStorage so the waiter/KDS keep working
 *   when the connection drops (offline-first, STACK.md point 4).
 */

export const PERSIST_MAX_AGE = 1000 * 60 * 60 * 24; // 24h

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: PERSIST_MAX_AGE,
        retry: (failureCount, error) => {
          // Never retry auth/permission/state-conflict failures.
          const status = (error as { status?: number })?.status;
          if (
            status === 401 ||
            status === 403 ||
            status === 404 ||
            status === 409 ||
            status === 422 ||
            status === 423
          ) {
            return false;
          }
          return failureCount < 2;
        },
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getBrowserQueryClient(): QueryClient | undefined {
  return browserQueryClient;
}

function getQueryClient() {
  if (typeof window === "undefined") {
    // Server: always create a fresh client so requests never share state.
    return makeQueryClient();
  }
  // Browser: reuse the same client across React suspense boundaries.
  if (!browserQueryClient) browserQueryClient = makeQueryClient();
  return browserQueryClient;
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(getQueryClient);

  // Bridge API 401/403/409/423 events to app navigation.
  useEffect(() => {
    const unsubscribe = onAuthError((type) => {
      const hardNavigate = (href: string) => window.location.assign(href);
      const safeNext = resolveSafeNextRoute(window.location.pathname + window.location.search);
      const nextQuery = safeNext ? `?next=${encodeURIComponent(safeNext)}` : "";

      if (type === "unauthorized") {
        // Clear tokens, marker cookies, Echo sockets, and cached server data before re-login.
        clearClientAuthStorage(queryClient);
        hardNavigate(`/auth/login${nextQuery}`);
      } else if (type === "password_change_required") {
        hardNavigate("/auth/ganti-password");
      } else if (type === "outlet_required") {
        hardNavigate("/auth/outlet");
      } else if (type === "session_locked") {
        hardNavigate(`/auth/kunci-sesi${nextQuery}`);
      } else {
        hardNavigate("/error/403");
      }
    });
    return unsubscribe;
  }, [queryClient]);

  // Restore & subscribe persisted query cache only after document hydration completes,
  // preventing SSR + streamed <Suspense> boundaries from diffing against localStorage data.
  useEffect(() => {
    if (typeof window === "undefined") return;
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    let timerId: number | undefined;

    const startPersist = () => {
      if (cancelled) return;
      const persistOptions: PersistQueryClientOptions = {
        queryClient,
        persister: createSyncStoragePersister({
          storage: window.localStorage,
          key: QUERY_CACHE_STORAGE_KEY,
          throttleTime: 250,
        }),
        maxAge: PERSIST_MAX_AGE,
        // Never persist volatile auth state, staff PII, audit trails, or secret table QR tokens.
        dehydrateOptions: {
          shouldDehydrateQuery: (query) => {
            const key = query.queryKey[0];
            if (key === "auth" || key === "users" || key === "audit") return false;
            if (key === "tables" && query.queryKey[1] === "qr") return false;
            return query.state.status === "success";
          },
        },
      };

      void persistQueryClientRestore(persistOptions).finally(() => {
        if (!cancelled) {
          unsubscribe = persistQueryClientSubscribe(persistOptions);
        }
      });
    };

    const scheduleStart = () => {
      // Wait past React's initial selective <Suspense> hydration passes after scripts load.
      timerId = window.setTimeout(startPersist, 250);
    };

    if (document.readyState === "complete") {
      scheduleStart();
    } else {
      window.addEventListener("load", scheduleStart, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", scheduleStart);
      if (timerId !== undefined) window.clearTimeout(timerId);
      unsubscribe?.();
    };
  }, [queryClient]);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
