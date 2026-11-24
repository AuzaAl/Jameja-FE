export type StudioMode = "edit" | "merge" | "add";

export const TABLE_ORDER_META: Record<
  string,
  { orderCode: string; menuCount: number; billRp: number; badgeKind: "terisi" | "reservasi" }
> = {
  "t-04": { orderCode: "#ORD-1082", menuCount: 3, billRp: 185000, badgeKind: "terisi" },
  "t-05": { orderCode: "#ORD-1085", menuCount: 2, billRp: 120000, badgeKind: "reservasi" },
  "t-02": { orderCode: "#ORD-1079", menuCount: 4, billRp: 240000, badgeKind: "terisi" },
  "t-07": { orderCode: "#ORD-1076", menuCount: 3, billRp: 195000, badgeKind: "terisi" },
  "t-08": { orderCode: "#ORD-1088", menuCount: 2, billRp: 145000, badgeKind: "terisi" },
  "t-09": { orderCode: "#ORD-1091", menuCount: 2, billRp: 110000, badgeKind: "terisi" },
  "t-12": { orderCode: "#ORD-1094", menuCount: 2, billRp: 150000, badgeKind: "reservasi" },
};

export function formatStudioRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}
