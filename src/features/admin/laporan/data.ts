import type {
  ReportKpiItem,
  DailyRevenuePoint,
  DailyVolumeBar,
  CategoryDistributionItem,
  TopMenuItem,
  PaymentChannelItem,
} from "./types";

export const REPORT_KPIS: ReportKpiItem[] = [
  {
    id: "kpi-gross-revenue",
    title: "Pendapatan Kotor",
    value: "Rp 84.520.000",
    changeText: "▲ +12.4%",
    changePositive: true,
    subText: "bln lalu",
    actionText: "Audit ↗",
  },
  {
    id: "kpi-total-transactions",
    title: "Total Transaksi",
    value: "1.482",
    changeText: "▲ +8.1%",
    changePositive: true,
    subText: "135/hari",
    actionText: "Pesanan ↗",
  },
  {
    id: "kpi-aov",
    title: "Rata-rata Order (AOV)",
    value: "Rp 57.030",
    changeText: "▲ +4.2%",
    changePositive: true,
    subText: "Target 55k",
    actionText: "Detail ↗",
  },
  {
    id: "kpi-net-profit",
    title: "Laba Bersih & Margin",
    value: "Rp 54.210.000",
    changeText: "▲ 64.1%",
    changePositive: true,
    subText: "Sehat",
    actionText: "Detail ↗",
  },
];

export const DAILY_REVENUE_POINTS: DailyRevenuePoint[] = [
  { date: "01 Nov", amount: 4800000, label: "01 Nov" },
  { date: "03 Nov", amount: 6200000, label: "03 Nov" },
  { date: "05 Nov", amount: 9800000, label: "05 Nov" },
  { date: "07 Nov", amount: 8400000, label: "07 Nov" },
  { date: "08 Nov", amount: 13200000, label: "08 Nov", isPeak: true },
  { date: "10 Nov", amount: 8900000, label: "10 Nov" },
  { date: "11 Nov", amount: 11500000, label: "11 Nov" },
];

export const DAILY_VOLUME_BARS: DailyVolumeBar[] = [
  { dayName: "Min", orderCount: 120 },
  { dayName: "Sen", orderCount: 160 },
  { dayName: "Sel", orderCount: 95 },
  { dayName: "Rab", orderCount: 130 },
  { dayName: "Kam", orderCount: 145 },
  { dayName: "Jum", orderCount: 175 },
  { dayName: "Sab", orderCount: 190 },
  { dayName: "Min", orderCount: 240, isPeak: true },
  { dayName: "Sen", orderCount: 165 },
  { dayName: "Sel", orderCount: 110 },
  { dayName: "Rab", orderCount: 150 },
];

export const CATEGORY_DISTRIBUTION: CategoryDistributionItem[] = [
  {
    name: "Mains (Curries)",
    amountText: "Rp 46,5 Jt (55%)",
    percentage: 55,
    color: "#1D4ED8",
    gradient: "linear-gradient(180deg, #1D4ED8 0%, #3B82F6 100%)",
  },
  {
    name: "Breads & Rice",
    amountText: "Rp 21,1 Jt (25%)",
    percentage: 25,
    color: "#3B82F6",
    gradient: "linear-gradient(180deg, #3B82F6 0%, #60A5FA 100%)",
  },
  {
    name: "Beverages",
    amountText: "Rp 16,9 Jt (20%)",
    percentage: 20,
    color: "#60A5FA",
    gradient: "linear-gradient(180deg, #60A5FA 0%, #93C5FD 100%)",
  },
];

export const TOP_5_BESTSELLERS: TopMenuItem[] = [
  {
    rank: 1,
    name: "Butter Chicken Curry Bowl",
    portions: 342,
    revenue: 18810000,
    marginPercent: 56.4,
    image: "/images/dishes/admin-butter-chicken.png",
  },
  {
    rank: 2,
    name: "Tandoori Chicken Skillet",
    portions: 290,
    revenue: 16820000,
    marginPercent: 56.9,
    image: "/images/dishes/admin-tandoori-chicken.png",
  },
  {
    rank: 3,
    name: "Chicken Tikka Grill Skewers",
    portions: 245,
    revenue: 11760000,
    marginPercent: 54.2,
    image: "/images/dishes/admin-chicken-tikka.png",
  },
  {
    rank: 4,
    name: "Garlic Naan with Butter",
    portions: 520,
    revenue: 11440000,
    marginPercent: 70.5,
    image: "/images/dishes/admin-garlic-naan.png",
  },
  {
    rank: 5,
    name: "Mango Lassi Signature Glass",
    portions: 380,
    revenue: 9880000,
    marginPercent: 69.2,
    image: "/images/dishes/admin-mango-lassi.png",
  },
];

export const PAYMENT_CHANNELS: PaymentChannelItem[] = [
  {
    name: "QRIS Dinamis",
    amount: 49021600,
    percentage: 58,
    color: "#1D4ED8",
    gradient: "linear-gradient(180deg, #1D4ED8 0%, #3B82F6 100%)",
  },
  {
    name: "Mesin EDC / Kartu",
    amount: 18594400,
    percentage: 22,
    color: "#3B82F6",
    gradient: "linear-gradient(180deg, #3B82F6 0%, #60A5FA 100%)",
  },
  {
    name: "Tunai / Kasir",
    amount: 16904000,
    percentage: 20,
    color: "#60A5FA",
    gradient: "linear-gradient(180deg, #60A5FA 0%, #93C5FD 100%)",
  },
];
