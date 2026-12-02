import axios from "axios";
import { describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api-client";
import {
  buildQrOrderItemsPayload,
  clearStoredQrSessionToken,
  createQrPaymentQris,
  fetchQrSession,
  formatCartItemNotes,
  getStoredQrSessionToken,
  mapCategoryNameToCustomerBucket,
  mapQrCategoriesToCustomerMenu,
  setStoredQrSessionToken,
} from "./api";

describe("customer qr api mappers", () => {
  it("maps backend category names to customer menu buckets", () => {
    expect(mapCategoryNameToCustomerBucket("Minuman Dingin & Coffee")).toBe("Minuman");
    expect(mapCategoryNameToCustomerBucket("Garlic Naan & Roti")).toBe("Roti");
    expect(mapCategoryNameToCustomerBucket("Camilan & Appetizer")).toBe("Camilan");
    expect(mapCategoryNameToCustomerBucket("Dessert Manis")).toBe("Lainnya");
    expect(mapCategoryNameToCustomerBucket("Main Course")).toBe("Makanan");
  });

  it("maps QR menu categories into customer items preserving sold-out state", () => {
    const items = mapQrCategoriesToCustomerMenu([
      {
        id: 1,
        name: "Minuman",
        slug: "minuman",
        sort_order: 1,
        menus: [
          {
            id: 12,
            menu_category_id: 1,
            name: "Mango Lassi",
            description: "Yogurt mangga",
            price: 38000,
            is_available: true,
            is_sold_out: false,
            photo_url: null,
          },
          {
            id: 13,
            menu_category_id: 1,
            name: "Chai Latte",
            price: 35000,
            is_available: true,
            is_sold_out: true,
          },
        ],
      },
    ]);

    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({
      id: "12",
      name: "Mango Lassi",
      category: "Minuman",
      price: 38000,
      isSoldOut: false,
    });
    expect(items[1].isSoldOut).toBe(true);
  });

  it("formats cart item options into compact order notes and payloads", () => {
    const item = {
      cartItemId: "c1",
      menuItem: {
        id: "24",
        slug: "24",
        name: "Butter Chicken",
        category: "Makanan" as const,
        price: 95000,
        description: "Kari tomat",
        image: "/images/menu/butter-chicken.jpg",
      },
      quantity: 2,
      portion: { id: "lg", name: "Jumbo", priceDelta: 0, isDefault: false },
      spicyLevel: 3,
      selectedModifiers: [{ id: "m1", name: "Extra Mentega", priceDelta: 0 }],
      specialNotes: "Kurangi garam",
      totalItemPrice: 190000,
    };

    expect(formatCartItemNotes(item)).toBe(
      "Porsi: Jumbo · Pedas Level 3 · Extra Mentega · Kurangi garam",
    );
    expect(buildQrOrderItemsPayload([item])).toEqual([
      {
        menu_id: 24,
        quantity: 2,
        notes: "Porsi: Jumbo · Pedas Level 3 · Extra Mentega · Kurangi garam",
      },
    ]);
  });

  it("captures and sends X-Qr-Session headers scoped to each table token", async () => {
    clearStoredQrSessionToken("tbl-qr-1");
    expect(getStoredQrSessionToken("tbl-qr-1")).toBeNull();

    const getSpy = vi.spyOn(apiClient, "get").mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          table: { id: 1, code: "M-01", capacity: 4, status: "occupied" },
          session: {
            id: 42,
            code: "ORD-1",
            status: "new",
            payment_status: "unpaid",
            subtotal: 0,
            discount_amount: 0,
            service_charge_amount: 0,
            tax_amount: 0,
            rounding_amount: 0,
            total_amount: 0,
            paid_amount: 0,
            remaining_amount: 0,
            session_token: "qr-sess-42",
            created_at: "2026-12-02T00:00:00Z",
          },
          latest_payment: null,
        },
      },
    });

    await fetchQrSession("tbl-qr-1");
    expect(getStoredQrSessionToken("tbl-qr-1")).toBe("qr-sess-42");

    const postSpy = vi.spyOn(apiClient, "post").mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          order: { id: 42, session_token: "qr-sess-42" },
          payment: {
            id: 77,
            method: "qris",
            status: "pending",
            amount: 50000,
            currency: "IDR",
            created_at: "2026-12-02T00:00:00Z",
          },
        },
      },
    });
    const csrfSpy = vi.spyOn(axios, "get").mockResolvedValueOnce({ data: {} });

    setStoredQrSessionToken("tbl-qr-1", "qr-sess-42");
    await createQrPaymentQris("tbl-qr-1");

    expect(postSpy).toHaveBeenCalled();
    const postConfig = postSpy.mock.calls[0]?.[2];
    expect(postConfig?.headers?.["X-Qr-Session"]).toBe("qr-sess-42");
    expect(postConfig?.headers?.["Idempotency-Key"]).toBeTruthy();

    csrfSpy.mockRestore();
    getSpy.mockRestore();
    postSpy.mockRestore();
    clearStoredQrSessionToken("tbl-qr-1");
  });
});
