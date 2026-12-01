import { describe, expect, it } from "vitest";
import { mapUiPaymentMethodToBe } from "./api";

describe("pos payment method mapper", () => {
  it("maps UI payment channels to backend QRIS or manual method enums", () => {
    expect(mapUiPaymentMethodToBe("qris")).toEqual({ kind: "qris" });
    expect(mapUiPaymentMethodToBe("QRIS")).toEqual({ kind: "qris" });

    expect(mapUiPaymentMethodToBe("card")).toEqual({ kind: "manual", manualMethod: "card" });
    expect(mapUiPaymentMethodToBe("edc")).toEqual({ kind: "manual", manualMethod: "card" });

    expect(mapUiPaymentMethodToBe("ewallet")).toEqual({
      kind: "manual",
      manualMethod: "ewallet",
    });

    expect(mapUiPaymentMethodToBe("transfer")).toEqual({
      kind: "manual",
      manualMethod: "transfer",
    });
    expect(mapUiPaymentMethodToBe("lainnya")).toEqual({
      kind: "manual",
      manualMethod: "transfer",
    });

    expect(mapUiPaymentMethodToBe("cash")).toEqual({ kind: "manual", manualMethod: "cash" });
  });
});
