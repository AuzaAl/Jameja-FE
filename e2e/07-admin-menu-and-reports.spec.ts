import fs from "node:fs";
import { expect, test } from "@playwright/test";

import { browserApiRequest, loginWithEmail, logoutViaUi } from "./helpers/auth";

test.describe("Admin Menu Catalog, Reports Export & Role Boundary", () => {
  test("admin CRUDs menu item and exports CSV/PDF reports; supervisor toggles stock but cannot write catalog", async ({
    page,
  }) => {
    const unexpectedDialogs: string[] = [];
    page.on("dialog", (dialog) => {
      unexpectedDialogs.push(dialog.message());
      void dialog.dismiss();
    });

    // 1. Admin login + outlet selection
    await loginWithEmail(page, "admin@jameja.test");
    await expect(page).toHaveURL(/\/auth\/outlet/, { timeout: 15_000 });
    await page.getByRole("button", { name: /JaMeja Demo Pusat/i }).click();
    await page.getByRole("button", { name: /Masuk ke Dashboard Admin|Lanjut/i }).click();
    await expect(page).toHaveURL(/\/admin/, { timeout: 15_000 });

    // 2. Menu CRUD: Create -> Edit -> Delete
    await page.goto("/admin/menu");
    await expect(page.getByText("Ayam Bakar Madu")).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: "Tambah Menu" }).click();

    await page.getByPlaceholder("Contoh: Chicken Biryani Special").fill("Ayam Panggang E2E");
    await page.getByPlaceholder("SKU-CUR-01").fill("E2E-001");
    await page.locator('form input[type="number"]').nth(1).fill("55000");
    await page.getByRole("button", { name: "Simpan Menu" }).click();

    const searchBox = page.getByPlaceholder("Cari menu, SKU, atau kategori...");
    await searchBox.fill("Ayam Panggang E2E");
    await expect(page.getByText("Ayam Panggang E2E", { exact: true })).toBeVisible({
      timeout: 15_000,
    });

    await page.getByRole("button", { name: "Opsi untuk Ayam Panggang E2E" }).click();
    await page.getByRole("menuitem", { name: "Edit Detail / Harga" }).click();
    await page.getByPlaceholder("Contoh: Chicken Biryani Special").fill("Ayam Panggang E2E Edited");
    await page.getByRole("button", { name: "Simpan Perubahan" }).click();

    await searchBox.fill("Ayam Panggang E2E Edited");
    await expect(page.getByText("Ayam Panggang E2E Edited", { exact: true })).toBeVisible({
      timeout: 15_000,
    });

    await page.getByRole("button", { name: "Opsi untuk Ayam Panggang E2E Edited" }).click();
    await page.getByRole("menuitem", { name: "Hapus Menu" }).click();
    await expect(page.getByText("Ayam Panggang E2E Edited", { exact: true })).toHaveCount(0, {
      timeout: 10_000,
    });

    // 3. Reports export (CSV + PDF)
    await page.goto("/admin/laporan");
    await page.getByRole("button", { name: "Export Laporan" }).click();
    await expect(page.getByRole("heading", { name: "Export Laporan Keuangan" })).toBeVisible({
      timeout: 10_000,
    });

    await page.getByRole("button", { name: /Tabel mentah/i }).click();
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export CSV" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.csv$/i);
    const downloadedPath = await download.path();
    expect(downloadedPath).toBeTruthy();
    expect(fs.readFileSync(downloadedPath!, "utf8").length).toBeGreaterThan(20);

    await page.getByRole("button", { name: "Export Laporan" }).click();
    await page.getByRole("button", { name: /Cetak & arsip/i }).click();
    await page.getByRole("button", { name: "Export PDF" }).click();
    await expect(page.getByText(/Menyiapkan dokumen PDF/i)).toBeVisible({ timeout: 10_000 });
    expect(unexpectedDialogs).toEqual([]);

    await logoutViaUi(page);

    // 4. Track 3 RBAC boundary check for Supervisor: availability toggle allowed, catalog CRUD blocked
    await loginWithEmail(page, "supervisor.pusat@jameja.test");
    const menusRes = await browserApiRequest(page, "GET", "/menus");
    const firstMenu = ((menusRes.json?.data as
      Array<{ id: number; is_available: boolean }> | undefined) ?? [])[0];
    expect(firstMenu).toBeTruthy();

    const toggleOff = await browserApiRequest(
      page,
      "PATCH",
      `/menus/${firstMenu.id}/availability`,
      { is_available: false },
    );
    expect(toggleOff.status).toBe(200);

    const restoreOn = await browserApiRequest(
      page,
      "PATCH",
      `/menus/${firstMenu.id}/availability`,
      { is_available: firstMenu.is_available },
    );
    expect(restoreOn.status).toBe(200);

    const catalogCreateDenied = await browserApiRequest(page, "POST", "/menus", {
      name: "Unauthorized Supervisor Menu",
      price: 25000,
    });
    expect(catalogCreateDenied.status).toBe(403);

    await logoutViaUi(page);
  });
});
