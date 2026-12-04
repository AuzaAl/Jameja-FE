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

    // 1. Admin login + outlet selection (must render without hydration/runtime errors)
    const outletPageErrors: string[] = [];
    page.on("pageerror", (err) => outletPageErrors.push(err.message));
    await loginWithEmail(page, "admin@jameja.test");
    await expect(page).toHaveURL(/\/auth\/outlet/, { timeout: 15_000 });
    await page.getByRole("button", { name: /JaMeja Demo Pusat/i }).click();
    await page.getByRole("button", { name: /Masuk ke Dashboard Admin|Lanjut/i }).click();
    await expect(page).toHaveURL(/\/admin/, { timeout: 15_000 });
    expect(outletPageErrors).toEqual([]);

    // 1b. Admin Dashboard "Kelola Denah" -> opens /admin/meja?tab=denah directly,
    // persists layout across reloads, and renders single-line padded code badges
    await page.getByRole("link", { name: /Kelola Denah/i }).click();
    await expect(page).toHaveURL(/\/admin\/meja\?tab=denah/, { timeout: 15_000 });
    const saveLayoutBtn = page.getByRole("button", { name: /Simpan Tata Letak/i });
    await expect(saveLayoutBtn).toBeVisible({ timeout: 15_000 });

    const ind01Node = page.getByRole("button", { name: /Indoor 1.*kursi/i });
    await expect(ind01Node).toBeVisible({ timeout: 15_000 });
    await ind01Node.click();
    await page.getByRole("button", { name: "Pindah" }).click();
    await ind01Node.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");

    const layoutSavePromise = page.waitForResponse(
      (res) => res.url().includes("/api/tables/layout") && res.request().method() === "PUT",
    );
    await saveLayoutBtn.click();
    const layoutSaveRes = await layoutSavePromise;
    expect(layoutSaveRes.status()).toBe(200);
    await expect(page.getByText(/berhasil disimpan secara permanen/i)).toBeVisible({
      timeout: 10_000,
    });

    // Multi-floor overview ("Semua") stacks zones so tables across Lantai 1 and Lantai 2 do not overlap
    const vip01Node = page.getByRole("button", { name: /VIP 1.*kursi/i });
    if ((await vip01Node.count()) > 0) {
      const ind01Box = await ind01Node.boundingBox();
      const vip01Box = await vip01Node.boundingBox();
      expect(ind01Box).toBeTruthy();
      expect(vip01Box).toBeTruthy();
      expect(vip01Box!.y).toBeGreaterThanOrEqual(ind01Box!.y + ind01Box!.height);
    }

    await page.reload();
    await expect(saveLayoutBtn).toBeVisible({ timeout: 15_000 });
    const tablesRes = await browserApiRequest(page, "GET", "/tables");
    const persistedInd01 = (
      (tablesRes.json?.data as Array<{
        code: string;
        pos_x: number | null;
        pos_y: number | null;
      }>) ?? []
    ).find((t) => t.code === "IND-01");
    expect(persistedInd01?.pos_x).toBe(96);
    expect(persistedInd01?.pos_y).toBe(96);

    await page.getByRole("button", { name: /Daftar Meja & QR/i }).click();
    const ind01Badge = page.locator("div", { hasText: /^IND-01$/ }).first();
    await expect(ind01Badge).toBeVisible({ timeout: 10_000 });
    const badgeMetrics = await ind01Badge.evaluate((el) => ({
      height: el.getBoundingClientRect().height,
      width: el.getBoundingClientRect().width,
      whiteSpace: getComputedStyle(el).whiteSpace,
    }));
    expect(badgeMetrics.height).toBeLessThanOrEqual(42);
    expect(badgeMetrics.width).toBeGreaterThanOrEqual(60);
    expect(badgeMetrics.whiteSpace).toBe("nowrap");

    // QR Detail Modal badge must also render on a single line without wrapping
    await page
      .getByRole("button", { name: /QR & Detail/i })
      .first()
      .click();
    const qrModal = page.getByRole("dialog");
    await expect(qrModal).toBeVisible({ timeout: 10_000 });
    const modalCodeBadge = qrModal.locator("div", { hasText: /^IND-01$/ }).first();
    const modalBadgeMetrics = await modalCodeBadge.evaluate((el) => ({
      height: el.getBoundingClientRect().height,
      width: el.getBoundingClientRect().width,
      whiteSpace: getComputedStyle(el).whiteSpace,
    }));
    expect(modalBadgeMetrics.height).toBeLessThanOrEqual(42);
    expect(modalBadgeMetrics.width).toBeGreaterThanOrEqual(60);
    expect(modalBadgeMetrics.whiteSpace).toBe("nowrap");
    await qrModal.getByRole("button", { name: /Tutup/i }).click();

    // 2. Menu CRUD + draft persistence + image preview + photo upload
    await page.goto("/admin/menu");
    await expect(page.getByText("Ayam Bakar Madu")).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: "Tambah Menu" }).click();

    // Closing drawer accidentally preserves new menu draft across reopen
    await page.getByPlaceholder("Contoh: Chicken Biryani Special").fill("Ayam Panggang E2E");
    await page.getByPlaceholder("SKU-CUR-01").fill("E2E-001");
    await page.locator('form input[type="number"]').nth(1).fill("55000");
    await page.getByRole("button", { name: "Batal" }).click();

    await page.getByRole("button", { name: "Tambah Menu" }).click();
    await expect(page.getByPlaceholder("Contoh: Chicken Biryani Special")).toHaveValue(
      "Ayam Panggang E2E",
    );

    const tinyPngBase64 =
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7+fX0AAAAASUVORK5CYII=";
    await page.locator('form input[type="file"]').setInputFiles({
      name: "menu-e2e.png",
      mimeType: "image/png",
      buffer: Buffer.from(tinyPngBase64, "base64"),
    });
    await expect(page.getByAltText("Preview foto menu")).toBeVisible({ timeout: 5_000 });

    const photoUploadPromise = page.waitForResponse(
      (res) =>
        res.url().includes("/api/menus/") &&
        res.url().endsWith("/photo") &&
        res.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Simpan Menu" }).click();
    const photoUploadRes = await photoUploadPromise;
    expect(photoUploadRes.status()).toBe(200);
    const photoJson = (await photoUploadRes.json()) as { data?: { photo_url?: string | null } };
    expect(photoJson.data?.photo_url).toContain("/storage/menus/");
    const imageFetch = await page.request.get(photoJson.data!.photo_url!);
    expect(imageFetch.status()).toBe(200);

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

    // 3b. Admin Settings persistence (receipt header, open-table QR policy) + AdminTopbar action popovers
    await page.goto("/admin/settings");
    await expect(page.getByText("Profil Outlet & Format Struk")).toBeVisible({ timeout: 15_000 });

    const wifiInput = page.locator("input").nth(3);
    await wifiInput.fill("Selamat Datang E2E · WiFi: JaMeja5G");
    const saveSettingsPromise = page.waitForResponse(
      (res) => res.url().includes("/api/settings/operational") && res.request().method() === "PUT",
    );
    await page.getByRole("button", { name: "Simpan Perubahan" }).click();
    expect((await saveSettingsPromise).status()).toBe(200);
    await page.reload();
    await expect(page.locator("input").nth(3)).toHaveValue("Selamat Datang E2E · WiFi: JaMeja5G", {
      timeout: 15_000,
    });

    // Topbar Help, Inbox, and Notification buttons open genuine popovers
    await page.getByRole("button", { name: "Bantuan & Pintasan" }).click();
    await expect(page.getByText("Panduan & Pintasan Cepat")).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Inbox Layanan Meja" }).click();
    await expect(page.getByText("Inbox Layanan Meja")).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Notifikasi Operasional" }).click();
    await expect(page.getByText("Notifikasi Operasional")).toBeVisible();
    await page.keyboard.press("Escape");

    // 3c. Admin Transaksi table column layout check
    await page.goto("/admin/transaksi");
    await expect(page.getByText("MEJA & KANAL")).toBeVisible({ timeout: 15_000 });

    await logoutViaUi(page);

    // 4. Track 3 RBAC boundary check for Supervisor: UI hides restricted admin actions & routes cleanly
    await loginWithEmail(page, "supervisor.pusat@jameja.test");
    await page.goto("/admin/menu");
    await expect(page.getByText("Ayam Bakar Madu")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("button", { name: "Tambah Menu" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Kelola Kategori" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Pengaturan Sistem" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Pembayaran & Pajak" })).toHaveCount(0);

    await page.goto("/admin/settings");
    await expect(page.getByText("Akses Terbatas untuk Peran Supervisor")).toBeVisible({
      timeout: 10_000,
    });
    await expect(page).toHaveURL(/\/admin\/settings$/);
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
