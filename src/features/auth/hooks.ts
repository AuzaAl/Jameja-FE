"use client";

import { useQuery } from "@tanstack/react-query";

import { authService, type AuthUser, type OutletDto } from "@/features/auth/api";
import { queryKeys } from "@/lib/query-keys";
import type { Role } from "@/lib/constants";

/**
 * Current session hook backed by `GET /api/auth/me` via TanStack Query.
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

  const user = query.data?.user as AuthUser | undefined;
  const currentOutlet = (query.data?.current_outlet ?? null) as OutletDto | null;

  return {
    user,
    currentOutlet,
    requiresOutletSelection: Boolean(query.data?.requires_outlet_selection),
    sessionLocked: Boolean(query.data?.session_locked),
    isLoading: query.isLoading,
    isAuthenticated: Boolean(user),
    role: user?.role as Role | undefined,
    permissions: user?.permissions ?? [],
    refetch: query.refetch,
  };
}

/** Convenience role check for conditional UI. */
export function useHasRole(...roles: Role[]) {
  const { role } = useSession();
  return Boolean(role && roles.includes(role));
}

/** Convenience permission check for conditional UI. */
export function useHasPermission(permission: string) {
  const { permissions, role } = useSession();
  if (role === "admin") return true;
  return permissions.includes(permission);
}
