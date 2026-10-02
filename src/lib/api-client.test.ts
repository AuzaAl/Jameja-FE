import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";

import { toApiError } from "@/lib/api-client";

function makeAxiosError(status: number | undefined, data?: unknown): AxiosError {
  const config = { url: "/orders", headers: new AxiosHeaders() };
  if (status === undefined) {
    return new AxiosError("Network Error", "ERR_NETWORK", config);
  }
  return new AxiosError("Request failed", "ERR_BAD_REQUEST", config, null, {
    status,
    statusText: "Error",
    data,
    headers: new AxiosHeaders(),
    config,
  });
}

describe("toApiError", () => {
  it("maps a network failure (no response) to a friendly connectivity message", () => {
    const result = toApiError(makeAxiosError(undefined));
    expect(result.status).toBe(0);
    expect(result.message).toContain("Tidak dapat terhubung");
  });

  it("prefers the Laravel envelope message and keeps field errors", () => {
    const result = toApiError(
      makeAxiosError(422, {
        message: "Data tidak valid.",
        errors: { email: ["Email sudah dipakai."] },
      }),
    );
    expect(result.status).toBe(422);
    expect(result.message).toBe("Data tidak valid.");
    expect(result.errors?.email).toEqual(["Email sudah dipakai."]);
  });

  it("surfaces 401 so the app can redirect to login", () => {
    const result = toApiError(makeAxiosError(401, { message: "Unauthenticated." }));
    expect(result.status).toBe(401);
    expect(result.message).toBe("Unauthenticated.");
  });

  it("falls back for non-axios throwables", () => {
    const result = toApiError(new Error("boom"));
    expect(result.status).toBe(0);
    expect(result.message).toBe("Terjadi kesalahan yang tidak terduga.");
  });
});
