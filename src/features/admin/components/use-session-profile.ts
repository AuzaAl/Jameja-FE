"use client";

import { useSyncExternalStore } from "react";

import { useSession } from "@/features/auth/hooks";
import { getSessionRole } from "@/lib/auth-cookie";
import { ROLE_LABEL, type Role } from "@/lib/constants";

const emptySubscribe = () => () => {};

interface SessionProfile {
  name: string;
  initials: string;
  roleLabel: string;
  shortRoleLabel: string;
  role: Role | null;
  outletName: string | null;
}

const DEFAULT_PROFILE: SessionProfile = {
  name: "Admin Outlet",
  initials: "AO",
  roleLabel: "Admin",
  shortRoleLabel: "Admin",
  role: null,
  outletName: null,
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function buildCookieFallback(role: Role | null): SessionProfile {
  if (!role) return DEFAULT_PROFILE;
  const label = ROLE_LABEL[role] ?? "Staff";
  return {
    name: `${label} Outlet`,
    initials: label.slice(0, 2).toUpperCase(),
    roleLabel: `Shift · ${label}`,
    shortRoleLabel: label,
    role,
    outletName: null,
  };
}

/**
 * Returns live authenticated user profile from `GET /api/auth/me` (via `useSession`),
 * with SSR-safe cookie marker fallback while loading.
 */
export function useSessionProfile(): SessionProfile {
  const { user, currentOutlet } = useSession();
  const cookieRole = useSyncExternalStore(
    emptySubscribe,
    () => getSessionRole(),
    () => null,
  );

  if (user) {
    const label = ROLE_LABEL[user.role] ?? "Staff";
    return {
      name: user.name,
      initials: getInitials(user.name),
      roleLabel: currentOutlet ? `${label} · ${currentOutlet.name}` : label,
      shortRoleLabel: label,
      role: user.role,
      outletName: currentOutlet?.name ?? null,
    };
  }

  return buildCookieFallback(cookieRole);
}
