"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ChevronRight, Inbox } from "lucide-react";
import { BellIcon, ClockIcon, CookingPotIcon, ReceiptIcon } from "@/components/icons/animated";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/empty-state";

interface InboxItem {
  id: string;
  tableNumber: string;
  zone: string;
  type: "bill" | "call" | "ready";
  title: string;
  description: string;
  timeAgo: string;
  total?: number;
}

const INITIAL_INBOX: InboxItem[] = [
  {
    id: "inbox-1",
    tableNumber: "04",
    zone: "Indoor",
    type: "bill",
    title: "Permintaan Cetak / Pembayaran Bill",
    description: "Pelanggan meminta nota pembayaran di kasir.",
    timeAgo: "2 menit lalu",
    total: 358800,
  },
  {
    id: "inbox-2",
    tableNumber: "05",
    zone: "Outdoor",
    type: "call",
    title: "Panggilan Pelayan di Meja",
    description: "Pelanggan membutuhkan bantuan staf atau alat makan tambahan.",
    timeAgo: "4 menit lalu",
  },
  {
    id: "inbox-3",
    tableNumber: "03",
    zone: "Indoor",
    type: "ready",
    title: "Makanan Siap Diantar dari Dapur",
    description: "Ayam Bakar Madu (2x) sudah selesai dimasak oleh Kitchen Station.",
    timeAgo: "1 menit lalu",
  },
  {
    id: "inbox-4",
    tableNumber: "09",
    zone: "VIP Lounge",
    type: "ready",
    title: "Minuman Siap Diantar dari Bar",
    description: "Aneka Jus Segar (6x) sudah siap di station bar minuman.",
    timeAgo: "5 menit lalu",
  },
];

export function PosMintaBillView() {
  const [items, setItems] = useState<InboxItem[]>(INITIAL_INBOX);
  const [activeTab, setActiveTab] = useState<string>("all");

  function handleDismiss(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
    toast.success("Notifikasi berhasil ditangani.");
  }

  const filteredItems = items.filter((item) => {
    if (activeTab === "all") return true;
    return item.type === activeTab;
  });

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
            <Link href="/pos">
              <ArrowLeft className="size-3.5" /> Kembali ke Floor Meja
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Inbox Permintaan &amp; Notifikasi Lantai
            </h1>
            <p className="text-xs text-muted-foreground">
              Pantau permintaan bill pelanggan, panggilan pelayan, dan makanan siap antar
            </p>
          </div>
        </div>

        <Badge variant="outline" className="text-xs font-semibold tabular-nums">
          {items.length} Notifikasi Aktif
        </Badge>
      </div>

      {/* Filter Tabs */}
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
                          ? "bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-200"
                          : item.type === "call"
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-200"
                            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-200"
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
                      {item.total && (
                        <p className="mt-1 font-mono text-xs font-bold text-foreground tabular-nums">
                          Estimasi Tagihan: Rp {item.total.toLocaleString("id-ID")}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {item.type === "bill" ? (
                      <Button
                        asChild
                        size="sm"
                        className="border-specular-primary gap-1.5 bg-[#09090B] text-xs font-semibold text-white hover:bg-[#09090B]/90"
                      >
                        <Link href="/pos/bayar">
                          <span>Proses Bayar</span>
                          <ChevronRight className="size-3.5" />
                        </Link>
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleDismiss(item.id)}
                        className="gap-1.5 text-xs font-semibold"
                      >
                        <Check className="size-3.5" /> Tandai Selesai
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDismiss(item.id)}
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
