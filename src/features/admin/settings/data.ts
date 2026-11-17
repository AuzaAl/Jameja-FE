import type { AdminSettingsData } from "./types";

export const DEFAULT_SETTINGS_DATA: AdminSettingsData = {
  outletProfile: {
    namaRestoran: "JaMeja Restaurant & Bar · Senopati",
    alamatOutlet: "Jl. Senopati No. 42, Kebayoran Baru, Jakarta Selatan",
    kontakNIB: "+62 812-9876-5432 · NIB: 9120301928374",
    headerBannerWifi: "Selamat Datang · WiFi: JaMeja-Guest (key: jameja2026)",
    footerLinkReview: "https://g.page/jameja-senopati/review",
  },
  printers: [
    {
      id: "printer-1",
      name: "Printer Kasir Utama (Struk 80mm)",
      deviceModel: "Epson TM-T82X · USB Port COM1",
      status: "Online",
    },
    {
      id: "printer-2",
      name: "Kitchen Station Display / Printer (Makanan)",
      deviceModel: "Bixolon SRP-330 · LAN IP 192.168.1.150",
      status: "Online",
    },
    {
      id: "printer-3",
      name: "Bar Station Display / Printer (Minuman)",
      deviceModel: "Zjiang POS-5802 · Bluetooth Paired",
      status: "Online",
    },
  ],
  rules: {
    modeOpenTable: "Manual oleh Staff (Disarankan)",
    wajibInputModalAwal: true,
    blindCashCount: true,
  },
};
