import { expect, test } from "@playwright/test";

import { ensureShiftOpen, loginWithEmail, openTableSessionViaPos } from "./helpers/auth";

test.describe("Customer Mobile QR Ordering, Waiter Call & Session Expiry", () => {
  test("completes QR menu -> cart -> status -> panggil -> bill -> kasir checkout -> expired screen", async ({
    browser,
    page,
  }) => {
    const staffContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const staffPage = await staffContext.newPage();

    try {
      // 1. Staff opens OUT-01 before guest scans QR (auto_open_session_on_qr = false)
      await loginWithEmail(staffPage, "kasir.pusat@jameja.test");
      await ensureShiftOpen(staffPage, "500000");
      await openTableSessionViaPos(staffPage, "OUT-01", false);
      await expect(staffPage.getByText(/Unpaid|In use|Belum ada item/i).first()).toBeVisible({
        timeout: 10_000,
      });

      // 2. Customer opens QR menu on Pixel 7 viewport and captures session token
      const sessionResponsePromise = page.waitForResponse(
        (res) => res.url().includes("/api/qr/jameja-pusat-out-01/session") && res.status() === 200,
      );
      await page.goto("/qr/jameja-pusat-out-01/menu");
      const sessionRes = await sessionResponsePromise;
      const sessionBody = (await sessionRes.json()) as {
        data?: { session?: { session_token?: string | null } | null };
      };
      const qrSessionToken = sessionBody.data?.session?.session_token;
      expect(qrSessionToken).toBeTruthy();

      await expect(page.getByText("Nasi Goreng Spesial")).toBeVisible({ timeout: 15_000 });

      // 3. Add item -> cart -> checkout -> kitchen status
      await page.getByRole("button", { name: "Tambah Nasi Goreng Spesial" }).click();
      await page.getByRole("link", { name: "Lihat Cart" }).click();
      await expect(page).toHaveURL(/\/qr\/jameja-pusat-out-01\/cart/);

      await page.getByRole("button", { name: "Lanjut Pembayaran" }).click();
      await expect(page).toHaveURL(/\/qr\/jameja-pusat-out-01\/status/, { timeout: 15_000 });
      await expect(page.getByText("Nasi Goreng Spesial")).toBeVisible({ timeout: 10_000 });

      // 4. Call waiter from mobile QR
      await page.goto("/qr/jameja-pusat-out-01/panggil");
      await page.getByRole("button", { name: "Panggil Pelayan Sekarang" }).click();
      await expect(page).toHaveURL(/\/qr\/jameja-pusat-out-01\/panggil\/feedback/, {
        timeout: 15_000,
      });

      // 5. Inspect live QR bill
      await page.goto("/qr/jameja-pusat-out-01/bill");
      await expect(page.getByRole("heading", { name: "Tagihan Meja OUT-01" })).toBeVisible({
        timeout: 10_000,
      });

      // 6. Staff settles QR order and closes OUT-01
      await staffPage.goto("/pos/bayar?meja=OUT-01");
      await expect(staffPage.getByRole("button", { name: /^Konfirmasi Bayar /i })).toBeVisible({
        timeout: 15_000,
      });
      await staffPage.getByRole("button", { name: /^Konfirmasi Bayar /i }).click();
      await expect(staffPage.getByText("Lunas", { exact: true })).toBeVisible({ timeout: 15_000 });

      await staffPage.getByRole("button", { name: /Tutup Meja OUT-01 \(Selesai\)/i }).click();
      await expect(staffPage).toHaveURL(/\/pos$/, { timeout: 15_000 });

      // 7. Old guest QR session token & post-close QR ordering must be rejected cleanly
      const staleCheck = await page.request.post(
        `${process.env.E2E_API_URL ?? "http://localhost:8000"}/api/qr/jameja-pusat-out-01/orders/items`,
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-Qr-Session": qrSessionToken!,
            "Idempotency-Key": `e2e-stale-${Date.now()}`,
          },
          data: { items: [{ menu_id: 1, quantity: 1 }] },
        },
      );
      expect([404, 409]).toContain(staleCheck.status());

      const newOrderAfterClose = await page.request.post(
        `${process.env.E2E_API_URL ?? "http://localhost:8000"}/api/qr/jameja-pusat-out-01/orders`,
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "Idempotency-Key": `e2e-closed-${Date.now()}`,
          },
          data: { items: [{ menu_id: 1, quantity: 1 }] },
        },
      );
      expect(newOrderAfterClose.status()).toBe(409);

      await page.goto("/qr/jameja-pusat-out-01/expired");
      await expect(page.getByText(/Terima Kasih Sudah Bersantap/i)).toBeVisible({
        timeout: 10_000,
      });
    } finally {
      await staffContext.close();
    }
  });
});
