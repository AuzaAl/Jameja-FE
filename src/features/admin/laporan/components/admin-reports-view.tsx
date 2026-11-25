"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { ReportsKpiCards } from "./reports-kpi-cards";
import { ReportsToolbar } from "./reports-toolbar";

const SalesTrendCard = dynamic(() => import("./sales-trend-card").then((m) => m.SalesTrendCard), {
  loading: () => <Skeleton className="h-[580px] w-full rounded-[16px] bg-white/80" />,
});

const ProductsAndPaymentsCard = dynamic(
  () => import("./products-and-payments-card").then((m) => m.ProductsAndPaymentsCard),
  { loading: () => <Skeleton className="h-[640px] w-full rounded-[16px] bg-white/80" /> },
);

const ExportLaporanModal = dynamic(
  () => import("./export-laporan-modal").then((m) => m.ExportLaporanModal),
  { ssr: false },
);
import {
  REPORT_KPIS,
  DAILY_REVENUE_POINTS,
  DAILY_VOLUME_BARS,
  CATEGORY_DISTRIBUTION,
  TOP_5_BESTSELLERS,
  PAYMENT_CHANNELS,
} from "../data";

export function AdminReportsView() {
  const [selectedPeriod, setSelectedPeriod] = useState("Bulan Ini");
  const [dateRange, setDateRange] = useState("1 Nov - 11 Nov 2026");
  const [selectedOutlet, setSelectedOutlet] = useState("Semua Outlet");
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const handleExport = () => {
    setIsExportModalOpen(true);
  };

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      {/* Main Content Column */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4]">
        {/* Topbar Header */}
        <AdminTopbar greeting="Laporan Keuangan & Analitik Outlet" userRole="Shift · Kasir" />

        {/* Dashboard Well / Content Scroll Area */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
          <main className="flex min-h-0 flex-1 scrollbar-thin flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
            {/* Row 1 · 4 KPI Metric Cards */}
            <ReportsKpiCards items={REPORT_KPIS} />

            {/* Row 2 · Filter Toolbar */}
            <ReportsToolbar
              selectedPeriod={selectedPeriod}
              onPeriodChange={setSelectedPeriod}
              dateRange={dateRange}
              onDateRangeChange={setDateRange}
              selectedOutlet={selectedOutlet}
              onOutletChange={setSelectedOutlet}
              onExport={handleExport}
            />

            {/* Row 3 · Tren Penjualan & Margin HPP Card */}
            <SalesTrendCard
              revenuePoints={DAILY_REVENUE_POINTS}
              volumeBars={DAILY_VOLUME_BARS}
              categoryDistribution={CATEGORY_DISTRIBUTION}
            />

            {/* Row 4 · Produk & Saluran Pembayaran Card */}
            <ProductsAndPaymentsCard
              topMenus={TOP_5_BESTSELLERS}
              paymentChannels={PAYMENT_CHANNELS}
            />
          </main>
        </div>
      </div>

      {isExportModalOpen && (
        <ExportLaporanModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          period={selectedPeriod}
          dateRange={dateRange}
          outlet={selectedOutlet}
          reportData={{
            kpis: REPORT_KPIS,
            dailyRevenue: DAILY_REVENUE_POINTS,
            categories: CATEGORY_DISTRIBUTION,
            topMenus: TOP_5_BESTSELLERS,
            paymentChannels: PAYMENT_CHANNELS,
          }}
        />
      )}
    </div>
  );
}
