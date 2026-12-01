"use client";

import { useMemo, useState } from "react";
import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import {
  downloadReportExport,
  mapOrdersToAdminTransactions,
  mapShiftsToCashierRecords,
  mapTableSummariesToAdminSessions,
} from "@/features/admin/reports/api";
import { useSession } from "@/features/auth/hooks";
import { fetchOrders, fetchPosTables, fetchTableSummary } from "@/features/pos/api";
import { shiftService } from "@/features/shifts/api";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { printOrderReceipt } from "@/lib/thermal-print";
import { TransaksiTabSwitcher } from "./transaksi-tab-switcher";
import { TransaksiKpiCards } from "./transaksi-kpi-cards";
import { TransaksiFilterToolbar } from "./transaksi-filter-toolbar";
import { TransaksiTable } from "./transaksi-table";
import { SesiKasirView } from "./sesi-kasir-view";
import { TransaksiDetailModal } from "./transaksi-detail-modal";
import type { AdminTableSession, AdminTransaction, TransactionFilterTab } from "../types";

export function AdminTransaksiView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabQuery = searchParams.get("tab");
  const { user, currentOutlet } = useSession();

  const [activeTab, setActiveTab] = useState<"transaksi" | "sesi">(
    tabQuery === "sesi" ? "sesi" : "transaksi",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<TransactionFilterTab>("Semua");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTx, setSelectedTx] = useState<AdminTransaction | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const pageSize = 10;

  const ordersQuery = useQuery({
    queryKey: queryKeys.orders.list({ scope: "admin-transaksi", outletId: currentOutlet?.id }),
    queryFn: () => fetchOrders({ per_page: 50 }),
    enabled: Boolean(currentOutlet?.id),
  });

  const shiftsQuery = useQuery({
    queryKey: queryKeys.shifts.list({ outletId: currentOutlet?.id }),
    queryFn: () => shiftService.list({ per_page: 20 }),
    enabled: Boolean(currentOutlet?.id),
  });

  const tableSummariesQuery = useQuery({
    queryKey: [...queryKeys.tables.all, "admin-sessions", currentOutlet?.id],
    queryFn: async () => {
      const tables = await fetchPosTables();
      const occupied = tables.filter((t) => t.status !== "available");
      return Promise.all(occupied.map((table) => fetchTableSummary(table.id)));
    },
    enabled: Boolean(currentOutlet?.id),
  });

  const transactions = useMemo(
    () => mapOrdersToAdminTransactions(ordersQuery.data ?? []),
    [ordersQuery.data],
  );
  const sessions = useMemo(
    () => mapTableSummariesToAdminSessions(tableSummariesQuery.data ?? []),
    [tableSummariesQuery.data],
  );
  const shifts = useMemo(
    () => mapShiftsToCashierRecords(shiftsQuery.data ?? []),
    [shiftsQuery.data],
  );

  const showToast = (msg: string) => {
    toast.success(msg);
  };

  const counts = useMemo(
    () => ({
      all: transactions.length,
      lunas: transactions.filter((t) => t.status === "Lunas").length,
      openBill: transactions.filter((t) => t.status === "Open Bill").length,
      void: transactions.filter((t) => t.status === "Void").length,
      refund: transactions.filter((t) => t.status === "Refund").length,
    }),
    [transactions],
  );

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (selectedFilter !== "Semua" && tx.status !== selectedFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return (
          tx.orderCode.toLowerCase().includes(q) ||
          tx.sessionCode.toLowerCase().includes(q) ||
          tx.tableCode.toLowerCase().includes(q) ||
          tx.guestName.toLowerCase().includes(q) ||
          tx.staffName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [transactions, selectedFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTransactions.slice(start, start + pageSize);
  }, [filteredTransactions, currentPage]);

  const handleSelectTransaction = (tx: AdminTransaction) => {
    setSelectedTx(tx);
    setIsDetailOpen(true);
  };

  const handleMarkPaid = (txId: string) => {
    setIsDetailOpen(false);
    router.push(`/pos/bayar?orderId=${encodeURIComponent(txId)}` as Route);
  };

  const handlePrintReceipt = async (tx: AdminTransaction) => {
    try {
      const res = await printOrderReceipt(tx.id);
      showToast(
        res.dispatched
          ? `Salinan struk ${tx.orderCode} dikirim ke Print Agent.`
          : `Preview cetak struk ${tx.orderCode} (${tx.tableCode}) dibuka.`,
      );
    } catch (error) {
      toast.error(toApiError(error).message);
    }
  };

  const handleInspectSession = (session: AdminTableSession) => {
    const relatedTx = transactions.find(
      (t) => t.orderCode === session.sessionCode || t.tableCode === session.tableCode,
    );
    if (relatedTx) {
      setSelectedTx(relatedTx);
      setIsDetailOpen(true);
    } else {
      showToast(`Sesi ${session.sessionCode} (${session.tableCode}) sedang ${session.status}.`);
    }
  };

  const handleExportCsv = async () => {
    try {
      const fileName = await downloadReportExport("sales", { period: "daily" }, "csv");
      showToast(`Laporan transaksi (${fileName}) berhasil diunduh.`);
    } catch (error) {
      toast.error(toApiError(error).message);
    }
  };

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden pr-3.5 pb-3.5">
        <AdminTopbar
          greeting="Transaksi & Sesi Operasional"
          userName={user?.name}
          userRole={user?.role}
        />

        <main className="border-specular-neutral relative flex min-h-0 flex-1 flex-col gap-4 overflow-hidden rounded-[16px] bg-[#F8F8FA] p-4 lg:p-5">
          <TransaksiTabSwitcher
            activeTab={activeTab}
            onTabChange={(tab) => {
              setActiveTab(tab);
              setCurrentPage(1);
            }}
            transaksiCount={transactions.length}
            sesiCount={sessions.length}
            onExportCsv={handleExportCsv}
          />

          <TransaksiKpiCards
            transactions={transactions}
            onQuickFilter={(filter) => {
              setActiveTab("transaksi");
              setSelectedFilter(filter);
              setCurrentPage(1);
            }}
          />

          {activeTab === "transaksi" ? (
            <div className="border-specular-neutral flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs">
              <TransaksiFilterToolbar
                searchQuery={searchQuery}
                onSearchChange={(q) => {
                  setSearchQuery(q);
                  setCurrentPage(1);
                }}
                selectedFilter={selectedFilter}
                onFilterChange={(f) => {
                  setSelectedFilter(f);
                  setCurrentPage(1);
                }}
                counts={counts}
              />

              <TransaksiTable
                transactions={paginatedTransactions}
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredTransactions.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onSelectTransaction={handleSelectTransaction}
              />
            </div>
          ) : (
            <SesiKasirView
              sessions={sessions}
              shifts={shifts}
              onInspectSession={handleInspectSession}
            />
          )}
        </main>
      </div>

      <TransaksiDetailModal
        transaction={selectedTx}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onMarkPaid={handleMarkPaid}
        onPrintReceipt={handlePrintReceipt}
      />
    </div>
  );
}
