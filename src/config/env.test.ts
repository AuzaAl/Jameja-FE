import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Env validation tests.
 *
 * `NEXT_PUBLIC_*` values are inlined at build time, so a missing value must
 * fail loudly rather than produce a broken artifact that crashes later with a
 * cryptic error. These tests pin that contract.
 */

const VALID_ENV = {
  NEXT_PUBLIC_API_URL: "http://localhost:8000",
  NEXT_PUBLIC_API_PREFIX: "/api",
  NEXT_PUBLIC_SANCTUM_CSRF_PATH: "/sanctum/csrf-cookie",
  NEXT_PUBLIC_REVERB_APP_KEY: "test-key",
  NEXT_PUBLIC_REVERB_HOST: "localhost",
  NEXT_PUBLIC_REVERB_PORT: "8080",
  NEXT_PUBLIC_REVERB_SCHEME: "http",
  NEXT_PUBLIC_BROADCAST_AUTH_ENDPOINT: "/broadcasting/auth",
  NEXT_PUBLIC_APP_NAME: "JaMeja",
  NEXT_PUBLIC_APP_URL: "http://localhost:3000",
} as const;

/** Import env.ts fresh so module-level validation re-runs per test. */
async function loadEnvModule(overrides: Record<string, string | undefined> = {}) {
  vi.resetModules();
  for (const [key, value] of Object.entries({ ...VALID_ENV, ...overrides })) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
  return import("@/config/env");
}

const originalEnv = { ...process.env };

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  process.env = { ...originalEnv };
});

describe("env validation", () => {
  it("exposes a normalised API base URL with no double slash", async () => {
    const mod = await loadEnvModule();
    expect(mod.apiBaseUrl).toBe("http://localhost:8000/api");
    expect(mod.csrfCookieUrl).toBe("http://localhost:8000/sanctum/csrf-cookie");
    expect(mod.broadcastAuthUrl).toBe("http://localhost:8000/broadcasting/auth");
  });

  it("strips a trailing slash from the API origin", async () => {
    const mod = await loadEnvModule({ NEXT_PUBLIC_API_URL: "http://localhost:8000/" });
    expect(mod.apiBaseUrl).toBe("http://localhost:8000/api");
  });

  it("coerces the Reverb port to a number", async () => {
    const mod = await loadEnvModule({ NEXT_PUBLIC_REVERB_PORT: "8080" });
    expect(mod.env.NEXT_PUBLIC_REVERB_PORT).toBe(8080);
  });

  it("treats an empty Sentry DSN as disabled", async () => {
    const mod = await loadEnvModule({ NEXT_PUBLIC_SENTRY_DSN: "" });
    expect(mod.isSentryEnabled).toBe(false);
  });

  it("throws a readable error naming every missing variable", async () => {
    await expect(
      loadEnvModule({
        NEXT_PUBLIC_API_URL: undefined,
        NEXT_PUBLIC_APP_NAME: undefined,
      }),
    ).rejects.toThrow(/NEXT_PUBLIC_API_URL/);
  });

  it("rejects a malformed API URL", async () => {
    await expect(loadEnvModule({ NEXT_PUBLIC_API_URL: "not-a-url" })).rejects.toThrow(
      /NEXT_PUBLIC_API_URL/,
    );
  });

  it("rejects an invalid Reverb scheme", async () => {
    await expect(loadEnvModule({ NEXT_PUBLIC_REVERB_SCHEME: "ftp" })).rejects.toThrow(
      /NEXT_PUBLIC_REVERB_SCHEME/,
    );
  });

  it("rejects an API prefix that is not rooted", async () => {
    await expect(loadEnvModule({ NEXT_PUBLIC_API_PREFIX: "api" })).rejects.toThrow(
      /NEXT_PUBLIC_API_PREFIX/,
    );
  });
});
