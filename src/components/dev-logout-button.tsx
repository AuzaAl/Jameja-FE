"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { User } from "lucide-react";
import { LogoutIcon } from "@/components/icons/animated";
import { clearSessionMarker, getSessionRole } from "@/lib/auth-cookie";
import { ROLE_LABEL, type Role } from "@/lib/constants";

/**
 * Tombol floating logout sementara untuk mempermudah testing & QA
 * berpindah-pindah role kapan saja tanpa harus clear cookies manual.
 */
export function DevLogoutButton() {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<Role | null>(() =>
    typeof window !== "undefined" ? getSessionRole() : null,
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setRole(getSessionRole());
    }, 0);
    return () => clearTimeout(timer);
  }, [pathname]);

  // Sembunyikan jika sedang di layar login / pin
  if (pathname === "/auth/login" || pathname === "/auth/pin") {
    return null;
  }

  function handleLogout() {
    clearSessionMarker();
    router.push("/auth/logout");
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 flex items-center gap-2.5 rounded-full border border-zinc-200 bg-white/95 px-4 py-2 shadow-xl backdrop-blur transition-all hover:scale-105 hover:shadow-2xl dark:border-zinc-800 dark:bg-zinc-900/95">
      {role ? (
        <span className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200">
          <User className="size-3.5 text-zinc-500" />
          <span>Sesi: {ROLE_LABEL[role] || role}</span>
        </span>
      ) : null}
      {role ? <span className="h-3 w-px bg-zinc-200 dark:bg-zinc-700" /> : null}
      <button
        type="button"
        onClick={handleLogout}
        className="flex items-center gap-1.5 text-xs font-bold text-rose-600 transition hover:text-rose-700 dark:text-rose-400"
      >
        <LogoutIcon size={16} />
        <span>Keluar ke Login</span>
      </button>
    </div>
  );
}
