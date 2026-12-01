"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { ArrowLeft, Check, ChevronRight, Inbox } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BellIcon, ClockIcon, CookingPotIcon, ReceiptIcon } from "@/components/icons/animated";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { useSession } from "@/features/auth/hooks";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import {
  fetchCashierInbox,
  fetchOrders,
  fetchServiceRequests,
  updateOrderStatus,
  updateServiceRequestStatus,
} from "../api";
import { useOutletRealtime } from "../hooks/use-outlet-realtime";

interface InboxItem {
  id: string;
  sourceId: number;
  orderId?: number;
  tableNumber: string;
  zone: string;
  type: "bill" | "call" | "ready";
  title: string;
  description: string;
  timeAgo: string;
  total?: number;
}

export function PosMintaBillView() {
  const queryClient = useQueryClient();
  const { currentOutlet } = useSession();
  const [activeTab, setActiveTab] = useState<string>("all");

  useOutletRealtime({
    outletId: currentOutlet?.id,
    listenCashier: true,
    listenWaiter: true,
    listenOrders: true,
  });

  const billInboxQuery = useQuery({
    queryKey: queryKeys.customerRequests.list({ status: "pending", type: "request_bill" } as {
      status?: string;
    }),
    queryFn: fetchCashierInbox,
  });

  const callsQuery = useQuery({
    queryKey: queryKeys.customerRequests.list({ status: "pending", type: "call_waiter" } as {
      status?: string;
    }),
    queryFn: () => fetchServiceRequests({ type: "call_waiter", status: "pending" }),
  });

  const readyOrdersQuery = useQuery({
    queryKey: queryKeys.orders.list({ status: "ready" }),
    queryFn: () => fetchOrders({ status: "ready", per_page: 50 }),
  });

  const items: InboxItem[] = useMemo(() => {
    const bills: InboxItem[] = (billInboxQuery.data ?? []).map((req) => ({
      id: `bill-${req.id}`,
      sourceId: req.id,
      orderId: req.session?.id,
      tableNumber: req.table?.code ?? "-",
      zone: req.table?.status_label ?? "Dine-in",
      type: "bill",
      title: req.type_label ?? "Permintaan Bill Kasir",
      description: req.notes?.trim() || "Pelanggan meminta penyelesaian pembayaran di kasir.",
      timeAgo: `${req.request_count ?? 1}x`,
      total: req.session?.total_amount,
    }));

    const calls: InboxItem[] = (callsQuery.data ?? []).map((req) => ({
      id: `call-${req.id}`,
      sourceId: req.id,
      orderId: req.session?.id,
      tableNumber: req.table?.code ?? "-",
      zone: "Service",
      type: "call",
      title: req.type_label ?? "Panggilan Pelayan",
      description: req.notes?.trim() || "Tamu membutuhkan bantuan staf di meja.",
      timeAgo: `${req.request_count ?? 1}x`,
    }));

    const ready: InboxItem[] = (readyOrdersQuery.data ?? []).map((ord) => ({
      id: `ready-${ord.id}`,
      sourceId: ord.id,
      orderId: ord.id,
      tableNumber: ord.dining_table?.code ?? "-",
      zone: "Kitchen / Bar",
      type: "ready",
      title: `Pesanan ${ord.code} Siap Diantar`,
      description:
        (ord.items ?? [])
          .filter((i) => !i.voided_at)
          .map((i) => `${i.quantity}x ${i.menu_name}`)
          .join(", ") || "Hidangan siap disajikan.",
      timeAgo: "Ready",
    }));

    return [...bills, ...calls, ...ready];
  }, [billInboxQuery.data, callsQuery.data, readyOrdersQuery.data]);

  const resolveMutation = useMutation({
    mutationFn: async (item: InboxItem) => {
      if (item.type === "ready") {
        await updateOrderStatus(item.sourceId, "served");
      } else {
        await updateServiceRequestStatus(item.sourceId, "completed");
      }
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.customerRequests.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
      ]);
      toast.success("Notifikasi berhasil ditangani.");
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const filteredItems = items.filter((item) =>
    activeTab === "all" ? true : item.type === activeTab,
  );

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
            <Link href="/pos">
              <ArrowLeft className="size-3.5" /> Kembali ke Floor Meja
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Inbox Kasir &amp; Notifikasi Lantai
            </h1>
            <p className="text-xs text-muted-foreground">
              Permintaan bill (Tunai/EDC/E-Wallet), panggilan pelayan, dan pesanan siap antar
            </p>
          </div>
        </div>

        <Badge variant="outline" className="text-xs font-semibold tabular-nums">
          {items.length} Notifikasi Aktif
        </Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all" className="text-xs font-semibold tabular-nums">
            Semua ({items.length})
          </TabsTrigger>
          <TabsTrigger value="bill" className="gap-1.5 text-xs font-semibold tabular-nums">
            <ReceiptIcon size={14} className="inline-flex text-rose-500" /> Minta Bill (
            {items.filter((i) => i.type === "bill").length})
          </TabsTrigger>
          <TabsTrigger value="call" className="gap-1.5 text-xs font-semibold tabular-nums">
            <BellIcon size={14} className="inline-flex text-amber-500" /> Panggilan (
            {items.filter((i) => i.type === "call").length})
          </TabsTrigger>
          <TabsTrigger value="ready" className="gap-1.5 text-xs font-semibold tabular-nums">
            <CookingPotIcon size={14} className="inline-flex text-emerald-500" /> Siap Saji (
            {items.filter((i) => i.type === "ready").length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4 space-y-3">
          {filteredItems.length === 0 ? (
            <EmptyState
              icon={<Inbox className="size-6 text-muted-foreground" />}
              title="Tidak ada notifikasi aktif"
              description="Semua permintaan pada kategori ini telah ditangani."
            />
          ) : (
            filteredItems.map((item) => (
              <Card
                key={item.id}
                className={`transition hover:shadow-xs ${
                  item.type === "bill"
                    ? "border-specular-status bg-rose-50/30 [--specular-color:#F43F5E] dark:bg-rose-950/20"
                    : item.type === "call"
                      ? "border-specular-status bg-amber-50/30 [--specular-color:#F59E0B] dark:bg-amber-950/20"
                      : "border-specular-status bg-emerald-50/30 [--specular-color:#10B981] dark:bg-emerald-950/20"
                }`}
              >
                <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                        item.type === "bill"
                          ? "bg-rose-100 text-rose-700"
                          : item.type === "call"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {item.type === "bill" && <ReceiptIcon size={20} />}
                      {item.type === "call" && <BellIcon size={20} />}
                      {item.type === "ready" && <CookingPotIcon size={20} />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-foreground">
                          Meja {item.tableNumber}
                        </span>
                        <Badge variant="outline" className="text-[10px] uppercase">
                          {item.zone}
                        </Badge>
                        <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                          <ClockIcon size={12} className="inline-flex" /> {item.timeAgo}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-foreground">{item.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
                      {typeof item.total === "number" && (
                        <p className="mt-1 font-mono text-xs font-bold text-foreground tabular-nums">
                          Tagihan: Rp {item.total.toLocaleString("id-ID")}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {item.type === "bill" ? (
                      <Button
                        asChild
                        size="sm"
                        className="border-specular-primary gap-1.5 bg-[#09090B] text-xs font-semibold text-white hover:bg-[#09090B]/90"
                      >
                        <Link
                          href={
                            (item.orderId
                              ? `/pos/bayar?orderId=${item.orderId}`
                              : `/pos/bayar?meja=${item.tableNumber}`) as Route
                          }
                        >
                          <span>Proses Bayar</span>
                          <ChevronRight className="size-3.5" />
                        </Link>
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        disabled={resolveMutation.isPending}
                        onClick={() => resolveMutation.mutate(item)}
                        className="gap-1.5 text-xs font-semibold"
                      >
                        <Check className="size-3.5" /> Tandai Selesai
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={resolveMutation.isPending}
                      onClick={() => resolveMutation.mutate(item)}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      Tutup
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
