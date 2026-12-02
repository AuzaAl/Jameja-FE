import { expect, test } from "@playwright/test";

import {
  browserApiRequest,
  ensureShiftOpen,
  findAndSelectTable,
  loginWithEmail,
  logoutViaUi,
  openTableSessionViaPos,
} from "./helpers/auth";

test.describe("Cashier Shift Lifecycle & POS Floor Operations", () => {
  test("opens shift, opens/transfers/merges tables, and enforces supervisor PIN on shift close", async ({
    page,
  }) => {
    await loginWithEmail(page, "kasir.pusat@jameja.test");
    await ensureShiftOpen(page, "500000");

    // 1. Open table IND-01
    await openTableSessionViaPos(page, "IND-01", false);
    await expect(page.getByText(/Unpaid|In use/i).first()).toBeVisible({ timeout: 10_000 });

    // 2. Transfer IND-01 -> IND-02
    await page.getByRole("button", { name: "Transfer" }).click();
    const transferHeader = page.getByRole("heading", { name: /Pindah & Gabung Meja/i });
    await expect(transferHeader).toBeVisible({ timeout: 10_000 });

    const transferModal = transferHeader.locator("xpath=ancestor::div[contains(@class,'fixed')]");
    await transferModal.locator("button").filter({ hasText: "IND-02" }).first().click();
    await transferModal.getByRole("button", { name: /Konfirmasi Pindah ke IND-02/i }).click();
    await expect(transferHeader).toBeHidden({ timeout: 10_000 });

    // Clear search and confirm IND-02 is now active
    await findAndSelectTable(page, "IND-02");
    await expect(page.getByRole("heading", { name: "Table IND-02" })).toBeVisible();
    await expect(page.getByText(/Unpaid|In use/i).first()).toBeVisible({ timeout: 10_000 });

    // 3. Cancel empty IND-02 session, verify table-group merge/dissolve on available tables
    const tablesRes = await browserApiRequest(page, "GET", "/tables");
    const tables =
      (tablesRes.json?.data as Array<{ id: number; code: string; status: string }> | undefined) ??
      [];
    const ind02 = tables.find((t) => t.code === "IND-02");
    const ind03 = tables.find((t) => t.code === "IND-03");
    expect(ind02).toBeTruthy();
    expect(ind03).toBeTruthy();

    const summaryRes = await browserApiRequest(page, "GET", `/tables/${ind02!.id}/summary`);
    const activeOrderId = (
      summaryRes.json?.data as { active_session?: { id?: number } | null } | undefined
    )?.active_session?.id;
    expect(activeOrderId).toBeTruthy();

    const stepUpRes = await browserApiRequest(page, "POST", "/auth/verify-pin", {
      pin: "123456",
      permission: "orders.cancel",
    });
    expect(stepUpRes.status).toBe(200);
    const stepUpToken = (stepUpRes.json?.data as { step_up_token?: string } | undefined)
      ?.step_up_token;

    const cancelRes = await browserApiRequest(page, "POST", `/orders/${activeOrderId}/cancel`, {
      reason: "Cleanup IND-02 empty session after transfer",
      step_up_token: stepUpToken,
    });
    expect(cancelRes.status).toBe(200);

    const refreshedTablesRes = await browserApiRequest(page, "GET", "/tables");
    const refreshedInd02 = (
      (refreshedTablesRes.json?.data as Array<{ id: number; code: string; status: string }>) ?? []
    ).find((t) => t.code === "IND-02");
    if (refreshedInd02 && refreshedInd02.status !== "available") {
      await browserApiRequest(page, "POST", `/tables/${ind02!.id}/close`, {
        reason: "Mark IND-02 clean after empty cancel",
      });
    }

    const mergeRes = await browserApiRequest(page, "POST", "/table-groups", {
      table_ids: [ind02!.id, ind03!.id],
    });
    expect(mergeRes.status).toBe(201);
    const groupId = (mergeRes.json?.data as { id?: number } | undefined)?.id;
    expect(groupId).toBeTruthy();

    const dissolveRes = await browserApiRequest(page, "POST", `/table-groups/${groupId}/dissolve`);
    expect(dissolveRes.status).toBe(200);

    // 4. Close shift with step-up PIN verification
    await page.goto("/auth/tutup-shift");
    await expect(page.getByRole("heading", { name: /Rekonsiliasi & Tutup Shift/i })).toBeVisible({
      timeout: 15_000,
    });

    const equalBtn = page
      .getByRole("button", { name: "Samakan Ekspektasi" })
      .locator("visible=true")
      .first();
    const supervisorPinInput = page.locator("#supervisorPin").locator("visible=true").first();
    const closeShiftBtn = page
      .getByRole("button", { name: /Tutup Shift & Rekonsiliasi/i })
      .locator("visible=true")
      .first();

    await expect(equalBtn).toBeVisible({ timeout: 15_000 });
    await equalBtn.click();
    await supervisorPinInput.fill("999999");
    await closeShiftBtn.click();
    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: /PIN|valid|izin|gagal/i })
        .locator("visible=true")
        .first(),
    ).toBeVisible({
      timeout: 10_000,
    });

    await expect(supervisorPinInput).toHaveValue("");
    await supervisorPinInput.fill("123456");
    await expect(closeShiftBtn).toBeEnabled({ timeout: 5_000 });
    await closeShiftBtn.click();
    await expect(
      page
        .getByText(/Tidak Ada Shift Terbuka/i)
        .or(page.getByRole("button", { name: "Buka Sesi Shift Kasir" })),
    ).toBeVisible({ timeout: 15_000 });

    await logoutViaUi(page);
  });
});
