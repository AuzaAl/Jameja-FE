export type TransactionStatus = "Lunas" | "Open Bill" | "Void" | "Refund";

export type TransactionFilterTab = "Semua" | "Lunas" | "Open Bill" | "Void" | "Refund";

export type PaymentMethodType =
  "QRIS" | "Tunai" | "Kartu Debit" | "Transfer" | "E-Wallet" | "Lainnya" | "Belum Bayar";

export type OrderChannel = "QR Self-Order" | "Kasir POS" | "Waiter";

export interface TransactionOrderItem {
  id: string;
  name: string;
  qty: number;
  unitPriceRp: number;
  station: "Kitchen" | "Bar";
  note?: string;
}

export interface AdminTransaction {
  id: string;
  orderCode: string;
  sessionCode: string;
  tableCode: string;
  tableArea: string;
  guestName: string;
  guestCount: number;
  channel: OrderChannel;
  staffName: string;
  paymentMethod: PaymentMethodType;
  status: TransactionStatus;
  createdAt: string;
  paidAt?: string;
  subtotalRp: number;
  serviceChargeRp: number;
  taxRp: number;
  discountRp: number;
  totalRp: number;
  items: TransactionOrderItem[];
  voidReason?: string;
  authorizedBy?: string;
}

export type TableSessionStatus = "Aktif" | "Menunggu Bayar" | "Selesai" | "Digabung";

export type SessionFilterTab = "Semua" | "Aktif" | "Menunggu Bayar" | "Selesai";

export interface AdminTableSession {
  id: string;
  sessionCode: string;
  tableCode: string;
  tableArea: string;
  guestCount: number;
  openedAt: string;
  closedAt?: string;
  durationLabel: string;
  orderCount: number;
  runningTotalRp: number;
  primaryChannel: OrderChannel;
  picStaff: string;
  status: TableSessionStatus;
  mergedInto?: string;
}

export interface CashierShiftRecord {
  id: string;
  shiftCode: string;
  cashierName: string;
  cashierInitials: string;
  terminalName: string;
  openedAt: string;
  closedAt?: string;
  openingCashRp: number;
  cashSalesRp: number;
  nonCashSalesRp: number;
  totalTransactions: number;
  expectedCashRp: number;
  actualCashRp?: number;
  status: "Shift Berjalan" | "Tutup Shift";
}
