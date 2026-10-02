"use client";

import { useQuery } from "@tanstack/react-query";

import { authService, type AuthUser } from "@/features/auth/api";
import { queryKeys } from "@/lib/query-keys";
import type { Role } from "@/lib/constants";

/**
 * Current session hook. Data lives in TanStack Query (server state).
 * A 401 is expected for anonymous visitors, so it is not retried.
 */
export function useSession() {
  const query = useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: authService.me,
    retry: false,
    staleTime: 5 * 60 * 1000,
    throwOnError: false,
  });

  const user = query.data as AuthUser | undefined;

  return {
    user,
    isLoading: query.isLoading,
    isAuthenticated: Boolean(user),
    role: user?.role as Role | undefined,
    refetch: query.refetch,
  };
}

/** Convenience role check for conditional UI. */
export function useHasRole(...roles: Role[]) {
  const { role } = useSession();
  return Boolean(role && roles.includes(role));
}
