"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Bell,
  Check,
  ChefHat,
  Clock,
  Coffee,
  ShieldCheck,
  Store,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { toastAction } from "@/lib/toast-action";
import { AnimatedCounter } from "@/components/shared/animated-counter";
import { StatKpiCard } from "@/components/shared/stat-kpi-card";
import { AdminSidebar } from "@/features/admin/components/admin-sidebar";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { fetchSensitiveActionsAuditLog } from "@/features/admin/reports/api";
import { authService } from "@/features/auth/api";
import { useSession } from "@/features/auth/hooks";
import {
  fetchOrders,
  fetchPosTables,
  fetchServiceRequests,
  forceCloseTableSession,
  updateServiceRequestStatus,
} from "@/features/pos/api";
import { useOutletRealtime } from "@/features/pos/hooks/use-outlet-realtime";
import { shiftService } from "@/features/shifts/api";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";

type ExceptionType = "void" | "discount" | "force_close" | "refund" | "service";
type ExceptionStatus = "pending" | "approved" | "rejected";

interface ExceptionRequest {
  id: string;
  orderNumber: string;
  tableId?: number;
  serviceRequestId?: number;
  tableCode: string;
  type: ExceptionType;
  reason: string;
  requestedBy: string;
  requestedAt: string;
  amountIdr: number;
  status: ExceptionStatus;
}

interface TableMonitorItem {
  code: string;
  area: string;
  guests: number;
  status: "calling" | "billed" | "occupied" | "ready";
  duration: string;
  note?: string;
}

const EXCEPTION_LABELS: Record<ExceptionType, string> = {
  void: "Void Item / Order",
  discount: "Diskon Manual",
  force_close: "Tutup Meja Paksa",
  refund: "Refund Pembayaran",
  service: "Permintaan Layanan",
};

const TABLE_STATUS_STYLE: Record<
  TableMonitorItem["status"],
  { label: string; badgeClass: string }
> = {
  calling: {
    label: "Panggil Waiter",
    badgeClass: "bg-[#FFE4E6] text-[#9F1239]",
  },
  billed: {
    label: "Minta Bill",
    badgeClass: "bg-[#FFEDD5] text-[#9A3412]",
  },
  occupied: {
    label: "Terisi",
    badgeClass: "bg-[#FEF3C7] text-[#92400E]",
  },
  ready: {
    label: "Siap Antar",
    badgeClass: "bg-[#ECFDF5] text-[#065F46]",
  },
};

