import type { Route } from "next";
import { ROLE_HOME, type Role } from "@/lib/constants";

/**
 * Heuristik deteksi role untuk development/mock environment saat BE belum terhubung.
 * Mengidentifikasi role berdasarkan awalan ID staf atau teks email.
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

  // Default staf operasional kasir
  return "kasir";
}

/**
 * Heuristik deteksi role untuk PIN numpad cepat.
 * Format angka awal / pola umum:
 *  - 1xxx = Kasir
 *  - 2xxx = Waiter
 *  - 3xxx = Kitchen / Bar
 *  - 4xxx = Supervisor
 *  - 9xxx = Admin / Owner
 */
export function detectRoleFromPin(pin: string): Role {
  if (pin.startsWith("2")) return "waiter";
  if (pin.startsWith("3")) return "kitchen";
  if (pin.startsWith("4")) return "supervisor";
  if (pin.startsWith("9")) return "admin";
  return "kasir";
}

/**
 * Menentukan rute selanjutnya setelah login berhasil berdasarkan role.
 *
 * Aturan Alur:
 * - Kasir: Butuh pilih outlet -> Buka Shift & Modal Kas -> POS
 * - Waiter: Butuh pilih outlet -> Langsung ke Table View Waiter (tanpa buka shift laci)
 * - Supervisor: Butuh pilih outlet -> Dashboard Operasional Supervisor
 * - Kitchen & Bar: Masuk langsung ke KDS Kitchen
 * - Admin & Owner: Masuk langsung ke Dashboard Admin
 */
export function resolvePostLoginRoute(role: Role, hasSelectedOutlet: boolean = false): Route {
  if (hasSelectedOutlet) {
    if (role === "kasir") {
      return "/auth/buka-shift" as Route;
    }
    return (ROLE_HOME[role] || "/pos") as Route;
  }

  // Tahap awal setelah login:
  switch (role) {
    case "kasir":
    case "waiter":
    case "supervisor":
      return `/auth/outlet?role=${role}` as Route;
    case "kitchen":
    case "bar":
      return "/kitchen" as Route;
    case "owner":
    case "admin":
      return "/admin" as Route;
    default:
      return `/auth/outlet?role=${role}` as Route;
  }
}
