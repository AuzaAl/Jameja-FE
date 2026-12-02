import { expect, test } from "@playwright/test";

import {
  browserApiRequest,
  ensureShiftOpen,
  findAndSelectTable,
  loginWithEmail,
  logoutViaUi,
} from "./helpers/auth";

test.describe("Split Bill, Mixed Payments, Thermal Receipt & Table Close", () => {
  test("splits bill, blocks post-split item additions (409), settles Cash+Card, prints receipt, and closes IND-01", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await loginWithEmail(page, "kasir.pusat@jameja.test");
    await ensureShiftOpen(page, "500000");

    await findAndSelectTable(page, "IND-01");
    await page.getByRole("button", { name: "Split" }).click();

    const splitHeading = page.getByRole("heading", { name: /Pecah Tagihan/i });
    await expect(splitHeading).toBeVisible({ timeout: 10_000 });

    const splitModal = splitHeading.locator("xpath=ancestor::div[contains(@class,'fixed')]");
    await splitModal.getByRole("button", { name: /Bagi Rata/i }).click();
    await splitModal.getByRole("button", { name: /^Bayar /i }).click();

    await expect(page).toHaveURL(/\/pos\/bayar\?orderId=\d+&billSplitId=\d+/, { timeout: 15_000 });
    const orderId = new URL(page.url()).searchParams.get("orderId");
    expect(orderId).toBeTruthy();

    // Verify Track 2 invariant: adding items after bill split is rejected with 409 Conflict
    const menusRes = await browserApiRequest(page, "GET", "/menus");
    const firstMenuId = ((menusRes.json?.data as Array<{ id: number }> | undefined) ?? [])[0]?.id;
    expect(firstMenuId).toBeTruthy();

    const lockRes = await browserApiRequest(page, "POST", `/orders/${orderId}/items`, {
      items: [{ menu_id: firstMenuId, quantity: 1 }],
    });
    expect(lockRes.status).toBe(409);

    // Pay split 1 via Cash and wait until split 1 updates to Lunas & partial payment settles
    await page.getByRole("button", { name: /^Konfirmasi Bayar /i }).click();
    await expect(page.getByText(/Sudah Dibayar/i)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("button", { name: /Orang 1/i })).toContainText("Lunas", {
      timeout: 10_000,
    });

    // Reload checkout without billSplitId param: auto-selects remaining unpaid split cleanly
    await page.goto(`/pos/bayar?orderId=${orderId}`);
    await expect(page.getByText("Pilih Split Tagihan")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/Sudah Dibayar/i)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("button", { name: /Orang 1/i })).toContainText("Lunas", {
      timeout: 15_000,
    });
    await expect(page.getByRole("button", { name: /Orang 2/i })).toBeEnabled({ timeout: 10_000 });
    await page.getByRole("radio", { name: /Kartu Debit \/ Kredit/i }).click();
    await page.getByPlaceholder("Contoh: APPR-88412").fill("APPR-E2E-001");
    await page.getByRole("button", { name: /^Konfirmasi Bayar /i }).click();

    const closeTableBtn = page.getByRole("button", { name: /Tutup Meja IND-01 \(Selesai\)/i });
    await expect(closeTableBtn).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Lunas", { exact: true })).toBeVisible({ timeout: 10_000 });

    // Thermal print preview (no Print Agent required -> renders escaped iframe cleanly)
    await page.getByRole("button", { name: "Cetak Struk" }).click();
    await expect(page.getByText(/Preview cetak struk dibuka|Print Agent/i).first()).toBeVisible({
      timeout: 10_000,
    });

    // Close table IND-01 -> redirects to /pos floor
    await closeTableBtn.click();
    await expect(page).toHaveURL(/\/pos$/, { timeout: 15_000 });
    expect(pageErrors).toEqual([]);

    await logoutViaUi(page);
  });
});