function formatIdr(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatTimeAgo(iso: string | null | undefined, nowTs: number): string {
  if (!iso) return "Baru saja";
  const mins = Math.max(1, Math.round((nowTs - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins} menit lalu`;
  const hrs = Math.round(mins / 60);
  return `${hrs} jam lalu`;
}

export function SupervisorDashboardView() {
  const queryClient = useQueryClient();
  const { user, currentOutlet, permissions } = useSession();
  const canViewAudit = permissions.includes("audit.view") || user?.role === "admin";

  useOutletRealtime({
    outletId: currentOutlet?.id,
    listenTables: true,
    listenOrders: true,
    listenCashier: true,
  });

  const [filterStatus, setFilterStatus] = useState<"all" | ExceptionStatus>("pending");
  const [activeMonitorTab, setActiveMonitorTab] = useState<"tables" | "stations" | "shift">(
    "tables",
  );
  const [authorizingId, setAuthorizingId] = useState<string | null>(null);
  const [pinValue, setPinValue] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [nowTs, setNowTs] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowTs(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const tablesQuery = useQuery({
    queryKey: [...queryKeys.tables.all, "supervisor", currentOutlet?.id],
    queryFn: fetchPosTables,
    enabled: Boolean(currentOutlet?.id),
  });

  const activeOrdersQuery = useQuery({
    queryKey: queryKeys.orders.list({ scope: "supervisor-active", outletId: currentOutlet?.id }),
    queryFn: () => fetchOrders({ active: true, per_page: 50 }),
    enabled: Boolean(currentOutlet?.id),
  });

  const serviceRequestsQuery = useQuery({
    queryKey: queryKeys.customerRequests.list({ status: "pending" }),
    queryFn: () => fetchServiceRequests({ status: "pending" }),
    enabled: Boolean(currentOutlet?.id),
  });

  const auditQuery = useQuery({
    queryKey: ["audit", "sensitive-actions", currentOutlet?.id],
    queryFn: () => fetchSensitiveActionsAuditLog({ per_page: 20 }),
    enabled: Boolean(currentOutlet?.id) && canViewAudit,
  });

  const activeShiftQuery = useQuery({
    queryKey: queryKeys.shifts.active(),
    queryFn: () => shiftService.active(),
    enabled: Boolean(currentOutlet?.id),
  });

  const shiftReportQuery = useQuery({
    queryKey: queryKeys.shifts.detail(activeShiftQuery.data?.id ?? "none"),
    queryFn: () => shiftService.report(activeShiftQuery.data!.id),
    enabled: Boolean(activeShiftQuery.data?.id),
  });

  const tables = useMemo(() => tablesQuery.data ?? [], [tablesQuery.data]);
  const activeOrders = useMemo(() => activeOrdersQuery.data ?? [], [activeOrdersQuery.data]);
  const serviceRequests = useMemo(
    () => serviceRequestsQuery.data ?? [],
    [serviceRequestsQuery.data],
  );

  const exceptions = useMemo<ExceptionRequest[]>(() => {
    const pendingItems: ExceptionRequest[] = serviceRequests.map((req) => ({
      id: `sr-${req.id}`,
      orderNumber: req.session?.code ?? `#SR-${req.id}`,
      tableId: req.table?.id,
      serviceRequestId: req.id,
      tableCode: req.table?.code ?? "-",
      type: req.type === "request_bill" ? "force_close" : "service",
      reason:
        req.notes?.trim() ||
        (req.type === "request_bill"
          ? "Tamu mengajukan bill kasir (siap diselesaikan atau tutup meja paksa dengan PIN)"
          : "Panggilan waiter aktif dari meja"),
      requestedBy: req.table ? `Meja ${req.table.code}` : "Pelanggan",
      requestedAt: formatTimeAgo(req.created_at, nowTs),
      amountIdr: Number(req.session?.total_amount ?? 0),
      status: "pending",
    }));

    const auditItems: ExceptionRequest[] = (auditQuery.data ?? []).map((log) => {
      const typeLower = (log.action_type ?? "").toLowerCase();
      const mappedType: ExceptionType = typeLower.includes("void")
        ? "void"
        : typeLower.includes("discount")
          ? "discount"
          : typeLower.includes("refund")
            ? "refund"
            : "force_close";
      const props = log.properties ?? {};
      return {
        id: `audit-${log.id}`,
        orderNumber: String(props.order_code ?? `#${log.subject_id ?? log.id}`),
        tableCode: String(props.table_code ?? "-"),
        type: mappedType,
        reason: log.description || String(props.reason ?? log.action_type),
        requestedBy: log.causer?.name ?? "Supervisor",
        requestedAt: formatTimeAgo(log.created_at, nowTs),
        amountIdr: Number(props.amount ?? props.discount_amount ?? 0),
        status: "approved",
      };
    });

    return [...pendingItems, ...auditItems];
  }, [auditQuery.data, nowTs, serviceRequests]);

  const tableMonitor = useMemo<TableMonitorItem[]>(() => {
    const orderByTableId = new Map(
      activeOrders.filter((o) => o.dining_table_id != null).map((o) => [o.dining_table_id!, o]),
    );
    const reqByTableId = new Map(
      serviceRequests.filter((r) => r.table?.id != null).map((r) => [r.table!.id, r]),
    );

    return tables
      .filter((t) => t.status !== "available" || reqByTableId.has(t.id))
      .map((t) => {
        const order = orderByTableId.get(t.id);
        const req = reqByTableId.get(t.id);
        const status: TableMonitorItem["status"] =
          req?.type === "call_waiter"
            ? "calling"
            : req?.type === "request_bill" || t.status === "billing"
              ? "billed"
              : order?.status === "ready"
                ? "ready"
                : "occupied";

        const startedAt = order?.created_at ?? req?.created_at;
        const mins = startedAt
          ? Math.max(1, Math.round((nowTs - new Date(startedAt).getTime()) / 60000))
          : 1;

        return {
          code: t.code,
          area: t.area?.name ?? "Main Hall",
          guests: t.capacity,
          status,
          duration: `${mins} mnt`,
          note: req?.notes ?? order?.notes ?? (order ? `Order ${order.code}` : undefined),
        };
      });
  }, [activeOrders, nowTs, serviceRequests, tables]);

  const stationStats = useMemo(() => {
    const kitchenItems = activeOrders.flatMap((o) =>
      (o.items ?? []).filter((i) => i.station === "kitchen" && !i.voided_at),
    );
    const barItems = activeOrders.flatMap((o) =>
      (o.items ?? []).filter((i) => i.station === "bar" && !i.voided_at),
    );
    const delayedOrders = activeOrders.filter((o) => {
      const mins = (nowTs - new Date(o.created_at).getTime()) / 60000;
      return mins > 10 && o.status !== "served";
    });

    return {
      totalActiveQueue: activeOrders.length,
      delayedCount: delayedOrders.length,
      firstDelayed: delayedOrders[0] ?? null,
      kitchenPending: kitchenItems.filter((i) => i.status === "pending").length,
      kitchenPreparing: kitchenItems.filter((i) => i.status === "preparing").length,
      kitchenReady: kitchenItems.filter((i) => i.status === "ready").length,
      barPending: barItems.filter((i) => i.status === "pending").length,
      barPreparing: barItems.filter((i) => i.status === "preparing").length,
      barReady: barItems.filter((i) => i.status === "ready").length,
    };
  }, [activeOrders, nowTs]);

  const occupiedCount = tables.filter((t) => t.status !== "available").length;
  const waiterCallsCount = serviceRequests.filter((r) => r.type === "call_waiter").length;
  const pendingCount = useMemo(
    () => exceptions.filter((e) => e.status === "pending").length,
    [exceptions],
  );

  const visibleExceptions = useMemo(() => {
    if (filterStatus === "all") return exceptions;
    return exceptions.filter((e) => e.status === filterStatus);
  }, [exceptions, filterStatus]);

  const authorizeMutation = useMutation({
    mutationFn: async (target: ExceptionRequest) => {
      const verified = await authService.verifyPin({
        pin: pinValue,
        permission: "tables.close",
      });
      if (target.type === "force_close" && target.tableId) {
        await forceCloseTableSession(
          target.tableId,
          `Tutup paksa oleh supervisor (${target.reason})`,
          verified.step_up_token,
        );
      }
      if (target.serviceRequestId) {
        await updateServiceRequestStatus(target.serviceRequestId, "completed");
      }
      return target;
    },
    onSuccess: (target) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tables.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.customerRequests.all });
      void queryClient.invalidateQueries({ queryKey: ["audit", "sensitive-actions"] });
      setAuthorizingId(null);
      setPinValue("");
      setPinError(null);
      toast.success("Otorisasi disetujui", {
        description: `${EXCEPTION_LABELS[target.type]} untuk Meja ${target.tableCode} telah diproses.`,
      });
    },
    onError: (error) => {
      const apiErr = toApiError(error);
      setPinError(apiErr.message);
      toast.error(apiErr.message);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (target: ExceptionRequest) => {
      if (target.serviceRequestId) {
        await updateServiceRequestStatus(
          target.serviceRequestId,
          "cancelled",
          "Dibatalkan oleh supervisor",
        );
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.customerRequests.all });
      if (authorizingId) {
        setAuthorizingId(null);
        setPinValue("");
        setPinError(null);
      }
      toastAction("reject", "Permintaan ditolak", {
        description: "Status permintaan dikembalikan/dibatalkan.",
      });
    },
    onError: (error) => toast.error(toApiError(error).message),
  });

  const handleOpenAuthorize = (id: string) => {
    setAuthorizingId(id);
    setPinValue("");
    setPinError(null);
  };

  const handleConfirmApprove = (item: ExceptionRequest) => {
    if (!/^\d{6}$/.test(pinValue)) {
      setPinError("Masukkan 6 digit PIN otorisasi supervisor.");
      return;
    }
    authorizeMutation.mutate(item);
  };

  const darkBtnStyle = {
    background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
  };

  const activeShift = shiftReportQuery.data?.shift ?? activeShiftQuery.data;
  const shiftSummary = shiftReportQuery.data?.summary;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#EEF0F4] font-sans text-[#09090B] antialiased select-none">
      <AdminSidebar />

      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4]">
        <AdminTopbar
          greeting="Kontrol Operasional Supervisor"
          userName={user?.name}
          userRole={user?.role}
        />

        {/* Admin Well / Content Scroll Area */}
        <div className="flex flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
          <main className="flex flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
            {/* Sub-header Bar: Shift Status + Quick Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="border-specular-status inline-flex h-[27px] items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 text-[12px] font-semibold text-[#2563EB] shadow-2xs [--specular-color:#2563EB]">
                  <span className="size-1.5 rounded-full bg-[#2563EB]" />
                  {activeShift
                    ? `Shift #${activeShift.id} · Kasir ${activeShift.opened_by?.name ?? "Aktif"}`
                    : "Belum ada shift kasir aktif"}
                </span>
                <p className="text-[13px] text-[#52525B]">
                  Pantau otorisasi kasir, meja dengan panggilan aktif, serta SLA dapur &amp; bar.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Link
                  href={"/auth/otorisasi" as Route}
                  className="border-specular-neutral flex h-[38px] items-center gap-2 rounded-[10px] bg-white px-4 text-[13px] font-medium text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#18181B]" />
                  <span>Uji PIN Otorisasi</span>
                </Link>
                <Link
                  href={"/admin/laporan" as Route}
                  className="border-specular-primary flex h-[38px] items-center gap-2 rounded-[10px] px-4 text-[13px] font-semibold text-white shadow-[0_2px_4px_rgba(0,0,0,0.25)] transition-all hover:brightness-110 active:scale-95"
                  style={darkBtnStyle}
                >
                  <span>Lihat Laporan Shift</span>
                </Link>
              </div>
            </div>

            {/* KPI Cards */}
            <section
              aria-label="Ringkasan Operasional Saat Ini"
              className="grid shrink-0 grid-cols-1 gap-3.5 select-none sm:grid-cols-2 lg:grid-cols-4"
            >
              <button
                type="button"
                onClick={() => setActiveMonitorTab("tables")}
                className="cursor-pointer text-left transition-transform active:scale-[0.99]"
              >
                <StatKpiCard
                  label="Meja Terisi"
                  value={<AnimatedCounter value={`${occupiedCount} / ${tables.length}`} />}
                  delta={
                    tables.length > 0
                      ? `${Math.round((occupiedCount / tables.length) * 100)}% okupansi`
                      : "0% okupansi"
                  }
                  deltaTone="neutral"
                  hint={currentOutlet?.name ?? "Outlet aktif"}
                  icon={<Users className="h-4 w-4" />}
                  className="h-full rounded-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                />
              </button>

              <button
                type="button"
                onClick={() => setActiveMonitorTab("stations")}
                className="cursor-pointer text-left transition-transform active:scale-[0.99]"
              >
                <StatKpiCard
                  label="Antrean Dapur & Bar"
                  value={<AnimatedCounter value={stationStats.totalActiveQueue} />}
                  delta={
                    stationStats.delayedCount > 0
                      ? `${stationStats.delayedCount} > 10 mnt`
                      : "SLA Aman"
                  }
                  deltaTone={stationStats.delayedCount > 0 ? "negative" : "positive"}
                  hint="KDS Kitchen · BDS Bar"
                  icon={<ChefHat className="h-4 w-4" />}
                  className="h-full rounded-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                />
              </button>

              <button
                type="button"
                onClick={() => setActiveMonitorTab("tables")}
                className="cursor-pointer text-left transition-transform active:scale-[0.99]"
              >
                <StatKpiCard
                  label="Panggilan Waiter"
                  value={<AnimatedCounter value={waiterCallsCount} />}
                  delta={waiterCallsCount > 0 ? "Perlu respons" : "Aman"}
                  deltaTone={waiterCallsCount > 0 ? "negative" : "positive"}
                  hint="Permintaan tamu aktif"
                  icon={<Bell className="h-4 w-4" />}
                  className="h-full rounded-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                />
              </button>

              <button
                type="button"
                onClick={() => setFilterStatus("pending")}
                className="cursor-pointer text-left transition-transform active:scale-[0.99]"
              >
                <StatKpiCard
                  label="Butuh Tindak Lanjut"
                  value={<AnimatedCounter value={pendingCount} />}
                  delta={pendingCount > 0 ? "Perlu Tindakan" : "Aman"}
                  deltaTone={pendingCount > 0 ? "negative" : "positive"}
                  hint="Permintaan & Tutup Paksa"
                  icon={<ShieldCheck className="h-4 w-4" />}
                  className="h-full rounded-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                />
              </button>
            </section>

            {/* Asymmetric 2-Column Workspace */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              {/* Left 7/12: Exception & Void Authorization Queue */}
              <section className="border-specular-neutral flex flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs xl:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-base font-semibold tracking-[-0.015em] text-[#09090B]">
                      Antrean Otorisasi &amp; Audit Sensitif
                    </h2>
                    {pendingCount > 0 && (
                      <span className="border-specular-status rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[12px] font-semibold text-[#2563EB] tabular-nums shadow-2xs [--specular-color:#2563EB]">
                        {pendingCount} pending
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: "pending", label: "Pending" },
                        { id: "approved", label: "Riwayat Audit" },
                        { id: "all", label: "Semua" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setFilterStatus(tab.id)}
                        className={cn(
                          "flex h-[27px] cursor-pointer items-center justify-center rounded-full px-3 text-[12px] transition-all",
                          filterStatus === tab.id
                            ? "border-specular-status bg-[#EFF6FF] font-semibold text-[#2563EB] shadow-2xs [--specular-color:#2563EB]"
                            : "bg-[#F4F4F5] font-medium text-[#52525B] hover:bg-zinc-200/80",
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="divide-y divide-[#E4E4E7]">
                  {visibleExceptions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                      <ShieldCheck className="size-8 text-[#A1A1AA]" />
                      <p className="mt-3 text-sm font-semibold text-[#09090B]">
                        Tidak ada item pada tab ini
                      </p>
                      <p className="mt-1 text-xs text-[#71717A]">
                        Semua permintaan aktif telah selesai diproses.
                      </p>
                    </div>
                  ) : (
                    visibleExceptions.map((item) => {
                      const isAuthorizing = authorizingId === item.id;
                      return (
                        <div key={item.id} className="px-5 py-4">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-[#09090B]">
                                  {item.orderNumber}
                                </span>
                                <span className="rounded-md bg-[#F4F4F5] px-2 py-0.5 text-xs font-semibold text-[#18181B]">
                                  Meja {item.tableCode}
                                </span>
                                <span className="rounded-md border border-[#E4E4E7] px-2 py-0.5 text-[11px] font-medium text-[#4D4D57]">
                                  {EXCEPTION_LABELS[item.type]}
                                </span>
                                {item.status === "approved" && (
                                  <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#065F46]">
                                    Tercatat
                                  </span>
                                )}
                              </div>
                              <p className="mt-2 text-sm text-[#18181B]">{item.reason}</p>
                              <p className="mt-1 text-xs text-[#71717A]">
                                Oleh{" "}
                                <span className="font-medium text-[#18181B]">
                                  {item.requestedBy}
                                </span>{" "}
                                · {item.requestedAt}
                              </p>
                            </div>

                            <div className="flex flex-col items-end gap-2">
                              {item.amountIdr > 0 && (
                                <span className="text-sm font-bold text-[#09090B] tabular-nums">
                                  {formatIdr(item.amountIdr)}
                                </span>
                              )}
                              {item.status === "pending" && !isAuthorizing && (
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={rejectMutation.isPending}
                                    onClick={() => rejectMutation.mutate(item)}
                                    className="border-specular-neutral inline-flex h-[34px] cursor-pointer items-center gap-1 rounded-[10px] bg-white px-3 text-[12px] font-medium text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
                                  >
                                    <X className="size-3.5" />
                                    Tolak
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenAuthorize(item.id)}
                                    className="border-specular-primary inline-flex h-[34px] cursor-pointer items-center gap-1 rounded-[10px] px-3.5 text-[12px] font-semibold text-white shadow-[0_2px_4px_rgba(0,0,0,0.25)] transition-all hover:brightness-110 active:scale-95"
                                    style={darkBtnStyle}
                                  >
                                    <Check className="size-3.5" />
                                    Setujui (PIN)
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          {isAuthorizing && (
                            <div className="mt-3 flex flex-col gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3">
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                  <label
                                    htmlFor={`pin-${item.id}`}
                                    className="text-xs font-semibold text-[#18181B]"
                                  >
                                    PIN Supervisor (6 digit):
                                  </label>
                                  <input
                                    id={`pin-${item.id}`}
                                    type="password"
                                    inputMode="numeric"
                                    maxLength={6}
                                    value={pinValue}
                                    onChange={(e) => {
                                      setPinValue(e.target.value.replace(/\D/g, ""));
                                      setPinError(null);
                                    }}
                                    placeholder="••••••"
                                    className={cn(
                                      "h-8 w-28 rounded-md border bg-white px-2.5 text-center font-mono text-sm tracking-widest text-[#09090B] focus:outline-none",
                                      pinError
                                        ? "border-[#9F1239] focus:border-[#9F1239]"
                                        : "border-[#E4E4E7] focus:border-[#2563EB]",
                                    )}
                                  />
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setAuthorizingId(null)}
                                    className="border-specular-neutral h-[32px] cursor-pointer rounded-[8px] bg-white px-3 text-[12px] font-medium text-[#52525B] shadow-2xs transition hover:bg-zinc-50 hover:text-[#09090B]"
                                  >
                                    Batal
                                  </button>
                                  <button
                                    type="button"
                                    disabled={authorizeMutation.isPending}
                                    onClick={() => handleConfirmApprove(item)}
                                    className="h-[32px] cursor-pointer rounded-[8px] bg-[#2563EB] px-3.5 text-[12px] font-semibold text-white shadow-2xs transition hover:bg-[#1D4ED8] active:scale-95 disabled:opacity-50"
                                  >
                                    {authorizeMutation.isPending
                                      ? "Memproses..."
                                      : "Konfirmasi Setujui"}
                                  </button>
                                </div>
                              </div>
                              {pinError && (
                                <p role="alert" className="text-[11px] font-light text-[#9F1239]">
                                  {pinError}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              {/* Right 5/12: Live Floor, Kitchen/Bar SLA & Active Shift */}
              <section className="border-specular-neutral flex flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs xl:col-span-5">
                <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-3.5">
                  <div className="border-specular-neutral inline-flex items-center rounded-[10px] bg-[#F4F4F5] p-1">
                    {(
                      [
                        { id: "tables", label: "Meja Aktif" },
                        { id: "stations", label: "Dapur & Bar" },
                        { id: "shift", label: "Shift Kasir" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveMonitorTab(tab.id)}
                        className={cn(
                          "flex h-[30px] cursor-pointer items-center justify-center rounded-[8px] px-3 text-[12px] transition-all",
                          activeMonitorTab === tab.id
                            ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-2xs"
                            : "font-medium text-[#52525B] hover:text-zinc-900",
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {activeMonitorTab === "tables" && (
                  <div className="divide-y divide-[#E4E4E7]">
                    {tableMonitor.length === 0 ? (
                      <div className="px-5 py-10 text-center text-xs text-[#71717A]">
                        Seluruh meja sedang kosong / tersedia.
                      </div>
                    ) : (
                      tableMonitor.map((table) => {
                        const style = TABLE_STATUS_STYLE[table.status];
                        return (
                          <div
                            key={table.code}
                            className="flex items-center justify-between gap-3 px-5 py-3.5"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-sm font-bold text-[#09090B]">
                                  {table.code}
                                </span>
                                <span className="text-xs text-[#71717A]">
                                  {table.area} · {table.guests} kursi
                                </span>
                              </div>
                              {table.note && (
                                <p className="mt-0.5 truncate text-xs text-[#4D4D57]">
                                  {table.note}
                                </p>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-2.5">
                              <span className="font-mono text-xs text-[#71717A] tabular-nums">
                                {table.duration}
                              </span>
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                                  style.badgeClass,
                                )}
                              >
                                {style.label}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div className="px-5 py-3">
                      <Link
                        href={"/pos" as Route}
                        className="text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        Buka Denah Meja POS →
                      </Link>
                    </div>
                  </div>
                )}

                {activeMonitorTab === "stations" && (
                  <div className="flex flex-col gap-4 p-5">
                    <div className="rounded-lg border border-[#E4E4E7] p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ChefHat className="size-4 text-[#09090B]" />
                          <span className="text-sm font-semibold text-[#09090B]">
                            Kitchen Station (KDS)
                          </span>
                        </div>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                            stationStats.delayedCount > 0
                              ? "bg-[#FFE4E6] text-[#9F1239]"
                              : "bg-[#ECFDF5] text-[#065F46]",
                          )}
                        >
                          {stationStats.delayedCount > 0
                            ? `${stationStats.delayedCount} Terlambat (> 10 mnt)`
                            : "SLA Aman"}
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-md bg-[#F4F4F5] py-2">
                          <span className="block text-[11px] text-[#71717A]">Order Baru</span>
                          <span className="text-base font-bold text-[#09090B] tabular-nums">
                            {stationStats.kitchenPending}
                          </span>
                        </div>
                        <div className="rounded-md bg-[#FEF3C7] py-2">
                          <span className="block text-[11px] text-[#92400E]">Preparing</span>
                          <span className="text-base font-bold text-[#92400E] tabular-nums">
                            {stationStats.kitchenPreparing}
                          </span>
                        </div>
                        <div className="rounded-md bg-[#ECFDF5] py-2">
                          <span className="block text-[11px] text-[#065F46]">Siap Antar</span>
                          <span className="text-base font-bold text-[#065F46] tabular-nums">
                            {stationStats.kitchenReady}
                          </span>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs text-[#71717A]">
                        <span className="inline-flex items-center gap-1">
                          <AlertTriangle className="size-3.5 text-[#9F1239]" />
                          {stationStats.firstDelayed
                            ? `${stationStats.firstDelayed.code} (Meja ${stationStats.firstDelayed.dining_table?.code ?? "-"})`
                            : "Tidak ada antrean terlambat"}
                        </span>
                        <Link
                          href={"/kitchen" as Route}
                          className="font-semibold text-[#2563EB] hover:underline"
                        >
                          Pantau KDS
                        </Link>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#E4E4E7] p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Coffee className="size-4 text-[#09090B]" />
                          <span className="text-sm font-semibold text-[#09090B]">
                            Bar Station (BDS)
                          </span>
                        </div>
                        <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#065F46]">
                          Live Sync
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-md bg-[#F4F4F5] py-2">
                          <span className="block text-[11px] text-[#71717A]">Order Baru</span>
                          <span className="text-base font-bold text-[#09090B] tabular-nums">
                            {stationStats.barPending}
                          </span>
                        </div>
                        <div className="rounded-md bg-[#FEF3C7] py-2">
                          <span className="block text-[11px] text-[#92400E]">Diracik</span>
                          <span className="text-base font-bold text-[#92400E] tabular-nums">
                            {stationStats.barPreparing}
                          </span>
                        </div>
                        <div className="rounded-md bg-[#ECFDF5] py-2">
                          <span className="block text-[11px] text-[#065F46]">Siap</span>
                          <span className="text-base font-bold text-[#065F46] tabular-nums">
                            {stationStats.barReady}
                          </span>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs text-[#71717A]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3.5" />
                          Total antrean aktif: {stationStats.totalActiveQueue}
                        </span>
                        <Link
                          href={"/bar" as Route}
                          className="font-semibold text-[#2563EB] hover:underline"
                        >
                          Pantau BDS
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

                {activeMonitorTab === "shift" && (
                  <div className="flex flex-col gap-4 p-5">
                    {activeShift ? (
                      <>
                        <div className="flex items-center justify-between rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <Store className="size-4 text-[#09090B]" />
                            <div>
                              <p className="text-sm font-semibold text-[#09090B]">
                                Shift #{activeShift.id} · {currentOutlet?.name ?? "Outlet"}
                              </p>
                              <p className="text-xs text-[#71717A]">
                                Dibuka oleh {activeShift.opened_by?.name ?? "Kasir"}
                              </p>
                            </div>
                          </div>
                          <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#065F46]">
                            Aktif
                          </span>
                        </div>

                        <dl className="divide-y divide-[#E4E4E7] rounded-lg border border-[#E4E4E7] text-sm">
                          <div className="flex items-center justify-between px-4 py-2.5">
                            <dt className="text-[#71717A]">Modal Awal Kasir</dt>
                            <dd className="font-semibold text-[#09090B] tabular-nums">
                              {formatIdr(
                                shiftSummary?.opening_cash ?? activeShift.opening_cash ?? 0,
                              )}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between px-4 py-2.5">
                            <dt className="text-[#71717A]">Penjualan Tunai</dt>
                            <dd className="font-semibold text-[#09090B] tabular-nums">
                              {formatIdr(shiftSummary?.cash_sales ?? 0)}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between px-4 py-2.5">
                            <dt className="text-[#71717A]">Penjualan Non-Tunai</dt>
                            <dd className="font-semibold text-[#09090B] tabular-nums">
                              {formatIdr(shiftSummary?.non_cash_sales ?? 0)}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between px-4 py-2.5">
                            <dt className="text-[#71717A]">Total Refund Shift</dt>
                            <dd className="font-semibold text-[#9F1239] tabular-nums">
                              -{formatIdr(shiftSummary?.total_refunds ?? 0)}
                            </dd>
                          </div>
                        </dl>
                      </>
                    ) : (
                      <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-8 text-center text-xs text-[#71717A]">
                        Belum ada shift kasir yang sedang dibuka pada outlet ini.
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <Link
                        href={"/pos/shift" as Route}
                        className="text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        Buka Detail Shift POS →
                      </Link>
                      <Link
                        href={"/auth/tutup-shift" as Route}
                        className="inline-flex h-8 items-center rounded-lg border border-[#E4E4E7] bg-white px-3 text-xs font-semibold text-[#09090B] hover:bg-[#F4F4F5]"
                      >
                        Tutup Shift
                      </Link>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
