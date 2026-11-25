"use client";

import { useSyncExternalStore } from "react";

import { getSessionRole } from "@/lib/auth-cookie";
import { ROLE_LABEL, type Role } from "@/lib/constants";

const emptySubscribe = () => () => {};

interface SessionProfile {
  name: string;
  initials: string;
  roleLabel: string;
  role: Role | null;
}

const DEFAULT_PROFILE: SessionProfile = {
  name: "Admin Outlet",
  initials: "AO",
  roleLabel: "Admin",
  role: null,
};

function buildProfile(role: Role | null): SessionProfile {
  if (!role) return DEFAULT_PROFILE;
  const label = ROLE_LABEL[role] ?? "Staff";
  const initials = label.slice(0, 2).toUpperCase();
  return {
    name: `${label} Outlet`,
    initials,
    roleLabel: `Shift · ${label}`,
    role,
  };
}

/**
 * SSR-safe hook returning display profile metadata derived from the active session role cookie.
 */
export function useSessionProfile(): SessionProfile {
  const role = useSyncExternalStore(
    emptySubscribe,
    () => getSessionRole(),
    () => null,
  );
  return buildProfile(role);
}
