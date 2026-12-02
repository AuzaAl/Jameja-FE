import axios from "axios";
import { describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api-client";
import {
  computeMenuKpiSummary,
  FALLBACK_MENU_IMAGE,
  mapMenuDtoToAdminItem,
  updateMenuAvailability,
  type MenuDto,
} from "./api";

describe("admin menu api mappers", () => {
  it("maps MenuDto cleanly with fallback image and station label", () => {
    const dto: MenuDto = {
      id: 7,
      menu_category_id: 2,
      category: { id: 2, name: "Minuman", station: "bar", station_label: "Bar" },
      name: "Es Kopi Susu",
      description: "Gula aren",
      price: 28000,
      station: "bar",
      station_label: "Bar",
      is_available: true,
      is_sold_out: false,
      photo_url: null,
    };

    const item = mapMenuDtoToAdminItem(dto);
    expect(item.id).toBe("7");
    expect(item.sku).toBe("MENU-007");
    expect(item.category).toBe("Minuman");
    expect(item.categoryId).toBe(2);
    expect(item.station).toBe("Bar");
    expect(item.status).toBe("available");
    expect(item.sellingPrice).toBe(28000);
    expect(item.image).toBe(FALLBACK_MENU_IMAGE);
  });

  it("marks menu as sold_out when either is_available is false or is_sold_out is true", () => {
    const soldOutItem = mapMenuDtoToAdminItem({
      id: 12,
      menu_category_id: 1,
      name: "Butter Chicken",
      price: 65000,
      station: "kitchen",
      is_available: true,
      is_sold_out: true,
      photo_url: "http://127.0.0.1:8000/storage/menus/12.webp",
    });

    expect(soldOutItem.status).toBe("sold_out");
    expect(soldOutItem.station).toBe("Dapur");
    expect(soldOutItem.image).toBe("http://127.0.0.1:8000/storage/menus/12.webp");
  });

  it("computes menu KPI summary counts accurately", () => {
    const summary = computeMenuKpiSummary([
      mapMenuDtoToAdminItem({
        id: 1,
        menu_category_id: 1,
        name: "A",
        price: 10000,
        station: "kitchen",
        is_available: true,
        is_sold_out: false,
      }),
      mapMenuDtoToAdminItem({
        id: 2,
        menu_category_id: 1,
        name: "B",
        price: 20000,
        station: "bar",
        is_available: false,
        is_sold_out: true,
      }),
    ]);

    expect(summary.totalMenu).toBe(2);
    expect(summary.activeMenu).toBe(1);
    expect(summary.soldOutMenu).toBe(1);
    expect(summary.averageMarginPercent).toBe(0);
  });

  it("calls dedicated availability endpoint when toggling menu stock", async () => {
    const csrfSpy = vi.spyOn(axios, "get").mockResolvedValueOnce({ data: {} });
    const patchSpy = vi.spyOn(apiClient, "patch").mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          id: 7,
          menu_category_id: 2,
          name: "Es Kopi Susu",
          price: 28000,
          station: "bar",
          is_available: false,
          is_sold_out: true,
        },
      },
    });

    const result = await updateMenuAvailability(7, false);
    expect(patchSpy).toHaveBeenCalledWith(
      "/menus/7/availability",
      { is_available: false },
      undefined,
    );
    expect(result.is_available).toBe(false);

    csrfSpy.mockRestore();
    patchSpy.mockRestore();
  });
});
