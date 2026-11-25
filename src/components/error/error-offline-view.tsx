"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";

import { StatusFeedbackView } from "@/components/shared/status-feedback-view";
import { Button } from "@/components/ui/button";
import { useRoleHomeRoute } from "./use-role-home";

function subscribeOnlineStatus(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function ErrorOfflineView() {
  const homeHref = useRoleHomeRoute();
  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    () => navigator.onLine,
    () => true,
  );

  const handleRetry = () => {
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-between bg-white px-4 font-sans antialiased select-none">
      <div className="flex w-full max-w-md flex-1 items-center justify-center py-8">
        <StatusFeedbackView
          variant={isOnline ? "neutral" : "offline"}
          title={isOnline ? "Koneksi kembali tersedia" : "Koneksi terputus"}
          description={
            isOnline
              ? "Perangkat Anda sudah terhubung kembali ke jaringan. Muat ulang untuk melanjutkan sesi."
              : "Periksa koneksi Wi-Fi atau jaringan lokal outlet. Data lokal tetap tersimpan di perangkat."
          }
          className="w-full"
          actions={
            <>
              <Button onClick={handleRetry} className="gap-2">
                <RefreshCw className="size-4" />
                Muat Ulang
              </Button>
              <Button asChild variant="outline">
                <Link href={homeHref}>Kembali ke Beranda</Link>
              </Button>
            </>
          }
        />
      </div>

      <footer className="flex min-h-[59px] w-full items-center justify-center border-t border-zinc-100/80 px-6 py-5">
        <p className="text-center text-[12px] font-normal text-[#71717A]">
          JaMeja POS &amp; QR Table Ordering · Mode Offline-First
        </p>
      </footer>
    </div>
  );
}
