export type TableArea = "Semua" | "Lantai 1" | "Lantai 2" | "Terrace";

export type TableStatus = "QR Aktif" | "Nonaktif";

export type TableFloorStatus = "Terisi" | "Tersedia" | "Billing" | "Reserved";

export interface AdminTableItem {
  id: string;
  areaId?: number | null;
  code: string; // e.g. "T-01"
  name: string; // e.g. "Meja T-01"
  area: string; // e.g. "Lantai 1 · Main Hall"
  areaGroup: "Lantai 1" | "Lantai 2" | "Terrace";
  capacity: number; // e.g. 4
  status: TableStatus;
  todayScans: number; // e.g. 24
  floorStatus: TableFloorStatus;
  x: number;
  y: number;
  qrCodeUrl?: string;
  qrDownloadUrl?: string;
}
