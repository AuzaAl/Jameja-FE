export interface OutletProfileSettings {
  namaRestoran: string;
  alamatOutlet: string;
  kontakNIB: string;
  headerBannerWifi: string;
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

export interface AdminSettingsData {
  outletProfile: OutletProfileSettings;
  printers: PrinterStationItem[];
  rules: SystemRulesSettings;
}
