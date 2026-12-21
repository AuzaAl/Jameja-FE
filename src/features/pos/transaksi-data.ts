export type OperationalTab = "open-bills" | "history";
export type HistoryFilter = "all" | "my-tables" | "lunas" | "void";

export interface ReceiptItemLine {
  label: string;
  amountRp: number;
}

export interface PosOrderRecord {
  id: string;
  orderCode: string;
  tableChannel: string;
  tableShort: string;
  timeWib: string;
  paymentLabel: string;
  paymentShort: string;
  staffName: string;
  guestName: string;
  guestCount?: number;
  isMyTable: boolean;
  totalRp: number;
  subtotalRp: number;
  itemCount: number;
  discountPercent: number;
  discountRp: number;
  serviceChargePercent?: number;
  serviceChargeAmountRp?: number;
  taxPercent?: number;
  taxAmountRp?: number;
  roundingIncrement?: number;
  roundingAmountRp?: number;
  remainingRp?: number;
  serviceAndTaxRp: number;
  status: "lunas" | "void" | "open-bill";
  items: ReceiptItemLine[];
}

export function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}
