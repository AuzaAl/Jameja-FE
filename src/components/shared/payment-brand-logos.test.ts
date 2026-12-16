import { describe, expect, it } from "vitest";
import {
  getSupportingBrandsForKind,
  resolveBankBrandKey,
  resolveMethodBrandKind,
} from "./payment-brand-logos";

describe("payment-brand-logos resolvers", () => {
  it("resolves Indonesian bank brand keys accurately", () => {
    expect(resolveBankBrandKey("Bank Mandiri")).toBe("mandiri");
    expect(resolveBankBrandKey("EDC BCA · Debit / Kredit")).toBe("bca");
    expect(resolveBankBrandKey("Bank Rakyat Indonesia (BRI)")).toBe("bri");
    expect(resolveBankBrandKey("Bank Negara Indonesia (BNI)")).toBe("bni");
    expect(resolveBankBrandKey("Bank Syariah Indonesia (BSI)")).toBe("bsi");
    expect(resolveBankBrandKey("Bank Permata")).toBeNull();
  });

  it("maps explicit, textual, and legacy payment icon values to canonical brand kinds", () => {
    expect(resolveMethodBrandKind({ icon: "qris", name: "Apa saja" })).toBe("qris");
    expect(
      resolveMethodBrandKind({ icon: "wallet", id: "qris-dinamis", name: "QRIS Dinamis" }),
    ).toBe("qris");
    expect(
      resolveMethodBrandKind({ icon: "credit-card", id: "kartu-debit", name: "Kartu Debit (EDC)" }),
    ).toBe("debit");
    expect(
      resolveMethodBrandKind({
        icon: "credit-card",
        id: "kartu-kredit",
        name: "Kartu Kredit (EDC)",
      }),
    ).toBe("credit");
    expect(resolveMethodBrandKind({ icon: "wallet", name: "E-Wallet (GoPay / OVO)" })).toBe(
      "ewallet",
    );
    expect(resolveMethodBrandKind({ icon: "dollar-sign", name: "Tunai (Cash)" })).toBe("cash");
    expect(resolveMethodBrandKind("Visa Card")).toBe("visa");
    expect(resolveMethodBrandKind("Master Card")).toBe("mastercard");
    expect(resolveMethodBrandKind("Transfer Bank BCA")).toBe("bank");
    expect(resolveMethodBrandKind({ icon: "credit-card" })).toBe("card");
    expect(resolveMethodBrandKind({ icon: "dollar-sign" })).toBe("cash");
    expect(resolveMethodBrandKind({ icon: "wallet" })).toBe("ewallet");
  });

  it("returns supporting brand strips for multi-brand methods", () => {
    expect(getSupportingBrandsForKind("ewallet")).toEqual(["gopay", "ovo", "dana", "shopeepay"]);
    expect(getSupportingBrandsForKind("debit")).toContain("gpn");
    expect(getSupportingBrandsForKind("credit")).toEqual(["visa", "mastercard"]);
    expect(getSupportingBrandsForKind("cash")).toEqual([]);
  });
});
