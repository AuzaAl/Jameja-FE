export interface ReportKpiItem {
  id: string;
  title: string;
  value: string;
  changeText: string;
  changePositive: boolean;
  subText: string;
  actionText: string;
}

export interface DailyRevenuePoint {
  date: string;
  amount: number;
  label: string;
  isPeak?: boolean;
}

export interface DailyVolumeBar {
  dayName: string;
  orderCount: number;
  isPeak?: boolean;
}

export interface CategoryDistributionItem {
  name: string;
  amountText: string;
  percentage: number;
  color: string;
  gradient?: string;
}

export interface TopMenuItem {
  rank: number;
  name: string;
  portions: number;
  revenue: number;
  marginPercent: number;
  image: string;
}

export interface PaymentChannelItem {
  name: string;
  amount: number;
  percentage: number;
  color: string;
  gradient?: string;
}
