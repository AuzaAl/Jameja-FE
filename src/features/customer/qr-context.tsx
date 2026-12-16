"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { resolveQrTableByPath, type QrOutletDto, type QrSettingsDto } from "./api";
import { channels, events, getEcho } from "@/lib/echo";
import { queryKeys } from "@/lib/query-keys";

export interface QrRouteContextValue {
  token: string;
  outletSlug: string | null;
  tableCode: string;
  outlet: QrOutletDto | null;
  settings: QrSettingsDto | null;
  basePath: string;
  isResolving: boolean;
  errorMessage: string | null;
  buildPath: (subpath: string) => string;
}

const QrRouteContext = createContext<QrRouteContextValue | null>(null);

function tokenStorageKey(outletSlug: string, tableCode: string): string {
  return `jameja_qr_token:${outletSlug.toLowerCase()}:${tableCode.toUpperCase()}`;
}

export function getStoredTableQrToken(outletSlug: string, tableCode: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(tokenStorageKey(outletSlug, tableCode));
  } catch {
    return null;
  }
}

export function setStoredTableQrToken(outletSlug: string, tableCode: string, token: string): void {
  if (typeof window === "undefined" || !token) return;
  try {
    window.sessionStorage.setItem(tokenStorageKey(outletSlug, tableCode), token);
  } catch {
    // Ignore storage quota / privacy mode errors.
  }
}

export interface QrRouteProviderProps {
  outletSlug: string;
  tableCode: string;
  children: ReactNode;
}

const emptySubscribe = () => () => {};

export function QrRouteProvider({ outletSlug, tableCode, children }: QrRouteProviderProps) {
  const searchParams = useSearchParams();
  const queryToken = searchParams.get("token") ?? searchParams.get("t");
  const storedToken = useSyncExternalStore(
    emptySubscribe,
    () => getStoredTableQrToken(outletSlug, tableCode),
    () => null,
  );

  const effectiveCandidateToken = queryToken || storedToken;

  const resolveQuery = useQuery({
    queryKey: ["qr-resolve", outletSlug, tableCode, effectiveCandidateToken ?? "none"],
    queryFn: () =>
      resolveQrTableByPath(outletSlug, tableCode, effectiveCandidateToken, Boolean(queryToken)),
    retry: false,
    staleTime: 60_000,
  });

  useEffect(() => {
    const resolvedToken = resolveQuery.data?.token;
    if (!resolvedToken) return;
    setStoredTableQrToken(outletSlug, tableCode, resolvedToken);

    // Bersihkan query ?token= / ?t= dari address bar agar URL tetap standar /m/{outlet}/{table}/...
    if (queryToken && typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("token");
      url.searchParams.delete("t");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    }
  }, [outletSlug, queryToken, resolveQuery.data?.token, tableCode]);

  const basePath = `/m/${encodeURIComponent(outletSlug)}/${encodeURIComponent(tableCode)}`;
  const resolvedToken = resolveQuery.data?.token ?? effectiveCandidateToken ?? "";

  const value = useMemo<QrRouteContextValue>(
    () => ({
      token: resolvedToken,
      outletSlug,
      tableCode: resolveQuery.data?.table.code ?? tableCode,
      outlet: resolveQuery.data?.outlet ?? null,
      settings: resolveQuery.data?.settings ?? null,
      basePath,
      isResolving: resolveQuery.isPending && !resolvedToken,
      errorMessage: resolveQuery.isError
        ? resolveQuery.error instanceof Error
          ? resolveQuery.error.message
          : "Meja tidak ditemukan atau QR sudah tidak berlaku."
        : null,
      buildPath: (subpath: string) => {
        const clean = subpath.replace(/^\/+/, "");
        return clean ? `${basePath}/${clean}` : basePath;
      },
    }),
    [
      basePath,
      outletSlug,
      resolveQuery.data?.outlet,
      resolveQuery.data?.settings,
      resolveQuery.data?.table.code,
      resolveQuery.error,
      resolveQuery.isError,
      resolveQuery.isPending,
      resolvedToken,
      tableCode,
    ],
  );

  if (value.isResolving) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
        Memuat meja {tableCode}...
      </div>
    );
  }

  if (value.errorMessage && !value.token) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#FAFAFA] px-6 text-center">
        <h1 className="text-[18px] font-semibold text-[#09090B]">QR Meja Tidak Valid</h1>
        <p className="mt-2 max-w-[300px] text-[13px] text-[#71717A]">{value.errorMessage}</p>
      </div>
    );
  }

  return <QrRouteContext.Provider value={value}>{children}</QrRouteContext.Provider>;
}

/**
 * Resolves the active QR route context. Works seamlessly inside `/m/[outlet]/[table]/**`
 * and gracefully falls back for legacy `/qr/[meja]/**` paths.
 */
export function useQrRoute(fallbackToken?: string): QrRouteContextValue {
  const ctx = useContext(QrRouteContext);
  return useMemo(() => {
    if (ctx) return ctx;
    const token = fallbackToken ?? "";
    const basePath = `/qr/${encodeURIComponent(token)}`;
    return {
      token,
      outletSlug: null,
      tableCode: token,
      outlet: null,
      settings: null,
      basePath,
      isResolving: false,
      errorMessage: null,
      buildPath: (subpath: string) => {
        const clean = subpath.replace(/^\/+/, "");
        return clean ? `${basePath}/${clean}` : basePath;
      },
    };
  }, [ctx, fallbackToken]);
}

/**
 * Subscribe Customer QR views to Reverb WebSocket channels:
 * - `qr.session.{qrSessionToken}` for instant order status, waiter response, & QRIS settlement updates
 * - `catalog.menu` for instant menu sold-out / restock updates
 */
export function useQrRealtime(tableToken: string, qrSessionToken?: string | null) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!tableToken) return;
    const echo = getEcho();
    if (!echo) return;

    const menuChannelName = channels.catalogMenu();
    const menuChannel = echo.channel(menuChannelName);
    menuChannel.listen(events.menuAvailabilityChanged, () => {
      void queryClient.invalidateQueries({ queryKey: ["qr-menu", tableToken] });
    });

    let sessionChannelName: string | null = null;
    if (qrSessionToken) {
      sessionChannelName = channels.qrSession(qrSessionToken);
      const sessionChannel = echo.channel(sessionChannelName);
      const refreshSession = () => {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.tableSession.byQrToken(tableToken),
        });
        void queryClient.invalidateQueries({ queryKey: ["qr-notifications", tableToken] });
      };

      sessionChannel.listen(events.orderStatusChanged, refreshSession);
      sessionChannel.listen(events.paymentStatusChanged, refreshSession);
      sessionChannel.listen(events.serviceRequestUpdated, refreshSession);
    }

    return () => {
      echo.leaveChannel(menuChannelName);
      if (sessionChannelName) {
        echo.leaveChannel(sessionChannelName);
      }
    };
  }, [qrSessionToken, queryClient, tableToken]);
}
