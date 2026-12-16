export type PaymentIconType =
  "qris" | "cash" | "debit" | "credit" | "ewallet" | "wallet" | "dollar-sign" | "credit-card";

export interface PaymentMethodItem {
  id: string;
  name: string;
  description: string;
  icon: PaymentIconType;
  feeBadge: string;
  enabled: boolean;
}

export type BebanFeeMDR =
  "Ditanggung Restoran" | "Dibebankan ke Pelanggan (Surcharge)" | "Bagi 50/50";

export type ModelTagihanSession = "Pay at End (Bayar Akhir)" | "Pay First (Bayar di Awal)";

export interface TaxRuleSettings {
  pajakRestoranPB1: boolean;
  serviceCharge: boolean;
  bebanFeeMDR: BebanFeeMDR;
  modelTagihanSession: ModelTagihanSession;
}

export interface SettlementAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  status: "Terverifikasi" | "Pending" | "Gagal";
  pencairanSchedule: string;
}

export interface GatewayCredential {
  provider: string;
  mode: "Production" | "Sandbox";
  serverKey: string;
  webhookUrl: string;
  status: "Terhubung" | "Terputus";
}

export interface PembayaranSettingsData {
  outletInfo: string;
  methods: PaymentMethodItem[];
  taxRules: TaxRuleSettings;
  settlement: SettlementAccount;
  gateway: GatewayCredential;
}
