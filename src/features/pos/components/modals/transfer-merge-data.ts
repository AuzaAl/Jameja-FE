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
  if (!code) return "";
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
