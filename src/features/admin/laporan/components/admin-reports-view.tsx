"use client";

import { useState } from "react";
import { AdminSidebar } from "@/features/admin/components/admin-sidebar";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { ReportsKpiCards } from "./reports-kpi-cards";
import { ReportsToolbar } from "./reports-toolbar";
import { SalesTrendCard } from "./sales-trend-card";
import { ProductsAndPaymentsCard } from "./products-and-payments-card";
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

  const handleExport = () => {
    alert("Mengekspor laporan keuangan & analitik format .xlsx / .pdf...");
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      {/* Left Column: Admin Master Sidebar (Laporan active) */}
      <AdminSidebar activePath="/admin/laporan" variant="navigasi" />

      {/* Right Column: Main Content Column */}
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
    </div>
  );
}
