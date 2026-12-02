import { expect, test } from "@playwright/test";

import {
  ensureShiftOpen,
  loginWithEmail,
  logoutViaUi,
  openTableSessionViaPos,
} from "./helpers/auth";

test.describe("Dine-In Ordering -> KDS / BDS -> Waiter Served", () => {
  test("creates mixed kitchen+bar order and progresses across KDS, BDS, and Waiter", async ({
    page,
  }) => {
    await loginWithEmail(page, "kasir.pusat@jameja.test");
    await ensureShiftOpen(page, "500000");

    // Open IND-01 & go straight to Order Builder
    await openTableSessionViaPos(page, "IND-01", true);
    await expect(page).toHaveURL(/\/pos\/order\/baru/, { timeout: 15_000 });

    // Add 1 kitchen item and 1 bar item
    const addKitchenDish = page.getByRole("button", { name: "Add Nasi Goreng Spesial" });
    await expect(addKitchenDish).toBeVisible({ timeout: 15_000 });
    await addKitchenDish.click();

    const addBarDrink = page.getByRole("button", { name: "Add Es Teh Manis" });
    await expect(addBarDrink).toBeVisible({ timeout: 10_000 });
    await addBarDrink.click();

    await page.getByRole("button", { name: /Kirim ke Dapur & Bar/i }).click();
    await expect(page).toHaveURL(/\/pos\/order\/\d+/, { timeout: 15_000 });

    // Kitchen KDS only sees kitchen items (Nasi Goreng Spesial, NOT Es Teh Manis)
    await logoutViaUi(page);
    await loginWithEmail(page, "kitchen.pusat@jameja.test");
    await page.goto("/kitchen");

    await expect(page.getByText("Nasi Goreng Spesial")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Es Teh Manis")).toHaveCount(0);

    await page.getByRole("button", { name: "Mulai Siapkan" }).first().click();
    await expect(page.getByText("Nasi Goreng Spesial")).toHaveCount(0, { timeout: 15_000 });

    await page.getByRole("link", { name: "Preparing" }).click();
    await expect(page).toHaveURL(/\/kitchen\/preparing/, { timeout: 10_000 });
    await expect(page.getByText("Nasi Goreng Spesial")).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: "Tandai Siap" }).first().click();
    await expect(page.getByText("Nasi Goreng Spesial")).toHaveCount(0, { timeout: 15_000 });

    // Bar BDS only sees bar items (Es Teh Manis, NOT Nasi Goreng Spesial)
    await logoutViaUi(page);
    await loginWithEmail(page, "bar.pusat@jameja.test");
    await page.goto("/bar");

    await expect(page.getByText("Es Teh Manis")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Nasi Goreng Spesial")).toHaveCount(0);

    await page.getByRole("button", { name: "Mulai Racik" }).first().click();
    await expect(page.getByText("Es Teh Manis")).toHaveCount(0, { timeout: 15_000 });

    await page.getByRole("link", { name: "Preparing" }).click();
    await expect(page).toHaveURL(/\/bar\/preparing/, { timeout: 10_000 });
    await expect(page.getByText("Es Teh Manis")).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: "Tandai Siap" }).first().click();
    await expect(page.getByText("Es Teh Manis")).toHaveCount(0, { timeout: 15_000 });

    // Waiter marks order served from Siap Antar queue
    await logoutViaUi(page);
    await loginWithEmail(page, "waiter.pusat@jameja.test");
    await page.goto("/waiter/siap-antar");

    const readyCard = page.locator("article").filter({ hasText: "IND-01" }).first();
    await expect(readyCard).toBeVisible({ timeout: 15_000 });
    await readyCard.getByRole("button", { name: /Tandai Disajikan/i }).click();
    await expect(readyCard).toBeHidden({ timeout: 10_000 });

    await logoutViaUi(page);
  });
});
