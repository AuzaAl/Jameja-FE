"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Printer, X } from "lucide-react";
import { toast } from "sonner";
import { useUiStore } from "@/stores/ui-store";
import { authService } from "@/features/auth/api";
import { useSession } from "@/features/auth/hooks";
import { fetchPosTables } from "@/features/pos/api";
import { PosWindowTitleBar } from "@/features/pos/components/pos-window-title-bar";
import { shiftService } from "@/features/shifts/api";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";

interface RevenueRow {
  title: string;
  subtitle: string;
  amount: string;
  isDanger?: boolean;
}

function formatRp(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = `Rp ${abs.toLocaleString("id-ID")}`;
  return amount < 0 ? `-${formatted}` : formatted;
}

function formatClockWib(iso?: string | null): string {
  if (!iso) return "-";
  return `${new Date(iso).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  })} WIB`;
}

export function PosShiftView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, currentOutlet } = useSession();
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);

  const [actualCashOverride, setActualCashOverride] = useState<number | null>(null);
  const [isEditingCash, setIsEditingCash] = useState(false);
  const [cashInputStr, setCashInputStr] = useState("");
  const [showPinInput, setShowPinInput] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [verifiedStepUp, setVerifiedStepUp] = useState<{ name: string; token: string } | null>(
    null,
  );

  const activeShiftQuery = useQuery({
    queryKey: queryKeys.shifts.active(),
    queryFn: () => shiftService.active(),
    enabled: Boolean(currentOutlet?.id),
  });

  const activeShift = activeShiftQuery.data ?? null;

  const reportQuery = useQuery({
    queryKey: queryKeys.shifts.detail(activeShift?.id ?? "none"),
    queryFn: () => shiftService.report(activeShift!.id),
    enabled: Boolean(activeShift?.id),
  });

  const tablesQuery = useQuery({
    queryKey: queryKeys.tables.list(),
    queryFn: fetchPosTables,
    enabled: Boolean(currentOutlet?.id),
  });

  const openTables = useMemo(
    () =>
      (tablesQuery.data ?? []).filter(
        (t) =>
          t.is_active && !["available", "reserved", "inactive"].includes(t.status.toLowerCase()),
      ),
    [tablesQuery.data],
  );
  const paidUnclosedTables = useMemo(
    () => openTables.filter((t) => t.status.toLowerCase() === "paid"),
    [openTables],
  );

  const summary = reportQuery.data?.summary ?? null;
  const shift = reportQuery.data?.shift ?? activeShift;
  const expectedCash = Number(
    summary?.expected_cash ?? shift?.expected_cash ?? shift?.opening_cash ?? 0,
  );
  const actualCash = actualCashOverride ?? expectedCash;
  const cashDiff = actualCash - expectedCash;
  const isBalanced = cashDiff === 0;
  const isOver = cashDiff > 0;
  const isSupervisorOrAdmin = user?.role === "supervisor" || user?.role === "admin";
  const isPinVerified = isSupervisorOrAdmin || verifiedStepUp !== null;

  const paymentMethodRows = useMemo<RevenueRow[]>(() => {
    const methods = summary?.payment_methods ?? [];
    if (methods.length === 0) {
      return [
        {
          title: "Tunai (Cash Drawer)",
          subtitle: "0 transaksi",
          amount: formatRp(summary?.cash_sales ?? 0),
        },
        {
          title: "Non-Tunai (QRIS / EDC / E-Wallet)",
          subtitle: "0 transaksi",
          amount: formatRp(summary?.non_cash_sales ?? 0),
        },
      ];
    }
    return methods.map((m) => ({
      title: m.label || m.method.toUpperCase(),
      subtitle: `${m.count} transaksi`,
      amount: formatRp(m.total),
    }));
  }, [summary]);

  const refundRows = useMemo<RevenueRow[]>(
    () => [
      {
        title: "Total Omzet Bruto Shift",
        subtitle: `${summary?.total_orders ?? 0} transaksi lunas`,
        amount: formatRp(summary?.total_sales ?? 0),
      },
      {
        title: "Penjualan Bersih (Neto)",
        subtitle: "Omzet dikurangi refund pada shift ini",
        amount: formatRp(summary?.net_sales ?? 0),
      },
      {
        title: "Total Refund Shift",
        subtitle: "Pengembalian dana tercatat di shift ini",
        amount: `-${formatRp(summary?.total_refunds ?? 0)}`.replace("--", "-"),
        isDanger: (summary?.total_refunds ?? 0) > 0,
      },
    ],
    [summary],
  );

  const verifyPinMutation = useMutation({
    mutationFn: (pin: string) => authService.verifyPin({ pin, permission: "payments.process" }),
    onSuccess: (res) => {
      setVerifiedStepUp({ name: res.authorizer.name, token: res.step_up_token });
      setShowPinInput(false);
      setPinInput("");
      toast.success(`PIN terverifikasi oleh ${res.authorizer.name}.`);
    },
    onError: (error) => {
      setPinInput("");
      toast.error(toApiError(error).message);
    },
  });

  const closeShiftMutation = useMutation({
    mutationFn: () =>
      shiftService.close(activeShift!.id, {
        counted_cash: actualCash,
        closing_notes: verifiedStepUp ? `Disetujui supervisor: ${verifiedStepUp.name}` : null,
        step_up_token: verifiedStepUp?.token,
      }),
    onSuccess: () => {
      setVerifiedStepUp(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.shifts.all });
      toast.success("Shift ditutup & Z-Report berhasil disimpan!");
      router.push("/pos");
    },
    onError: (error) => {
      setVerifiedStepUp(null);
      toast.error(toApiError(error).message);
    },
  });

  function handleSaveCash() {
    const parsed = Number(cashInputStr.replace(/[^\d]/g, ""));
    if (!Number.isNaN(parsed)) {
      setActualCashOverride(parsed);
    }
    setIsEditingCash(false);
  }

  function handlePrintXReport() {
    window.print();
    toast.success("X-Report shift disiapkan untuk cetak.");
  }

  function handleCloseShiftZReport() {
    if (!activeShift) return;
    if (!isPinVerified) {
      toast.error("Verifikasi PIN Supervisor terlebih dahulu.");
      return;
    }
    closeShiftMutation.mutate();
  }

  if (!activeShiftQuery.isLoading && !activeShift) {
    return (
      <div className="flex h-full w-full flex-col overflow-hidden bg-[#F8F8FA] font-sans antialiased">
        <PosWindowTitleBar
          title="POS · Tutup Shift"
          isSidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
          className="bg-white dark:bg-zinc-950"
        />
        <main className="flex flex-1 items-center justify-center p-6">
          <div className="border-specular-neutral flex max-w-md flex-col items-center gap-3 rounded-[16px] bg-white p-8 text-center">
            <h1 className="text-[18px] font-semibold text-[#09090B]">
              Belum Ada Shift Kasir Aktif
            </h1>
            <p className="text-[13px] text-[#71717A]">
              Buka shift terlebih dahulu sebelum melakukan rekonsiliasi laci kas dan Z-Report.
            </p>
            <Link
              href={"/auth/buka-shift" as Route}
              className="mt-2 inline-flex h-[40px] items-center rounded-[10px] bg-[#09090B] px-5 text-[13px] font-semibold text-white"
            >
              Buka Shift Kasir
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const cashierName = shift?.opened_by?.name ?? user?.name ?? "Kasir";
  const openedTime = formatClockWib(shift?.opened_at);

  return (
    <div className="flex h-full w-full overflow-hidden bg-white font-sans antialiased select-none dark:bg-zinc-950">
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#F8F8FA] dark:bg-zinc-950">
        <PosWindowTitleBar
          title="POS · Tutup Shift"
          isSidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
          className="bg-white dark:bg-zinc-950"
        />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-5">
            {/* 1. Shift Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-[20px] font-semibold tracking-tight text-[#09090B] dark:text-zinc-100">
                  Tutup Shift &amp; Rekonsiliasi Kas
                </h1>
                <span className="inline-flex h-[27px] items-center rounded-full bg-[#EFF6FF] px-3 text-[12px] font-semibold text-[#2563EB]">
                  Shift #{shift?.id ?? "-"} · {cashierName}
                </span>
              </div>

              <button
                type="button"
                onClick={handlePrintXReport}
                className="border-specular-neutral flex h-[40px] cursor-pointer items-center gap-2 rounded-[12px] bg-white px-5 text-[14px] font-semibold text-[#18181B] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:bg-[#FAFAFA] active:scale-[0.99]"
              >
                <Printer className="size-4 text-[#71717A]" />
                <span>Cetak X-Report</span>
              </button>
            </div>

            {/* 2. Shift KPI Strip (3 Cards) */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="border-specular-neutral flex flex-col gap-1.5 rounded-[16px] bg-white px-5 py-4">
                <span className="text-[12px] font-medium text-[#64748B]">
                  Modal Awal (Opening Float)
                </span>
                <span className="text-[24px] leading-tight font-semibold tracking-tight text-[#09090B] tabular-nums">
                  {formatRp(summary?.opening_cash ?? shift?.opening_cash ?? 0)}
                </span>
                <span className="text-[12px] font-normal text-[#71717A]">
                  Dibuka {openedTime} oleh {cashierName}
                </span>
              </div>

              <div className="border-specular-neutral flex flex-col gap-1.5 rounded-[16px] bg-white px-5 py-4">
                <span className="text-[12px] font-medium text-[#64748B]">
                  Total Omzet Shift ({summary?.total_orders ?? 0} Order)
                </span>
                <span className="text-[24px] leading-tight font-semibold tracking-tight text-[#09090B] tabular-nums">
                  {formatRp(summary?.total_sales ?? 0)}
                </span>
                <span className="text-[12px] font-normal text-[#71717A]">
                  Neto {formatRp(summary?.net_sales ?? 0)} · Refund{" "}
                  {formatRp(summary?.total_refunds ?? 0)}
                </span>
              </div>

              <div className="border-specular-status flex flex-col gap-1.5 rounded-[16px] bg-[#EFF6FF] px-5 py-4 [--specular-color:#2563EB]">
                <span className="text-[12px] font-medium text-[#2563EB]">
                  Target Kas Fisik di Laci
                </span>
                <span className="text-[24px] leading-tight font-semibold tracking-tight text-[#09090B] tabular-nums">
                  {formatRp(expectedCash)}
                </span>
                <span className="text-[12px] font-normal text-[#71717A]">
                  Modal {formatRp(summary?.opening_cash ?? shift?.opening_cash ?? 0)} + Tunai{" "}
                  {formatRp(summary?.cash_sales ?? 0)}
                </span>
              </div>
            </div>

            {/* 3. Reconciliation Workspace */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
              {/* Left: Rincian Omzet & Pajak Shift */}
              <section className="border-specular-neutral flex flex-col gap-2 rounded-[16px] bg-white p-6">
                <h2 className="text-[16px] font-semibold text-[#09090B]">
                  Rincian Omzet &amp; Rekap Shift
                </h2>
                <p className="text-[12px] font-normal text-[#71717A]">
                  Rekap otomatis seluruh pembayaran terkonfirmasi sejak {openedTime}
                </p>

                <div className="my-1.5 h-px w-full bg-[#E4E4E7]" />

                <div className="flex flex-col gap-1">
                  {paymentMethodRows.map((row) => (
                    <div key={row.title} className="flex items-center justify-between py-2.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[14px] font-medium text-[#09090B]">{row.title}</span>
                        <span className="text-[12px] font-normal text-[#71717A]">
                          {row.subtitle}
                        </span>
                      </div>
                      <span className="text-[15px] font-semibold text-[#09090B] tabular-nums">
                        {row.amount}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="my-1.5 h-px w-full bg-[#E4E4E7]" />

                <div className="flex flex-col gap-1">
                  {refundRows.map((row) => (
                    <div key={row.title} className="flex items-center justify-between py-2.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[14px] font-medium text-[#09090B]">{row.title}</span>
                        <span className="text-[12px] font-normal text-[#71717A]">
                          {row.subtitle}
                        </span>
                      </div>
                      <span
                        className={`text-[15px] font-semibold tabular-nums ${
                          row.isDanger ? "text-[#9F1239]" : "text-[#09090B]"
                        }`}
                      >
                        {row.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Right: Hitung Kas Fisik Laci & Z-Report Card */}
              <section className="border-specular-neutral flex flex-col justify-between gap-6 rounded-[16px] bg-white p-6">
                <div className="flex flex-col gap-3.5">
                  <div>
                    <h2 className="text-[16px] font-semibold text-[#09090B]">
                      Hitung Kas Fisik Laci
                    </h2>
                    <p className="mt-1 text-[12px] font-normal text-[#71717A]">
                      Masukkan total uang fisik di laci sebelum cetak Z-Report.
                    </p>
                  </div>

                  {/* Cash Input Display */}
                  <div className="border-specular-neutral flex min-h-[59px] items-center justify-between rounded-[12px] bg-[#F8F8FA] px-[18px] py-[14px]">
                    {isEditingCash ? (
                      <div className="flex flex-1 items-center gap-2">
                        <span className="text-[15px] font-semibold text-[#71717A]">Rp</span>
                        <input
                          type="text"
                          value={cashInputStr}
                          onChange={(e) => setCashInputStr(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSaveCash();
                            if (e.key === "Escape") setIsEditingCash(false);
                          }}
                          autoFocus
                          className="w-full bg-transparent text-[20px] font-semibold text-[#09090B] tabular-nums focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleSaveCash}
                          className="cursor-pointer rounded-md bg-[#2563EB] px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          Simpan
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingCash(false)}
                          className="cursor-pointer p-1 text-[#71717A] hover:text-[#09090B]"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="text-[24px] leading-tight font-semibold tracking-tight text-[#09090B] tabular-nums">
                          {formatRp(actualCash)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCashInputStr(String(actualCash));
                            setIsEditingCash(true);
                          }}
                          className="cursor-pointer text-[12px] font-semibold text-[#2563EB] hover:underline"
                        >
                          Ubah
                        </button>
                      </>
                    )}
                  </div>

                  <p className="text-[12px] font-normal text-[#71717A]">
                    Perhitungan selisih dibandingkan target kas sistem ({formatRp(expectedCash)})
                  </p>

                  {/* Selisih Kas Banner */}
                  <div
                    className={`border-specular-status flex min-h-[52px] items-center justify-between rounded-[12px] px-[18px] py-[14px] ${
                      isBalanced
                        ? "bg-[#ECFDF5] [--specular-color:#10B981]"
                        : isOver
                          ? "bg-[#FFFBEB] [--specular-color:#F59E0B]"
                          : "bg-[#FFF1F2] [--specular-color:#F43F5E]"
                    }`}
                  >
                    <span
                      className={`flex items-center gap-1.5 text-[13px] font-semibold ${
                        isBalanced ? "text-[#065F46]" : isOver ? "text-[#92400E]" : "text-[#9F1239]"
                      }`}
                    >
                      {isBalanced ? (
                        <CheckCircle2 className="size-4" />
                      ) : (
                        <AlertTriangle className="size-4" />
                      )}
                      <span>Selisih Kas</span>
                    </span>
                    <span
                      className={`text-[18px] font-semibold tabular-nums ${
                        isBalanced ? "text-[#065F46]" : isOver ? "text-[#92400E]" : "text-[#9F1239]"
                      }`}
                    >
                      {isBalanced
                        ? "Rp 0 (Seimbang)"
                        : `${cashDiff > 0 ? "+" : ""}${formatRp(cashDiff)}`}
                    </span>
                  </div>

                  {/* Supervisor Sign-off */}
                  {showPinInput ? (
                    <div className="border-specular-neutral flex items-center gap-2 rounded-[12px] bg-[#F8F8FA] px-3 py-2">
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={8}
                        value={pinInput}
                        onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && /^\d{4,8}$/.test(pinInput)) {
                            verifyPinMutation.mutate(pinInput);
                          }
                          if (e.key === "Escape") setShowPinInput(false);
                        }}
                        placeholder="PIN Supervisor (4–8 digit)"
                        className="w-full bg-transparent text-[13px] text-[#09090B] tabular-nums focus:outline-none"
                        autoFocus
                      />
                      <button
                        type="button"
                        disabled={!/^\d{4,8}$/.test(pinInput) || verifyPinMutation.isPending}
                        onClick={() => verifyPinMutation.mutate(pinInput)}
                        className="cursor-pointer rounded-md bg-[#2563EB] px-2.5 py-1 text-[11px] font-semibold text-white disabled:opacity-50"
                      >
                        {verifyPinMutation.isPending ? "..." : "Verifikasi"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowPinInput(false)}
                        className="cursor-pointer p-1 text-[#71717A] hover:text-[#09090B]"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (isSupervisorOrAdmin) return;
                        if (verifiedStepUp) {
                          setVerifiedStepUp(null);
                        } else {
                          setShowPinInput(true);
                        }
                      }}
                      className="border-specular-neutral flex h-[42px] w-full cursor-pointer items-center justify-between rounded-[12px] bg-[#F8F8FA] px-4 transition hover:bg-[#F4F4F5]"
                    >
                      <span className="text-[13px] font-medium text-[#18181B]">PIN Supervisor</span>
                      <span
                        className={`text-[12px] font-semibold ${
                          isPinVerified ? "text-[#2563EB]" : "text-[#71717A]"
                        }`}
                      >
                        {isSupervisorOrAdmin
                          ? `Otorisasi langsung (${user?.name ?? "Supervisor"})`
                          : verifiedStepUp
                            ? `Terverifikasi (${verifiedStepUp.name})`
                            : "Klik untuk input PIN"}
                      </span>
                    </button>
                  )}
                </div>

                {/* Open / Paid-unclosed tables warning before closing shift */}
                {openTables.length > 0 && (
                  <div className="rounded-[12px] bg-[#FAFAFA] px-3.5 py-2.5 text-[12px] text-[#52525B]">
                    <p className="font-semibold text-[#09090B]">
                      {openTables.length} meja masih terbuka
                      {paidUnclosedTables.length > 0
                        ? ` (${paidUnclosedTables.length} sudah lunas belum ditutup)`
                        : ""}
                    </p>
                    <p className="mt-0.5 leading-relaxed">
                      Meja: {openTables.map((t) => t.code).join(", ")}. Pastikan sudah ditutup di{" "}
                      <Link href={"/pos" as Route} className="font-medium text-[#09090B] underline">
                        Denah Meja
                      </Link>{" "}
                      bila operasional selesai.
                    </p>
                  </div>
                )}

                {/* Primary CTA: Tutup Shift & Cetak Z-Report */}
                <button
                  type="button"
                  disabled={closeShiftMutation.isPending || !isPinVerified || !activeShift}
                  onClick={handleCloseShiftZReport}
                  style={{
                    background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                  }}
                  className="border-specular-primary flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(10,10,10,0.18)] transition hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {closeShiftMutation.isPending
                    ? "Memproses Z-Report..."
                    : "Tutup Shift & Cetak Z-Report"}
                </button>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
