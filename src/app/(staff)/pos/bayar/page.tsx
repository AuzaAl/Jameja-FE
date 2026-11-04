"use client";

import { useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  QrCode,
  CheckCircle2,
  Printer,
  Users,
  Clock,
} from "lucide-react";
import { CreditCardIcon, ReceiptIcon } from "@/components/icons/animated";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { INITIAL_TABLES } from "@/features/pos/mock-data";
import type { FloorTable } from "@/features/pos/types";

function PaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tableParam = searchParams.get("meja");

  // Filter only occupied/payment tables
  const activeTables = useMemo(
    () => INITIAL_TABLES.filter((t) => t.status !== "AVAILABLE" && t.subtotal > 0),
    [],
  );

  const [selectedTableId, setSelectedTableId] = useState<string>(
    tableParam || activeTables[0]?.id || "t-04",
  );
  const [payMethod, setPayMethod] = useState<"cash" | "qris" | "card">("cash");
  const [cashGiven, setCashGiven] = useState<number>(350000);
  const [edcRef, setEdcRef] = useState<string>("");
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const currentTable: FloorTable | undefined = useMemo(() => {
    return activeTables.find((t) => t.id === selectedTableId) || activeTables[0];
  }, [activeTables, selectedTableId]);

  if (!currentTable) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <ReceiptIcon size={48} className="text-muted-foreground" />
        <h2 className="mt-3 text-lg font-bold">Tidak Ada Tagihan Aktif</h2>
        <p className="mt-1 text-xs text-muted-foreground">Semua meja dalam kondisi kosong atau lunas.</p>
        <Button asChild className="mt-4" size="sm">
          <Link href="/pos">Kembali ke Table View</Link>
        </Button>
      </div>
    );
  }

  const pb1 = Math.round(currentTable.subtotal * 0.1);
  const service = Math.round(currentTable.subtotal * 0.05);
  const grandTotal = currentTable.subtotal + pb1 + service;
  const changeAmount = Math.max(0, cashGiven - grandTotal);
  const isCashSufficient = cashGiven >= grandTotal;

  function handleCompletePayment() {
    setIsSuccess(true);
    toast.success(`Pembayaran Meja ${currentTable?.number} Berhasil!`, {
      description: `Total Rp ${grandTotal.toLocaleString("id-ID")} · Meja telah ditutup.`,
    });
  }

  const QUICK_CASH = [
    { label: "Uang Pas", amount: grandTotal },
    { label: "Rp 100.000", amount: 100000 },
    { label: "Rp 200.000", amount: 200000 },
    { label: "Rp 400.000", amount: 400000 },
    { label: "Rp 500.000", amount: 500000 },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-4 sm:p-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
            <Link href="/pos">
              <ArrowLeft className="size-3.5" /> Kembali ke Meja
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Kasir Pembayaran
            </h1>
            <p className="text-xs text-muted-foreground">Proses pelunasan tagihan &amp; tutup sesi meja</p>
          </div>
        </div>

        {/* Table Selector Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Pilih Meja:</span>
          <div className="flex gap-1.5">
            {activeTables.map((t) => (
              <Button
                key={t.id}
                size="sm"
                variant={selectedTableId === t.id ? "default" : "outline"}
                onClick={() => {
                  setSelectedTableId(t.id);
                  setIsSuccess(false);
                }}
                className="h-8 px-2.5 text-xs"
              >
                M-{t.number} {t.hasBillRequest && "🧾"}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {isSuccess ? (
        /* Success Screen */
        <Card className="mx-auto max-w-md border-emerald-200 bg-emerald-50/50 p-6 text-center shadow-md dark:bg-emerald-950/20">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/60">
            <CheckCircle2 className="size-8 stroke-[2.5]" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-emerald-950 dark:text-emerald-100">
            Transaksi Lunas &amp; Meja Ditutup
          </h2>
          <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">
            Pembayaran untuk Meja {currentTable.number} telah berhasil diproses ke sistem.
          </p>

          <div className="my-5 rounded-lg border border-border bg-card p-3.5 text-left text-xs">
            <div className="flex justify-between py-1 text-muted-foreground">
              <span>Metode</span>
              <span className="font-semibold uppercase text-foreground">{payMethod}</span>
            </div>
            <div className="flex justify-between py-1 text-muted-foreground">
              <span>Total Tagihan</span>
              <span className="font-semibold text-foreground">
                Rp {grandTotal.toLocaleString("id-ID")}
              </span>
            </div>
            {payMethod === "cash" && (
              <>
                <div className="flex justify-between py-1 text-muted-foreground">
                  <span>Uang Diterima</span>
                  <span className="font-semibold text-foreground">
                    Rp {cashGiven.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border/80 pt-1 text-sm font-bold text-emerald-700">
                  <span>Kembalian</span>
                  <span>Rp {changeAmount.toLocaleString("id-ID")}</span>
                </div>
              </>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Button
              className="gap-2 bg-[#09090B] text-xs font-semibold text-white hover:bg-[#09090B]/90"
              onClick={() => toast.info("Perintah cetak dikirim ke printer kasir EPSON...")}
            >
              <Printer className="size-3.5" /> Cetak Struk Pelanggan
            </Button>
            <Button asChild variant="outline" size="sm" className="text-xs">
              <Link href="/pos">Selesai &amp; Kembali ke Floor</Link>
            </Button>
          </div>
        </Card>
      ) : (
        /* Payment Main Grid */
        <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
          {/* Left: Bill Breakdown */}
          <Card className="border-border/80 shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg">Tagihan Meja {currentTable.number}</CardTitle>
                    <Badge variant="outline" className="text-[10px] uppercase">
                      {currentTable.zone}
                    </Badge>
                  </div>
                  <CardDescription className="mt-0.5 text-xs">
                    {currentTable.guestCount ?? 2} Tamu · Dibuka pukul {currentTable.openedAt ?? "12:00"}
                  </CardDescription>
                </div>
                {currentTable.hasBillRequest && (
                  <Badge variant="destructive" className="text-[10px]">
                    Pelanggan Minta Bill
                  </Badge>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              {/* Items List */}
              <div className="max-h-64 space-y-2 overflow-y-auto pr-1 text-xs">
                {currentTable.orders.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-md bg-muted/40 p-2"
                  >
                    <div>
                      <span className="font-semibold text-foreground">
                        {item.qty}x {item.name}
                      </span>
                      <p className="text-[11px] text-muted-foreground">
                        @Rp {item.price.toLocaleString("id-ID")}
                      </p>
                    </div>
                    <span className="font-semibold text-foreground">
                      Rp {(item.price * item.qty).toLocaleString("id-ID")}
                    </span>
                  </div>
                ))}
              </div>

              <Separator />

              {/* Subtotal, Taxes, Total */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal Pesanan</span>
                  <span>Rp {currentTable.subtotal.toLocaleString("id-ID")}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>PB1 Restoran (10%)</span>
                  <span>Rp {pb1.toLocaleString("id-ID")}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Service Charge (5%)</span>
                  <span>Rp {service.toLocaleString("id-ID")}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-foreground">
                  <span>Total yang Harus Dibayar</span>
                  <span className="text-primary">Rp {grandTotal.toLocaleString("id-ID")}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Right: Payment Method & Input */}
          <Card className="border-border/80 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Metode Pembayaran</CardTitle>
              <CardDescription className="text-xs">
                Pilih opsi pembayaran kasir yang digunakan oleh pelanggan
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <Tabs
                value={payMethod}
                onValueChange={(v) => setPayMethod(v as typeof payMethod)}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="cash" className="gap-1.5 text-xs font-semibold">
                    <Banknote className="size-3.5" /> Tunai (Cash)
                  </TabsTrigger>
                  <TabsTrigger value="qris" className="gap-1.5 text-xs font-semibold">
                    <QrCode className="size-3.5" /> QRIS Dinamis
                  </TabsTrigger>
                  <TabsTrigger value="card" className="gap-1.5 text-xs font-semibold">
                    <CreditCardIcon size={14} className="inline-flex" /> Debit / Kartu
                  </TabsTrigger>
                </TabsList>

                {/* Tab: Tunai */}
                <TabsContent value="cash" className="mt-4 space-y-3">
                  <div>
                    <label
                      htmlFor="cash-input"
                      className="text-xs font-semibold text-muted-foreground"
                    >
                      Nominal Uang Diterima
                    </label>
                    <div className="relative mt-1">
                      <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm font-bold text-muted-foreground">
                        Rp
                      </span>
                      <Input
                        id="cash-input"
                        type="number"
                        value={cashGiven || ""}
                        onChange={(e) => setCashGiven(parseInt(e.target.value) || 0)}
                        className="h-11 pl-10 text-base font-bold tracking-tight"
                      />
                    </div>
                  </div>

                  {/* Quick Denominations */}
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_CASH.map((qc) => (
                      <Button
                        key={qc.label}
                        type="button"
                        size="sm"
                        variant={cashGiven === qc.amount ? "default" : "outline"}
                        onClick={() => setCashGiven(qc.amount)}
                        className="h-8 px-2.5 text-xs"
                      >
                        {qc.label}
                      </Button>
                    ))}
                  </div>

                  {/* Kembalian Box */}
                  <div
                    className={`rounded-lg border p-3.5 transition ${
                      isCashSufficient
                        ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                        : "border-rose-200 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span>Kembalian Pelanggan:</span>
                      <span className="text-base font-bold">
                        {isCashSufficient
                          ? `Rp ${changeAmount.toLocaleString("id-ID")}`
                          : "Uang Kurang"}
                      </span>
                    </div>
                  </div>
                </TabsContent>

                {/* Tab: QRIS */}
                <TabsContent value="qris" className="mt-4 space-y-3">
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-6 text-center">
                    <div className="flex size-32 items-center justify-center rounded-lg bg-zinc-900 text-white shadow-inner">
                      <QrCode className="size-24" />
                    </div>
                    <p className="mt-3 text-xs font-semibold text-foreground">
                      QRIS JaMeja Dinamis · Scan via Mobile Banking / E-Wallet
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-primary">
                      Rp {grandTotal.toLocaleString("id-ID")}
                    </p>
                  </div>
                </TabsContent>

                {/* Tab: Kartu / Debit */}
                <TabsContent value="card" className="mt-4 space-y-3">
                  <div>
                    <label
                      htmlFor="edc-input"
                      className="text-xs font-semibold text-muted-foreground"
                    >
                      Nomor Referensi EDC / Approval Code
                    </label>
                    <Input
                      id="edc-input"
                      type="text"
                      placeholder="Contoh: APPR-882914"
                      value={edcRef}
                      onChange={(e) => setEdcRef(e.target.value)}
                      className="mt-1 h-10 text-xs font-mono"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Gesek kartu di mesin EDC kasir, lalu masukkan nomor approval sebagai bukti audit.
                  </p>
                </TabsContent>
              </Tabs>

              {/* Complete Action Button */}
              <Button
                type="button"
                onClick={handleCompletePayment}
                disabled={payMethod === "cash" && !isCashSufficient}
                className="h-11 w-full gap-2 bg-[#09090B] text-sm font-bold text-white transition hover:bg-[#09090B]/90 disabled:opacity-50"
              >
                <CheckCircle2 className="size-4" /> Bayar &amp; Selesaikan Transaksi
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default function PosBayarPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center text-xs text-muted-foreground">
          Memuat kasir pembayaran...
        </div>
      }
    >
      <PaymentContent />
    </Suspense>
  );
}
