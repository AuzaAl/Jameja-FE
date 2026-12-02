import { QueryClient } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { resolveSafeNextRoute } from "@/features/auth/routing";
import { PosDiscountPinModal } from "@/features/pos/components/modals/pos-discount-pin-modal";
import { getAuthToken, setAuthToken } from "@/lib/api-client";
import { getSessionRole, setSessionMarker } from "@/lib/auth-cookie";
import {
  clearClientAuthStorage,
  QUERY_CACHE_STORAGE_KEY,
  SESSION_SCOPE_STORAGE_KEY,
  syncSessionScope,
} from "@/lib/auth-session";

describe("resolveSafeNextRoute", () => {
  it("accepts internal same-origin paths with query and hash", () => {
    expect(resolveSafeNextRoute("/pos")).toBe("/pos");
    expect(resolveSafeNextRoute("/pos/order/12?tab=bill#pay")).toBe("/pos/order/12?tab=bill#pay");
  });

  it("rejects protocol-relative, backslash, external-scheme, and control-char URLs", () => {
    expect(resolveSafeNextRoute("//evil.example")).toBeNull();
    expect(resolveSafeNextRoute("/\\evil.example")).toBeNull();
    expect(resolveSafeNextRoute("https://evil.example/pos")).toBeNull();
    expect(resolveSafeNextRoute("javascript:alert(1)")).toBeNull();
    expect(resolveSafeNextRoute("/pos\n//evil.example")).toBeNull();
    expect(resolveSafeNextRoute("")).toBeNull();
    expect(resolveSafeNextRoute(null)).toBeNull();
  });
});

describe("shared terminal auth storage isolation", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    setAuthToken(null);
  });

  it("clears bearer token, marker cookies, query cache, and session scope on logout cleanup", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(["orders", "list"], [{ id: 1 }]);

    setAuthToken("secret-pat");
    setSessionMarker("admin");
    window.localStorage.setItem(QUERY_CACHE_STORAGE_KEY, '{"queries":[]}');
    window.localStorage.setItem(SESSION_SCOPE_STORAGE_KEY, "1:10");

    clearClientAuthStorage(queryClient);

    expect(getAuthToken()).toBeNull();
    expect(window.sessionStorage.getItem("jameja_api_token")).toBeNull();
    expect(getSessionRole()).toBeNull();
    expect(window.localStorage.getItem(QUERY_CACHE_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(SESSION_SCOPE_STORAGE_KEY)).toBeNull();
    expect(queryClient.getQueryData(["orders", "list"])).toBeUndefined();
  });

  it("purges persisted query cache when switching user or outlet", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(["tables", "list"], [{ id: 5 }]);
    window.localStorage.setItem(QUERY_CACHE_STORAGE_KEY, '{"queries":[1]}');

    syncSessionScope(1, 10, queryClient);
    expect(window.localStorage.getItem(QUERY_CACHE_STORAGE_KEY)).toBe('{"queries":[1]}');

    syncSessionScope(2, 10, queryClient);
    expect(window.localStorage.getItem(QUERY_CACHE_STORAGE_KEY)).toBeNull();
    expect(queryClient.getQueryData(["tables", "list"])).toBeUndefined();
  });
});

describe("PosDiscountPinModal", () => {
  it("does not prefill a default PIN and submits entered 4-digit PIN without skipping", async () => {
    const onApplyDiscount = vi.fn().mockRejectedValueOnce(new Error("PIN salah"));
    const onClose = vi.fn();

    render(
      <PosDiscountPinModal
        isOpen
        onClose={onClose}
        subtotalRp={100000}
        onApplyDiscount={onApplyDiscount}
      />,
    );

    const submitBtn = screen.getByRole("button", { name: /Verifikasi PIN & Terapkan Diskon/i });
    fireEvent.click(submitBtn);

    expect(onApplyDiscount).not.toHaveBeenCalled();
    expect(screen.getByText(/Masukkan 4–8 digit PIN Supervisor\/Admin/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "1" }));
    fireEvent.click(screen.getByRole("button", { name: "2" }));
    fireEvent.click(screen.getByRole("button", { name: "3" }));
    fireEvent.click(screen.getByRole("button", { name: "4" }));
    fireEvent.click(submitBtn);

    await waitFor(() => expect(onApplyDiscount).toHaveBeenCalledTimes(1));
    expect(onApplyDiscount.mock.calls[0]?.[0]?.pin).toBe("1234");
    expect(onClose).not.toHaveBeenCalled();
  });
});
