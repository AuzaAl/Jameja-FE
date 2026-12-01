"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { mapDiningTableDtoToAdminItem } from "@/features/admin/meja/api";
import {
  fetchCategoriesReport,
  fetchSalesReport,
  resolveReportRange,
} from "@/features/admin/reports/api";
import { useSession } from "@/features/auth/hooks";
import { fetchOrders, fetchPosTables } from "@/features/pos/api";
import { useOutletRealtime } from "@/features/pos/hooks/use-outlet-realtime";
import { queryKeys } from "@/lib/query-keys";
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
  const { user, currentOutlet } = useSession();
  useOutletRealtime({ outletId: currentOutlet?.id, listenTables: true, listenOrders: true });

  const monthRange = useMemo(() => resolveReportRange("Bulan Ini"), []);
  const yearRange = useMemo(() => resolveReportRange("Tahun Ini"), []);
  const prevMonthRange = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth(), 0);
    const fmt = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return { from: fmt(start), to: fmt(end) };
  }, []);

  const monthlySalesQuery = useQuery({
    queryKey: queryKeys.reports.sales({ scope: "dash-month", outletId: currentOutlet?.id }),
    queryFn: () => fetchSalesReport({ from: monthRange.from, to: monthRange.to, period: "daily" }),
    enabled: Boolean(currentOutlet?.id),
  });

  const yearlySalesQuery = useQuery({
    queryKey: queryKeys.reports.sales({ scope: "dash-year", outletId: currentOutlet?.id }),
    queryFn: () => fetchSalesReport({ from: yearRange.from, to: yearRange.to, period: "monthly" }),
    enabled: Boolean(currentOutlet?.id),
  });

  const categoriesQuery = useQuery({
    queryKey: queryKeys.reports.sales({ scope: "dash-cat", outletId: currentOutlet?.id }),
    queryFn: () => fetchCategoriesReport({ from: monthRange.from, to: monthRange.to }),
    enabled: Boolean(currentOutlet?.id),
  });

  const prevCategoriesQuery = useQuery({
    queryKey: queryKeys.reports.sales({ scope: "dash-cat-prev", outletId: currentOutlet?.id }),
    queryFn: () => fetchCategoriesReport(prevMonthRange),
    enabled: Boolean(currentOutlet?.id),
  });

  const tablesQuery = useQuery({
    queryKey: [...queryKeys.tables.all, "admin-dash", currentOutlet?.id],
    queryFn: fetchPosTables,
    enabled: Boolean(currentOutlet?.id),
  });

  const ordersQuery = useQuery({
    queryKey: queryKeys.orders.list({ scope: "admin-dash", outletId: currentOutlet?.id }),
    queryFn: () => fetchOrders({ per_page: 10 }),
    enabled: Boolean(currentOutlet?.id),
  });

  const mappedTables = useMemo(
    () => (tablesQuery.data ?? []).map((dto, idx) => mapDiningTableDtoToAdminItem(dto, idx)),
    [tablesQuery.data],
  );

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      {/* Main Content Column */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4]">
        {/* Topbar Header (68px) */}
        <AdminTopbar userName={user?.name} userRole={user?.role} />

        {/* Dashboard Well / Content Scroll Area */}
        <div className="flex flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
          <main className="flex flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
            {/* Row 1: Earning Overview + Spending Overview */}
            <div className="flex flex-col items-stretch gap-4 lg:flex-row">
              <EarningOverviewCard
                monthlyReport={monthlySalesQuery.data}
                yearlyReport={yearlySalesQuery.data}
              />
              <SpendingOverviewCard
                categories={categoriesQuery.data?.categories}
                lastMonthCategories={prevCategoriesQuery.data?.categories}
              />
            </div>

            {/* Stack: Sales Velocity + Floor 1 Occupancy Map + Recent POS Orders */}
            <div className="flex flex-col gap-4">
              <CashFlowBarChartCard yearlyReport={yearlySalesQuery.data} />
              <FloorOccupancyMapCard tables={mappedTables} />
              <RecentTransactionsTableCard orders={ordersQuery.data} />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
