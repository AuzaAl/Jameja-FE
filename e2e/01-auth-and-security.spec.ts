import { expect, test } from "@playwright/test";

import { loginWithEmail, loginWithPin, logoutViaUi } from "./helpers/auth";

test.describe("Auth, Onboarding & Security Invariants", () => {
  test("redirects first-time user to forced password update screen", async ({ page }) => {
    await loginWithEmail(page, "baru.pusat@jameja.test");
    await expect(page).toHaveURL(/\/auth\/ganti-password/);
    await logoutViaUi(page);
  });

  test("blocks unsafe ?next redirect and routes admin through outlet selection", async ({
    page,
  }) => {
    await page.goto("/auth/login?next=//evil.com");
    await page.locator("#login-identifier").fill("admin@jameja.test");
    await page.locator("#login-password").fill("password");
    await page.getByRole("button", { name: "Masuk POS" }).click();

    await expect(page).toHaveURL(/\/auth\/outlet/, { timeout: 15_000 });
    expect(page.url()).not.toContain("evil.com");

    await page.getByRole("button", { name: /JaMeja Demo Pusat/i }).click();
    await page.getByRole("button", { name: /Masuk ke Dashboard Admin|Lanjut/i }).click();

    await expect(page).toHaveURL(/\/admin/, { timeout: 15_000 });
    expect(page.url()).not.toContain("evil.com");

    await logoutViaUi(page);
  });

  test("clears client auth storage on shared terminal logout and blocks unauthenticated /pos", async ({
    page,
  }) => {
    await loginWithEmail(page, "kasir.pusat@jameja.test");
    await expect(page).toHaveURL(/\/(pos|auth\/buka-shift)/);

    await logoutViaUi(page);

    const storageState = await page.evaluate(() => ({
      sessionScope: window.localStorage.getItem("jameja_session_scope"),
      bearerToken: window.sessionStorage.getItem("jameja_api_token"),
    }));
    expect(storageState.sessionScope).toBeNull();
    expect(storageState.bearerToken).toBeNull();

    await page.goto("/pos");
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 15_000 });

    // Immediate email re-login without a manual browser refresh must succeed without CSRF 419
    await page.locator("#login-identifier").fill("kasir.pusat@jameja.test");
    await page.locator("#login-password").fill("password");
    await page.getByRole("button", { name: "Masuk POS" }).click();
    await expect(page).toHaveURL(/\/(pos|auth\/buka-shift)/, { timeout: 15_000 });
    await logoutViaUi(page);
  });

  test("supports quick numpad PIN login for outlet staff", async ({ page }) => {
    await loginWithPin(page, "kasir.pusat@jameja.test", "1234");
    await expect(page).toHaveURL(/\/(pos|auth\/buka-shift)/, { timeout: 15_000 });
    await logoutViaUi(page);
  });
});
