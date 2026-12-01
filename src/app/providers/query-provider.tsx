"use client";

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider, isServer } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";

import { onAuthError } from "@/lib/api-client";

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

function getQueryClient() {
  if (isServer) {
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
      const next = encodeURIComponent(window.location.pathname + window.location.search);

      if (type === "unauthorized") {
        // Clear cached server data so a re-login starts clean.
        queryClient.clear();
        hardNavigate(`/auth/login?next=${next}`);
      } else if (type === "password_change_required") {
        hardNavigate("/auth/ganti-password");
      } else if (type === "outlet_required") {
        hardNavigate("/auth/outlet");
      } else if (type === "session_locked") {
        hardNavigate(`/auth/kunci-sesi?next=${next}`);
      } else {
        hardNavigate("/error/403");
      }
    });
    return unsubscribe;
  }, [queryClient]);

  // Server render: a plain provider (no localStorage available).
  if (isServer) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister: createSyncStoragePersister({
          storage: typeof window !== "undefined" ? window.localStorage : undefined,
          key: "jameja-query-cache",
          throttleTime: 1000,
        }),
        maxAge: PERSIST_MAX_AGE,
        // Never persist volatile auth state.
        dehydrateOptions: {
          shouldDehydrateQuery: (query) => {
            const key = query.queryKey[0];
            if (key === "auth") return false;
            return query.state.status === "success";
          },
        },
      }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
