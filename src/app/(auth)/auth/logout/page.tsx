"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import { authService } from "@/features/auth/api";
import { clearClientAuthStorage } from "@/lib/auth-session";

export default function LogoutPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;

    async function runLogout() {
      try {
        await authService.logout();
      } finally {
        clearClientAuthStorage(queryClient);
        if (active) {
          router.replace("/auth/login");
        }
      }
    }

    void runLogout();

    return () => {
      active = false;
    };
  }, [queryClient, router]);

  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-2 text-center">
      <div className="size-6 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900" />
      <p className="text-sm font-medium text-[#09090B]">Mengakhiri sesi terminal...</p>
      <p className="text-xs text-[#71717A]">Menghapus token autentikasi dan cache lokal.</p>
    </div>
  );
}
