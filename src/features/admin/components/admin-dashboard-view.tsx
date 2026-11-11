"use client";

import { AdminSidebar } from "./admin-sidebar";
import { AdminTopbar } from "./admin-topbar";
import { EarningOverviewCard } from "./earning-overview-card";
import { SpendingOverviewCard } from "./spending-overview-card";
import { CashFlowBarChartCard } from "./cash-flow-bar-chart-card";
import { FloorOccupancyMapCard } from "./floor-occupancy-map-card";
import { RecentTransactionsTableCard } from "./recent-transactions-table-card";

export function AdminDashboardView() {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      {/* Left Column: Admin Master Sidebar */}
      <AdminSidebar activePath="/admin" />

      {/* Right Column: Main Content Column */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4]">
        {/* Topbar Header (68px) */}
        <AdminTopbar />

        {/* Dashboard Well / Content Scroll Area */}
        <div className="flex flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
          <main className="flex flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
            {/* Row 1: Earning Overview + Spending Overview */}
            <div className="flex flex-col items-stretch gap-4 lg:flex-row">
              <EarningOverviewCard />
              <SpendingOverviewCard />
            </div>

            {/* Stack: Sales Velocity + Floor 1 Occupancy Map + Recent POS Orders */}
            <div className="flex flex-col gap-4">
              <CashFlowBarChartCard />
              <FloorOccupancyMapCard />
              <RecentTransactionsTableCard />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
