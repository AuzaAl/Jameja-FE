import fs from "node:fs";
import path from "node:path";
import { chromium, defineConfig, devices } from "@playwright/test";

function resolveChromiumExecutable(): string | undefined {
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) {
    return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }

  const defaultExec = chromium.executablePath();
  if (fs.existsSync(defaultExec)) {
    return undefined;
  }

  const cacheRoot = path.dirname(path.dirname(path.dirname(defaultExec)));
  if (!fs.existsSync(cacheRoot)) return undefined;

  const candidates = fs
    .readdirSync(cacheRoot)
    .filter((d) => /^chromium-\d+$/.test(d))
    .sort()
    .reverse();

  for (const dir of candidates) {
    const winChrome = path.join(cacheRoot, dir, "chrome-win64", "chrome.exe");
    if (fs.existsSync(winChrome)) return winChrome;
  }

  return undefined;
}

const chromiumExecutable = resolveChromiumExecutable();

/**
 * Playwright E2E config.
 * Run: pnpm test:e2e
 * Requires the dev server (started automatically below).
 */
export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    ...(chromiumExecutable ? { launchOptions: { executablePath: chromiumExecutable } } : {}),
  },
  projects: [
    {
      name: "staff-desktop",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: "**/06-customer-qr-flow.spec.ts",
    },
    {
      name: "customer-mobile",
      use: { ...devices["Pixel 7"] },
      testMatch: "**/06-customer-qr-flow.spec.ts",
    },
  ],
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
