import { describe, expect, it } from "vitest";
import { getInitials, mapUiRoleToBeRole, mapUserDtoToStaffItem, type StaffUserDto } from "./api";

describe("admin user api mappers", () => {
  it("maps supervisor role to Manager filter bucket with Supervisor title", () => {
    const dto: StaffUserDto = {
      id: 5,
      name: "Budi Santoso",
      email: "supervisor.pusat@jameja.test",
      outlet_id: 1,
      is_active: true,
      has_pin: true,
      roles: ["supervisor"],
    };

    const item = mapUserDtoToStaffItem(dto);
    expect(item.id).toBe("5");
    expect(item.initials).toBe("BS");
    expect(item.roleType).toBe("Manager");
    expect(item.roleTitle).toBe("Supervisor Outlet");
    expect(item.pinDisplay).toBe("•••• (Aktif)");
    expect(item.status).toBe("Online Shift");
    expect(mapUiRoleToBeRole(item.roleType)).toBe("supervisor");
  });

  it("handles inactive staff without PIN and single-word names", () => {
    const item = mapUserDtoToStaffItem({
      id: 8,
      name: "Siti",
      email: "siti@jameja.test",
      outlet_id: 1,
      is_active: false,
      has_pin: false,
      roles: ["bar"],
    });

    expect(item.initials).toBe("S");
    expect(item.roleType).toBe("Bar");
    expect(item.pinDisplay).toBe("Belum diset");
    expect(item.status).toBe("Off-Duty");
    expect(getInitials("  ")).toBe("JM");
  });
});
