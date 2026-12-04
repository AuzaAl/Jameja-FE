import { describe, expect, it } from "vitest";
import { inferAreaGroup, mapDiningTableDtoToAdminItem, type DiningTableDto } from "./api";

describe("admin meja api mappers", () => {
  it("infers areaGroup consistently across area names", () => {
    expect(inferAreaGroup("Terrace Garden")).toBe("Terrace");
    expect(inferAreaGroup("Outdoor Patio")).toBe("Terrace");
    expect(inferAreaGroup("Lantai 2 VIP")).toBe("Lantai 2");
    expect(inferAreaGroup("Main Hall")).toBe("Lantai 1");
    expect(inferAreaGroup(null)).toBe("Lantai 1");
  });

  it("maps DiningTableDto statuses, QR fields, and deterministic floor grid coordinates", () => {
    const dto: DiningTableDto = {
      id: 4,
      outlet_id: 1,
      area_id: 3,
      area: { id: 3, name: "Terrace Outdoor" },
      code: "T-04",
      name: null,
      capacity: 6,
      status: "occupied",
      is_active: true,
      qr_payload: "http://localhost:3000/qr/token-abc",
      qr_download_url: "http://127.0.0.1:8000/api/tables/4/qr.svg",
    };

    const item = mapDiningTableDtoToAdminItem(dto, 6);
    expect(item.id).toBe("4");
    expect(item.name).toBe("Meja T-04");
    expect(item.areaGroup).toBe("Terrace");
    expect(item.status).toBe("QR Aktif");
    expect(item.floorStatus).toBe("Terisi");
    expect(item.qrCodeUrl).toBe("http://localhost:3000/qr/token-abc");
    expect(item.x).toBe(60 + 1 * 180);
    expect(item.y).toBe(60 + 1 * 140);
  });

  it("maps inactive billing table to Nonaktif status", () => {
    const item = mapDiningTableDtoToAdminItem({
      id: 9,
      outlet_id: 1,
      area_id: null,
      code: "V-01",
      name: "VIP 01",
      capacity: 8,
      status: "billing",
      is_active: false,
    });

    expect(item.status).toBe("Nonaktif");
    expect(item.floorStatus).toBe("Billing");
  });

  it("prefers persisted pos_x and pos_y over fallback grid coordinates", () => {
    const item = mapDiningTableDtoToAdminItem(
      {
        id: 12,
        outlet_id: 1,
        area_id: 1,
        code: "IND-12",
        capacity: 4,
        pos_x: 416,
        pos_y: 288,
        status: "available",
        is_active: true,
      },
      3,
    );

    expect(item.x).toBe(416);
    expect(item.y).toBe(288);
  });
});
