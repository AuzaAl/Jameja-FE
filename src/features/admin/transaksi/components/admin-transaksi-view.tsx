"use client";

import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { TransaksiTabSwitcher } from "./transaksi-tab-switcher";
import { TransaksiKpiCards } from "./transaksi-kpi-cards";
import { TransaksiFilterToolbar } from "./transaksi-filter-toolbar";
import { TransaksiTable } from "./transaksi-table";
import { SesiKasirView } from "./sesi-kasir-view";
import { TransaksiDetailModal } from "./transaksi-detail-modal";
import {
  INITIAL_ADMIN_TRANSACTIONS,
  INITIAL_TABLE_SESSIONS,
  INITIAL_CASHIER_SHIFTS,
} from "../data";
import type { AdminTransaction, AdminTableSession, TransactionFilterTab } from "../types";

export function AdminTransaksiView() {
  const searchParams = useSearchParams();
  const tabQuery = searchParams.get("tab");

  const [activeTab, setActiveTab] = useState<"transaksi" | "sesi">(
    tabQuery === "sesi" ? "sesi" : "transaksi",
  );
  const [transactions, setTransactions] = useState<AdminTransaction[]>(INITIAL_ADMIN_TRANSACTIONS);
  const [sessions] = useState<AdminTableSession[]>(INITIAL_TABLE_SESSIONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<TransactionFilterTab>("Semua");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTx, setSelectedTx] = useState<AdminTransaction | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const pageSize = 10;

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
    setTransactions((prev) =>
      prev.map((tx) =>
        tx.id === txId
          ? { ...tx, status: "Lunas", paymentMethod: "QRIS", paidAt: "Baru saja" }
          : tx,
      ),
    );
    showToast("Transaksi berhasil ditandai Lunas.");
  };

  const handlePrintReceipt = (tx: AdminTransaction) => {
    showToast(`Salinan struk ${tx.orderCode} dikirim ke printer kasir.`);
  };

  const handleInspectSession = (session: AdminTableSession) => {
    const relatedTx = transactions.find((t) => t.sessionCode === session.sessionCode);
    if (relatedTx) {
      setSelectedTx(relatedTx);
      setIsDetailOpen(true);
    } else {
      showToast(`Sesi ${session.sessionCode} (${session.tableCode}) sedang ${session.status}.`);
    }
  };

  const handleExportCsv = () => {
    showToast(`Ekspor ${filteredTransactions.length} data transaksi (.csv) dimulai.`);
  };

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden pr-3.5 pb-3.5">
        <AdminTopbar
          greeting="Transaksi & Sesi Operasional"
          userName="Ana R."
          userRole="Shift · Counter"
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
              shifts={INITIAL_CASHIER_SHIFTS}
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
