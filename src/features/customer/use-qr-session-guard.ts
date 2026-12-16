"use client";

import { useEffect } from "react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { clearStoredQrSessionToken, fetchQrSession } from "@/features/customer/api";
import { useQrRealtime, useQrRoute } from "@/features/customer/qr-context";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";

/**
 * Fetches the live QR table session, connects Reverb realtime updates,
 * and redirects to the canonical expired page whenever the session ends or is invalid.
 */
export function useQrSessionGuard(tableId: string, options?: { refetchInterval?: number }) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableId);
  const resetSession = useCustomerStore((s) => s.resetSession);
  const setTableId = useCustomerStore((s) => s.setTableId);
  const effectiveToken = qrRoute.token || tableId;

  useEffect(() => {
    if (effectiveToken) {
      setTableId(effectiveToken);
    }
  }, [effectiveToken, setTableId]);

  const sessionQuery = useQuery({
    queryKey: queryKeys.tableSession.byQrToken(effectiveToken),
    queryFn: () => fetchQrSession(effectiveToken),
    enabled: Boolean(effectiveToken),
    refetchInterval: options?.refetchInterval,
    retry: false,
  });

  useQrRealtime(effectiveToken, sessionQuery.data?.session?.session_token ?? null);

  const apiError = sessionQuery.isError ? toApiError(sessionQuery.error) : null;
  const isExpiredOrInvalid =
    apiError !== null && (apiError.status === 404 || apiError.status === 409);

  useEffect(() => {
    if (!isExpiredOrInvalid || !effectiveToken) return;
    clearStoredQrSessionToken(effectiveToken);
    resetSession();
    router.replace(qrRoute.buildPath("expired") as Route);
  }, [effectiveToken, isExpiredOrInvalid, qrRoute, resetSession, router]);

  return {
    sessionQuery,
    isExpiredOrInvalid,
    effectiveToken,
  };
}
