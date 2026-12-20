import { afterEach, describe, expect, it } from "vitest";
import { clearFormDraft, readFormDraft, writeFormDraft } from "./form-draft";

const TEST_KEY = "jameja_test_draft_v1";

describe("form-draft helpers", () => {
  afterEach(() => {
    window.sessionStorage.clear();
  });

  it("writes, reads, and clears JSON object drafts", () => {
    expect(readFormDraft(TEST_KEY)).toBeNull();

    writeFormDraft(TEST_KEY, { name: "Promo Weekend", is_active: false });
    expect(readFormDraft<{ name: string; is_active: boolean }>(TEST_KEY)).toEqual({
      name: "Promo Weekend",
      is_active: false,
    });

    clearFormDraft(TEST_KEY);
    expect(readFormDraft(TEST_KEY)).toBeNull();
  });

  it("returns null gracefully for corrupted or non-object entries", () => {
    window.sessionStorage.setItem(TEST_KEY, "{bad-json");
    expect(readFormDraft(TEST_KEY)).toBeNull();

    window.sessionStorage.setItem(TEST_KEY, JSON.stringify(["not", "object"]));
    expect(readFormDraft(TEST_KEY)).toBeNull();
  });
});
