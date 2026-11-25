"use client";

import { Wallet, CheckCircle2, Clock3, RotateCcw } from "lucide-react";
import { AnimatedCounter } from "@/components/shared/animated-counter";
import { StatKpiCard } from "@/components/shared/stat-kpi-card";
import { formatRupiah } from "../data";
import type { AdminTransaction, TransactionFilterTab } from "../types";

interface TransaksiKpiCardsProps {
  transactions: AdminTransaction[];
  onQuickFilter?: (filter: TransactionFilterTab) => void;
}

export function TransaksiKpiCards({ transactions, onQuickFilter }: TransaksiKpiCardsProps) {
  const paidOrders = transactions.filter((t) => t.status === "Lunas");
  const openOrders = transactions.filter((t) => t.status === "Open Bill");
  const voidRefundOrders = transactions.filter((t) => t.status === "Void" || t.status === "Refund");

  const totalRevenueRp = paidOrders.reduce((sum, t) => sum + t.totalRp, 0);
  const openBillRp = openOrders.reduce((sum, t) => sum + t.totalRp, 0);

  return (
    <div className="grid shrink-0 grid-cols-1 gap-3.5 select-none sm:grid-cols-2 lg:grid-cols-4">
      <button
        type="button"
        onClick={() => onQuickFilter?.("Semua")}
        className="text-left transition-transform active:scale-[0.99]"
      >
        <StatKpiCard
          label="Total Omzet Hari Ini"
          value={<AnimatedCounter value={formatRupiah(totalRevenueRp)} />}
          delta="+14.2%"
          deltaTone="positive"
          hint="Dari transaksi lunas · Hari ini"
          icon={<Wallet className="h-4 w-4" />}
          className="h-full rounded-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
        />
      </button>

      <button
        type="button"
        onClick={() => onQuickFilter?.("Lunas")}
        className="text-left transition-transform active:scale-[0.99]"
      >
        <StatKpiCard
          label="Transaksi Lunas"
          value={<AnimatedCounter value={paidOrders.length} />}
          delta="+8.5%"
          deltaTone="positive"
          hint="QRIS, Tunai, Debit & Transfer"
          icon={<CheckCircle2 className="h-4 w-4" />}
          className="h-full rounded-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
        />
      </button>

      <button
        type="button"
        onClick={() => onQuickFilter?.("Open Bill")}
        className="text-left transition-transform active:scale-[0.99]"
      >
        <StatKpiCard
          label="Open Bill Aktif"
          value={<AnimatedCounter value={openOrders.length} />}
          delta={formatRupiah(openBillRp)}
          deltaTone="neutral"
          hint="Tagihan meja berjalan"
          icon={<Clock3 className="h-4 w-4" />}
          className="h-full rounded-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
        />
      </button>

      <button
        type="button"
        onClick={() => onQuickFilter?.("Void")}
        className="text-left transition-transform active:scale-[0.99]"
      >
        <StatKpiCard
          label="Void & Refund"
          value={<AnimatedCounter value={voidRefundOrders.length} />}
          delta="Terotorisasi"
          deltaTone={voidRefundOrders.length > 0 ? "negative" : "neutral"}
          hint="Memerlukan PIN Supervisor"
          icon={<RotateCcw className="h-4 w-4" />}
          className="h-full rounded-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
        />
      </button>
    </div>
  );
}
