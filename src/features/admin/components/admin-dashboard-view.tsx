import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminTopbar } from "./admin-topbar";

const EarningOverviewCard = dynamic(
  () => import("./earning-overview-card").then((m) => m.EarningOverviewCard),
  { loading: () => <Skeleton className="h-[234px] flex-1 rounded-2xl bg-white/80" /> },
);

const SpendingOverviewCard = dynamic(
  () => import("./spending-overview-card").then((m) => m.SpendingOverviewCard),
  { loading: () => <Skeleton className="h-[234px] flex-1 rounded-2xl bg-white/80" /> },
);

const CashFlowBarChartCard = dynamic(
  () => import("./cash-flow-bar-chart-card").then((m) => m.CashFlowBarChartCard),
  { loading: () => <Skeleton className="h-[282px] w-full rounded-2xl bg-white/80" /> },
);

const FloorOccupancyMapCard = dynamic(
  () => import("./floor-occupancy-map-card").then((m) => m.FloorOccupancyMapCard),
  { loading: () => <Skeleton className="h-[320px] w-full rounded-2xl bg-white/80" /> },
);

const RecentTransactionsTableCard = dynamic(
  () => import("./recent-transactions-table-card").then((m) => m.RecentTransactionsTableCard),
  { loading: () => <Skeleton className="h-[360px] w-full rounded-2xl bg-white/80" /> },
);

export function AdminDashboardView() {
  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      {/* Main Content Column */}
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
