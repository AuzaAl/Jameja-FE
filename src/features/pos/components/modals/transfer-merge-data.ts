import type { CSSProperties } from "react";

export type TransferMergeMode = "pindah" | "gabung";

export interface ModalFloorTable {
  code: string;
  seats: number;
  kind: "available" | "occupied" | "reserved";
  hasGroup?: boolean;
  guestLabel?: string;
  guestCount?: number;
  itemCount?: number;
  billRp?: number;
  row: number;
  col: number;
}

export const MODAL_FLOOR_TABLES: ModalFloorTable[] = [
  { code: "T-01", seats: 4, kind: "available", row: 0, col: 0 },
  {
    code: "T-02",
    seats: 4,
    kind: "occupied",
    guestLabel: "Tamu M-02",
    guestCount: 3,
    itemCount: 4,
    billRp: 420000,
    row: 0,
    col: 1,
  },
  { code: "T-03", seats: 4, kind: "available", row: 0, col: 2 },
  {
    code: "T-04",
    seats: 4,
    kind: "occupied",
    guestLabel: "Bpk. Hendra",
    guestCount: 4,
    itemCount: 5,
    billRp: 673200,
    row: 0,
    col: 3,
  },
  { code: "T-05", seats: 4, kind: "reserved", row: 0, col: 4 },
  { code: "T-06", seats: 2, kind: "available", row: 0, col: 5 },
  { code: "T-07", seats: 2, kind: "available", row: 1, col: 0 },
  { code: "T-08", seats: 4, kind: "available", row: 1, col: 1 },
  {
    code: "T-09",
    seats: 2,
    kind: "occupied",
    guestLabel: "Ibu Rina",
    guestCount: 2,
    itemCount: 3,
    billRp: 245000,
    row: 1,
    col: 2,
  },
  { code: "T-10", seats: 4, kind: "available", row: 1, col: 3 },
  { code: "T-11", seats: 2, kind: "available", row: 1, col: 4 },
  { code: "T-12", seats: 4, kind: "reserved", row: 1, col: 5 },
  { code: "T-13", seats: 6, kind: "available", row: 2, col: 0 },
  { code: "T-14", seats: 6, kind: "available", row: 2, col: 1 },
];

export const TRANSFER_REASONS = [
  "Pindah area dekat jendela / AC",
  "Tamu tambah orang / butuh kapasitas lebih besar",
  "Meja asal butuh pembersihan / perbaikan",
  "Permintaan khusus tamu (area tenang)",
];

export function formatTransferRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export function normalizeTableCode(code?: string): string {
  if (!code) return "T-04";
  const match = code.match(/^T-(\d)$/i);
  if (match) return `T-0${match[1]}`;
  return code.toUpperCase();
}

export const CARD_BORDER_STYLE: CSSProperties = {
  background:
    "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
  border: "1px solid transparent",
};

export const SURFACE_BORDER_STYLE: CSSProperties = {
  background:
    "linear-gradient(#FAFAFA, #FAFAFA) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
  border: "1px solid transparent",
};

export const BLUE_CARD_STYLE: CSSProperties = {
  background:
    "linear-gradient(#EFF6FF, #EFF6FF) padding-box, linear-gradient(to bottom, #2563EB 0%, rgba(37,99,235,0.35) 100%) border-box",
  border: "1px solid transparent",
};
