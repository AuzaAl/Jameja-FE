import { expect, type Page } from "@playwright/test";

export const E2E_API_URL = process.env.E2E_API_URL ?? "http://localhost:8000";

export async function loginWithEmail(
  page: Page,
  email: string,
  password = "password",
): Promise<void> {
  await page.goto("/auth/login");
  const identifier = page.locator("#login-identifier").locator("visible=true").first();
  await identifier.waitFor({ state: "visible" });
  await identifier.fill(email);
  await page.locator("#login-password").locator("visible=true").first().fill(password);
  await page.getByRole("button", { name: "Masuk POS" }).locator("visible=true").first().click();
  await expect(page).not.toHaveURL(/\/auth\/login/, { timeout: 15_000 });
}

export async function loginWithPin(page: Page, email: string, pin: string): Promise<void> {
  await page.goto("/auth/login");
  const pinTab = page
    .getByRole("button", { name: /PIN Cepat/i })
    .locator("visible=true")
    .first();
  if (await pinTab.isVisible()) {
    await pinTab.click();
  }
  const pinEmail = page.locator("#pin-login-email").locator("visible=true").first();
  await pinEmail.waitFor({ state: "visible" });
  await pinEmail.fill(email);

  for (const digit of pin) {
    await page
      .getByRole("button", { name: digit, exact: true })
      .locator("visible=true")
      .first()
      .click();
  }

  await page.getByRole("button", { name: "Masuk POS" }).locator("visible=true").first().click();
  await expect(page).not.toHaveURL(/\/auth\/login/, { timeout: 15_000 });
}

export async function logoutViaUi(page: Page): Promise<void> {
  await page.goto("/auth/logout");
  await expect(page).toHaveURL(/\/auth\/login/, { timeout: 15_000 });
}

export async function ensureShiftOpen(page: Page, openingCash?: string): Promise<void> {
  await page.goto("/auth/buka-shift");
  const continueBtn = page
    .getByRole("button", { name: "Lanjut ke Terminal POS" })
    .locator("visible=true")
    .first();
  const openShiftReadyBtn = page
    .locator('button:has-text("Buka Sesi Shift Kasir"):not([disabled])')
    .locator("visible=true")
    .first();

  await expect(continueBtn.or(openShiftReadyBtn)).toBeVisible({ timeout: 15_000 });

  if (await continueBtn.isVisible()) {
    await continueBtn.click();
  } else {
    if (openingCash) {
      await page.locator("#modalKas").locator("visible=true").first().fill(openingCash);
    }
    await openShiftReadyBtn.click();
  }

  await expect(page).toHaveURL(/\/pos/, { timeout: 15_000 });
}

export async function findAndSelectTable(page: Page, tableCode: string): Promise<void> {
  // Wait for floor table buttons ("IND-01 4" or "... 4 seats") to finish loading from /api/tables
  await expect(
    page.getByRole("button", { name: /\bseats\b|^(?:IND|OUT|VIP|T)-\d+/i }).first(),
  ).toBeVisible({
    timeout: 15_000,
  });

  const searchInput = page.getByLabel("Cari meja berdasarkan nomor atau area");
  await searchInput.fill(tableCode);

  const heading = page.getByRole("heading", { name: `Table ${tableCode}` });
  const suggestion = page.getByRole("button", {
    name: new RegExp(`^${tableCode}\\s*·`, "i"),
  });

  if (!(await heading.isVisible())) {
    await expect(suggestion.or(heading)).toBeVisible({ timeout: 10_000 });
    if (!(await heading.isVisible())) {
      await searchInput.press("Enter");
    }
  }

  await expect(heading).toBeVisible({ timeout: 10_000 });

  const clearBtn = page.getByRole("button", { name: "Hapus pencarian meja" });
  if (await clearBtn.isVisible()) {
    await clearBtn.click();
  }
}

export async function openTableSessionViaPos(
  page: Page,
  tableCode: string,
  goToOrder = false,
): Promise<void> {
  await findAndSelectTable(page, tableCode);

  const openModalBtn = page.getByRole("button", {
    name: new RegExp(`Buka Sesi Meja.*${tableCode}`, "i"),
  });
  await expect(openModalBtn).toBeVisible({ timeout: 10_000 });
  await openModalBtn.click();

  const submitLabel = goToOrder ? "Buka & Buat Order" : "Buka Meja Saja";
  await page.getByRole("button", { name: submitLabel }).click();
}

export async function browserApiRequest(
  page: Page,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  apiPath: string,
  body?: unknown,
): Promise<{ status: number; ok: boolean; json: Record<string, unknown> | null }> {
  return page.evaluate(
    async ({ baseUrl, reqMethod, reqPath, reqBody }) => {
      const xsrfMatch = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
      const xsrfToken = xsrfMatch ? decodeURIComponent(xsrfMatch[1]) : null;
      const bearerToken = window.sessionStorage.getItem("jameja_api_token");

      const headers: Record<string, string> = {
        Accept: "application/json",
        "X-Requested-With": "XMLHttpRequest",
      };
      if (xsrfToken) headers["X-XSRF-TOKEN"] = xsrfToken;
      if (bearerToken) headers.Authorization = `Bearer ${bearerToken}`;
      if (reqMethod !== "GET") {
        headers["Idempotency-Key"] = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      }
      if (reqBody !== undefined) headers["Content-Type"] = "application/json";

      const response = await fetch(`${baseUrl}/api${reqPath}`, {
        method: reqMethod,
        credentials: "include",
        headers,
        body: reqBody !== undefined ? JSON.stringify(reqBody) : undefined,
      });

      let parsed: Record<string, unknown> | null = null;
      try {
        parsed = (await response.json()) as Record<string, unknown>;
      } catch {
        parsed = null;
      }

      return { status: response.status, ok: response.ok, json: parsed };
    },
    {
      baseUrl: E2E_API_URL,
      reqMethod: method,
      reqPath: apiPath,
      reqBody: body,
    },
  );
}
