import { describe, expect, it } from "vitest";
import {
  buildQrOrderItemsPayload,
  formatCartItemNotes,
  mapCategoryNameToCustomerBucket,
  mapQrCategoriesToCustomerMenu,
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
});
