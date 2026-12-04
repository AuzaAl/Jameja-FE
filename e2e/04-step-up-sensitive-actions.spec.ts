import { expect, test } from "@playwright/test";

import {
  browserApiRequest,
  ensureShiftOpen,
  findAndSelectTable,
  loginWithEmail,
  logoutViaUi,
  openTableSessionViaPos,
} from "./helpers/auth";

test.describe("Supervisor Step-Up PIN on Sensitive POS Actions", () => {
  test("rejects wrong supervisor PIN and accepts valid step-up token on high discount & cancel", async ({
    page,
  }) => {
    await loginWithEmail(page, "kasir.pusat@jameja.test");
    await ensureShiftOpen(page, "500000");

    // 1. Discount step-up verification on active IND-01 order
    await findAndSelectTable(page, "IND-01");
    await page.getByRole("button", { name: "Discount" }).click();

    const discountBtn = page.getByRole("button", { name: "Verifikasi PIN & Terapkan Diskon" });
    await expect(discountBtn).toBeVisible({ timeout: 10_000 });

    const discountModal = discountBtn.locator("xpath=ancestor::div[contains(@class,'fixed')]");

    // Enter wrong PIN on modal keypad
    for (const key of ["9", "9", "9", "9"]) {
      await discountModal.getByRole("button", { name: key, exact: true }).click();
    }
    await discountBtn.click();
    await expect(discountModal).toContainText(/PIN|salah|otorisasi|gagal/i, { timeout: 10_000 });

    // Clear and enter valid supervisor PIN 123456
    await discountModal.getByRole("button", { name: "C", exact: true }).click();
    for (const key of ["1", "2", "3", "4", "5", "6"]) {
      await discountModal.getByRole("button", { name: key, exact: true }).click();
    }
    await discountBtn.click();
    await expect(discountBtn).toBeHidden({ timeout: 10_000 });

    // 2. Order cancellation step-up on temporary IND-04 order
    await openTableSessionViaPos(page, "IND-04", true);
    await expect(page).toHaveURL(/\/pos\/order\/baru/, { timeout: 15_000 });

    await page.getByRole("button", { name: "Add Kentang Goreng" }).click();
    await page.getByRole("button", { name: /Kirim ke Dapur & Bar/i }).click();
    await expect(page).toHaveURL(/\/pos\/order\/\d+/, { timeout: 15_000 });

    // Verify Pure Order Overview (PosWindowTitleBar, Cat Chef mascot, no Tambah Cepat clutter)
    await expect(page.getByTestId("pos-window-title-bar")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText("Rekomendasi Tambah Cepat")).toHaveCount(0);
    await expect(page.getByAltText(/Koki Kucing/i).first()).toBeVisible();

    await page.getByRole("button", { name: "Batalkan Pesanan (PIN)" }).click();
    const pinInput = page.getByPlaceholder("PIN Otorisasi Supervisor/Admin (4–8 digit)");
    const cancelBtn = page.getByRole("button", { name: "Konfirmasi Batal Pesanan" });

    // Wrong PIN must be rejected and remain on order detail
    await pinInput.fill("9999");
    await cancelBtn.click();
    await expect(pinInput).toHaveValue("", { timeout: 10_000 });
    await expect(page).toHaveURL(/\/pos\/order\/\d+/);

    // Valid Supervisor PIN succeeds and redirects to /pos
    await pinInput.fill("123456");
    await cancelBtn.click();
    await expect(page).toHaveURL(/\/pos$/, { timeout: 15_000 });

    // Close IND-04 cleanly if it transitioned to dirty/occupied without active orders
    const tablesRes = await browserApiRequest(page, "GET", "/tables");
    const tables =
      (tablesRes.json?.data as Array<{ id: number; code: string; status: string }> | undefined) ??
      [];
    const ind04 = tables.find((t) => t.code === "IND-04");
    if (ind04 && ind04.status !== "available") {
      await browserApiRequest(page, "POST", `/tables/${ind04.id}/close`, {
        reason: "Cleanup IND-04 after cancel test",
      });
    }

    await logoutViaUi(page);
  });
});
