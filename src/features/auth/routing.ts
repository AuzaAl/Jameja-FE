import type { Route } from "next";
import { ROLE_HOME, type Role } from "@/lib/constants";

/**
 * Validate a post-auth `next` redirect target strictly as a relative same-origin path.
 * Rejects protocol-relative (`//`), backslash (`/\\`), external schemes, and control chars.
 */
export function resolveSafeNextRoute(nextParam: string | null): Route | null {
  if (!nextParam) return null;
  const trimmed = nextParam.trim();

  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(trimmed)
  ) {
    return null;
  }

  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") {
      return null;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}` as Route;
  } catch {
    return null;
  }
}

/**
 * Menentukan rute selanjutnya setelah login/PIN/pilih outlet berdasarkan status BE & role.
 *
 * Aturan Alur:
 * 1. Jika `mustChangePassword === true` → wajib ganti password di `/auth/ganti-password`
 * 2. Jika belum memiliki outlet aktif (`!hasSelectedOutlet`) → `/auth/outlet`
 * 3. Jika Kasir sudah memilih outlet → cek/buka shift (`/auth/buka-shift`) atau `/pos`
 * 4. Role lain → landing home masing-masing (`ROLE_HOME[role]`)
 */
export function resolvePostLoginRoute(
  role: Role,
  hasSelectedOutlet: boolean = false,
  mustChangePassword: boolean = false,
): Route {
  if (mustChangePassword) {
    return "/auth/ganti-password" as Route;
  }

  if (!hasSelectedOutlet) {
    return `/auth/outlet?role=${role}` as Route;
  }

  if (role === "kasir") {
    return "/auth/buka-shift" as Route;
  }

  return (ROLE_HOME[role] || "/pos") as Route;
}

/**
 * Heuristik deteksi role untuk mode demo / fallback lokal.
 */
export function detectRoleFromIdentifier(identifier: string): Role {
  const clean = identifier.trim().toLowerCase();

  if (clean.startsWith("wtr") || clean.includes("waiter") || clean.includes("pelayan")) {
    return "waiter";
  }
  if (clean.startsWith("ktc") || clean.includes("kitchen") || clean.includes("dapur")) {
    return "kitchen";
  }
  if (clean.startsWith("bar")) {
    return "bar";
  }
  if (clean.startsWith("spv") || clean.includes("supervisor") || clean.includes("manager")) {
    return "supervisor";
  }
  if (
    clean.startsWith("adm") ||
    clean.includes("admin") ||
    clean.startsWith("own") ||
    clean.includes("owner") ||
    clean.includes("bos")
  ) {
    return "admin";
  }

  return "kasir";
}

export function detectRoleFromPin(pin: string): Role {
  if (pin.startsWith("2")) return "waiter";
  if (pin.startsWith("3")) return "kitchen";
  if (pin.startsWith("4")) return "supervisor";
  if (pin.startsWith("9")) return "admin";
  return "kasir";
}
