"use client";

import { useSyncExternalStore } from "react";
import type { Route } from "next";

import { getRoleHomeRoute, getSessionRole } from "@/lib/auth-cookie";

const emptySubscribe = () => () => {};

/**
 * Returns the home route for the active session role on the client,
 * falling back to `/` during SSR to prevent hydration mismatches.
 */
export function useRoleHomeRoute(): Route {
  return useSyncExternalStore(
    emptySubscribe,
    () => getRoleHomeRoute(getSessionRole()) as Route,
    () => "/" as Route,
  );
}
