import type { AdminSettingsData } from "./types";

export const DEFAULT_SETTINGS_DATA: AdminSettingsData = {
  outletProfile: {
    namaRestoran: "",
    alamatOutlet: "",
    kontakNIB: "",
    headerBannerWifi: "Terima kasih telah berkunjung",
    wifiInfo: "",
    footerLinkReview: "Sampai jumpa kembali",
  },
  printers: [],
  rules: {
    modeOpenTable: "Manual oleh Staff (Disarankan)",
    wajibInputModalAwal: true,
    blindCashCount: true,
  },
};
