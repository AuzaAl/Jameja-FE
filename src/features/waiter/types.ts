export type WaiterFloorFilter = "Semua" | "Lantai 1" | "Lantai 2" | "Terrace";

export type WaiterTableStatus = "occupied" | "available" | "calling" | "ready" | "dirty" | "billed";

export interface WaiterTableCardData {
  id: string;
  code: string;
  floor: "Lantai 1" | "Lantai 2" | "Terrace";
  status: WaiterTableStatus;
  statusLabel: string;
  actionLabel: string;
  actionVariant: "primary" | "secondary";
  guestCount: number;
  durationMin?: number;
}

export type WaiterMenuCategory = "All" | "Mains" | "Breads" | "Drinks";

export interface WaiterMenuItem {
  id: string;
  name: string;
  detailName: string;
  category: Exclude<WaiterMenuCategory, "All">;
  subLabel: string;
  prepTime: string;
  priceRp: number;
  priceShort: string;
  imageUrl: string;
  heroImageUrl?: string;
  isPopular?: boolean;
  station: string;
  allergenNote: string;
}

export interface WaiterActiveTableOption {
  code: string;
  guests: number;
  meta: string;
}

export interface WaiterReadyTicket {
  id: string;
  tableCode: string;
  station: "Kitchen Station" | "Bar Station";
  elapsed: string;
  elapsedMinutes: number;
  itemsSummary: string;
}

export interface WaiterGuestCall {
  id: string;
  tableCode: string;
  status: "waiting" | "handling";
  title: string;
  receivedLabel: string;
  requestedAt?: string | null;
}
