"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Printer, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { buildReportPdfHtml, exportReportToPdf, type ReportExportPayload } from "../export-utils";
import {
  downloadReportExport,
  fetchCategoriesReport,
  fetchPaymentMethodsReport,
  fetchSalesReport,
  fetchTopMenusReport,
  mapCategoriesReport,
  mapPaymentMethodsReport,
  mapSalesReportToKpis,
  mapSalesSeriesToTrend,
  mapTopMenusReport,
  resolveReportRange,
} from "@/features/admin/reports/api";
import { useSession } from "@/features/auth/hooks";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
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

export function AdminReportsView() {
  const { user, currentOutlet } = useSession();
  const [selectedPeriod, setSelectedPeriod] = useState("Bulan Ini");
  const [customRange, setCustomRange] = useState<string | null>(null);
  const [selectedOutletOverride, setSelectedOutletOverride] = useState<string | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [pdfPreviewPayload, setPdfPreviewPayload] = useState<ReportExportPayload | null>(null);

  const range = useMemo(() => resolveReportRange(selectedPeriod), [selectedPeriod]);
  const dateRange = customRange ?? range.label;
  const selectedOutlet = selectedOutletOverride ?? currentOutlet?.name ?? "Outlet Aktif";

  const queryParams = useMemo(
    () => ({ from: range.from, to: range.to, period: range.period }),
    [range.from, range.period, range.to],
  );

  const salesQuery = useQuery({
    queryKey: queryKeys.reports.sales({
      kind: "sales",
      outletId: currentOutlet?.id,
      ...queryParams,
    }),
    queryFn: () => fetchSalesReport(queryParams),
    enabled: Boolean(currentOutlet?.id),
  });

  const menusQuery = useQuery({
    queryKey: queryKeys.reports.sales({
      kind: "menus",
      outletId: currentOutlet?.id,
      from: range.from,
      to: range.to,
    }),
    queryFn: () => fetchTopMenusReport({ from: range.from, to: range.to, limit: 5 }),
    enabled: Boolean(currentOutlet?.id),
  });

  const categoriesQuery = useQuery({
    queryKey: queryKeys.reports.sales({
      kind: "categories",
      outletId: currentOutlet?.id,
      from: range.from,
      to: range.to,
    }),
    queryFn: () => fetchCategoriesReport({ from: range.from, to: range.to }),
    enabled: Boolean(currentOutlet?.id),
  });

  const paymentsQuery = useQuery({
    queryKey: queryKeys.reports.sales({
      kind: "payments",
      outletId: currentOutlet?.id,
      from: range.from,
      to: range.to,
    }),
    queryFn: () => fetchPaymentMethodsReport({ from: range.from, to: range.to }),
    enabled: Boolean(currentOutlet?.id),
  });

  const kpis = useMemo(
    () => (salesQuery.data ? mapSalesReportToKpis(salesQuery.data) : []),
    [salesQuery.data],
  );

  const trend = useMemo(
    () =>
      salesQuery.data
        ? mapSalesSeriesToTrend(salesQuery.data)
        : { revenuePoints: [], volumeBars: [] },
    [salesQuery.data],
  );

  const categoryDistribution = useMemo(
    () => mapCategoriesReport(categoriesQuery.data?.categories ?? []),
    [categoriesQuery.data],
  );

  const topMenus = useMemo(
    () => mapTopMenusReport(menusQuery.data?.menus ?? []),
    [menusQuery.data],
  );

  const paymentChannels = useMemo(
    () => mapPaymentMethodsReport(paymentsQuery.data?.methods ?? []),
    [paymentsQuery.data],
  );

  const totalRevenueText = salesQuery.data
    ? `Rp ${Math.round(salesQuery.data.summary.net_sales).toLocaleString("id-ID")}`
    : "Rp 0";
  const revenueChangeText = salesQuery.data
    ? `${salesQuery.data.summary.total_orders} Order`
    : "0 Order";

  const handleBackendExport = async (format: "csv" | "xlsx") => {
    try {
      return await downloadReportExport("sales", queryParams, format);
    } catch (error) {
      toast.error(toApiError(error).message);
      throw error;
    }
  };

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      {/* Main Content Column */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4]">
        {/* Topbar Header */}
        <AdminTopbar
          greeting="Laporan Keuangan & Analitik Outlet"
          userName={user?.name}
          userRole={user?.role}
        />

        {/* Dashboard Well / Content Scroll Area */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
          <main className="flex min-h-0 flex-1 scrollbar-thin flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
            {/* Row 1 · 4 KPI Metric Cards */}
            {salesQuery.isLoading ? (
              <div className="grid shrink-0 grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-[116px] w-full rounded-[16px] bg-white/80" />
                ))}
              </div>
            ) : (
              <ReportsKpiCards items={kpis} />
            )}

            {/* Row 2 · Filter Toolbar */}
            <ReportsToolbar
              selectedPeriod={selectedPeriod}
              onPeriodChange={(next) => {
                setSelectedPeriod(next);
                setCustomRange(null);
              }}
              dateRange={dateRange}
              onDateRangeChange={setCustomRange}
              selectedOutlet={selectedOutlet}
              onOutletChange={setSelectedOutletOverride}
              onExport={() => setIsExportModalOpen(true)}
            />

            {/* Row 3 · Tren Penjualan & Margin HPP Card */}
            <SalesTrendCard
              revenuePoints={trend.revenuePoints}
              volumeBars={trend.volumeBars}
              categoryDistribution={categoryDistribution}
              dateRangeLabel={dateRange}
              totalRevenueText={totalRevenueText}
              revenueChangeText={revenueChangeText}
            />

            {/* Row 4 · Produk & Saluran Pembayaran Card */}
            <ProductsAndPaymentsCard
              topMenus={topMenus}
              paymentChannels={paymentChannels}
              totalRevenueText={totalRevenueText}
              revenueChangeText={revenueChangeText}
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
            kpis,
            dailyRevenue: trend.revenuePoints,
            categories: categoryDistribution,
            topMenus,
            paymentChannels,
          }}
          onBackendExport={handleBackendExport}
          onOpenPdfPreview={(payload) => setPdfPreviewPayload(payload)}
        />
      )}

      {pdfPreviewPayload && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Preview Dokumen Laporan PDF"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[4px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPdfPreviewPayload(null);
          }}
        >
          <div className="border-specular-neutral flex h-[min(86dvh,780px)] w-full max-w-[820px] flex-col overflow-hidden rounded-[16px] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3.5">
              <div>
                <h2 className="text-[15px] font-semibold text-[#09090B]">
                  Preview Cetak &amp; Arsip Laporan (.PDF)
                </h2>
                <p className="text-xs text-[#71717A]">
                  {pdfPreviewPayload.period} ({pdfPreviewPayload.dateRange}) ·{" "}
                  {pdfPreviewPayload.outlet}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPdfPreviewPayload(null)}
                aria-label="Tutup preview laporan PDF"
                className="flex size-8 cursor-pointer items-center justify-center rounded-[8px] border border-zinc-200 text-zinc-600 transition hover:bg-zinc-50"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 bg-[#F5F6F8] p-4">
              <iframe
                title="Preview Laporan PDF"
                srcDoc={buildReportPdfHtml(pdfPreviewPayload)}
                className="h-full w-full rounded-[10px] border border-zinc-200 bg-white shadow-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-zinc-200 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setPdfPreviewPayload(null)}
                className="h-10 cursor-pointer rounded-[10px] border border-zinc-200 px-4 text-[13px] font-semibold text-[#09090B] transition hover:bg-zinc-50"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => exportReportToPdf(pdfPreviewPayload)}
                className="border-specular-primary flex h-10 cursor-pointer items-center gap-1.5 rounded-[10px] bg-[#09090B] px-4 text-[13px] font-semibold text-white transition hover:bg-zinc-800"
              >
                <Printer className="size-4" />
                <span>Cetak / Simpan PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
