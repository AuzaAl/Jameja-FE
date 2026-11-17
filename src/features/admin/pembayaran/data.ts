import type { PembayaranSettingsData } from "./types";

export const DEFAULT_PEMBAYARAN_DATA: PembayaranSettingsData = {
  outletInfo: "Outlet aktif: Senopati #01 · Model Pay at End (1 Table Session = 1 Tagihan).",
  methods: [
    {
      id: "qris-dinamis",
      name: "QRIS Dinamis (Kasir & Self-Service QR)",
      description: "Otomatis menjadi PAID setelah callback resmi Payment Gateway",
      icon: "wallet",
      feeBadge: "MDR 0.7%",
      enabled: true,
    },
    {
      id: "tunai-cash",
      name: "Tunai / Cash (Kasir Counter)",
      description: "Pembayaran tunai langsung di kasir sebelum Close Table",
      icon: "dollar-sign",
      feeBadge: "0% Fee",
      enabled: true,
    },
    {
      id: "kartu-debit",
      name: "Kartu Debit (Mesin EDC Bank)",
      description: "Pembayaran kartu debit melalui terminal EDC kasir",
      icon: "credit-card",
      feeBadge: "MDR 0.15%",
      enabled: true,
    },
    {
      id: "kartu-kredit",
      name: "Kartu Kredit / Credit Card (EDC)",
      description: "Visa / Mastercard melalui terminal EDC kasir",
      icon: "credit-card",
      feeBadge: "MDR 1.8%",
      enabled: true,
    },
    {
      id: "e-wallet",
      name: "E-Wallet (GoPay, OVO, Dana, ShopeePay)",
      description: "Pembayaran dompet digital terintegrasi kasir POS",
      icon: "wallet",
      feeBadge: "MDR 1.5%",
      enabled: true,
    },
  ],
  taxRules: {
    pajakRestoranPB1: true,
    serviceCharge: true,
    bebanFeeMDR: "Ditanggung Restoran",
    modelTagihanSession: "Pay at End (Bayar Akhir)",
  },
  settlement: {
    bankName: "Bank Mandiri",
    accountNumber: "123-00-0987654-3",
    accountHolder: "PT JaMeja Kuliner Nusantara",
    status: "Terverifikasi",
    pencairanSchedule: "a/n PT JaMeja Kuliner Nusantara · Pencairan otomatis H+1 pukul 09:00 WIB",
  },
  gateway: {
    provider: "Midtrans",
    mode: "Production",
    serverKey: "midtrans_prod_live_••••8a2f",
    webhookUrl: "https://api.jameja.id/webhooks/qris",
    status: "Terhubung",
  },
};
