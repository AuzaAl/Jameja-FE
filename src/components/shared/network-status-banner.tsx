"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Route } from "next";
import { onlineManager, useQueryClient } from "@tanstack/react-query";
import { RefreshCw, WifiOff } from "lucide-react";
import { toast } from "sonner";

function subscribeOnlineStatus(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function NetworkStatusBanner() {
  const queryClient = useQueryClient();
  const wasOfflineRef = useRef(false);

  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    () => navigator.onLine,
    () => true,
  );

  useEffect(() => {
    onlineManager.setOnline(isOnline);

    if (!isOnline) {
      wasOfflineRef.current = true;
      return;
    }

    if (wasOfflineRef.current) {
      wasOfflineRef.current = false;
      void queryClient.invalidateQueries();
      toast.success("Koneksi Wi-Fi pulih — menyinkronkan snapshot terbaru.");
    }
  }, [isOnline, queryClient]);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 bottom-3 z-50 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-amber-950 shadow-lg"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <WifiOff className="size-4 shrink-0 text-amber-700" />
        <p className="truncate text-xs font-medium">
          Koneksi terputus — data cache lokal aktif hingga Wi-Fi pulih.
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => void queryClient.invalidateQueries()}
          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
        >
          <RefreshCw className="size-3" />
          Sync
        </button>
        <Link
          href={"/error/offline" as Route}
          className="text-[11px] font-semibold text-amber-900 underline-offset-2 hover:underline"
        >
          Detail
        </Link>
      </div>
    </div>
  );
}
