export interface OutletProfileSettings {
  namaRestoran: string;
  alamatOutlet: string;
  kontakNIB: string;
  headerBannerWifi: string;
  wifiInfo: string;
  footerLinkReview: string;
}

export interface PrinterStationItem {
  id: string;
  name: string;
  deviceModel: string;
  status: "Online" | "Offline";
}

export type OpenTableMode = "Manual oleh Staff (Disarankan)" | "Otomatis saat QR Pertama Discan";

export interface SystemRulesSettings {
  modeOpenTable: OpenTableMode;
  wajibInputModalAwal: boolean;
  blindCashCount: boolean;
  taxPercent?: number;
  serviceChargePercent?: number;
  roundingIncrement?: number;
  payAtEnd?: boolean;
}

export interface NotificationPreferences {
  lowStock: boolean;
  lowStockThreshold: number;
  voidAlert: boolean;
  dailyDigest: boolean;
  digestChannel: "in-app" | "email" | "in-app-email";
  paidUnclosedMinutes?: number;
  readyOverdueMinutes?: number;
  serviceRequestOverdueMinutes?: number;
  prepOverdueKitchenMinutes?: number;
  prepOverdueBarMinutes?: number;
  idleOccupiedMinutes?: number;
  paymentOverdueMinutes?: number;
}

export interface AdminSettingsData {
  outletProfile: OutletProfileSettings;
  printers: PrinterStationItem[];
  rules: SystemRulesSettings;
}
