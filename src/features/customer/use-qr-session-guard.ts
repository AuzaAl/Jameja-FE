"use client";

import { useEffect } from "react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { clearStoredQrSessionToken, fetchQrSession } from "@/features/customer/api";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";

/**
 * Fetches the live QR table session and redirects to `/qr/[meja]/expired`
 * whenever the table session has ended or is invalid (404 / 409).
 */
export function useQrSessionGuard(tableId: string, options?: { refetchInterval?: number }) {
  const router = useRouter();
  const resetSession = useCustomerStore((s) => s.resetSession);

  const sessionQuery = useQuery({
    queryKey: queryKeys.tableSession.byQrToken(tableId),
    queryFn: () => fetchQrSession(tableId),
    refetchInterval: options?.refetchInterval,
    retry: false,
  });

  const apiError = sessionQuery.isError ? toApiError(sessionQuery.error) : null;
  const isExpiredOrInvalid =
    apiError !== null && (apiError.status === 404 || apiError.status === 409);

  useEffect(() => {
    if (!isExpiredOrInvalid) return;
    clearStoredQrSessionToken(tableId);
    resetSession();
    router.replace(`/qr/${encodeURIComponent(tableId)}/expired` as Route);
  }, [isExpiredOrInvalid, resetSession, router, tableId]);

  return {
    sessionQuery,
    isExpiredOrInvalid,
  };
}
