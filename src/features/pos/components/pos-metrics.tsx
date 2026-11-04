import { Card, CardContent } from "@/components/ui/card";
import type { FloorTable } from "../types";

interface PosMetricsProps {
  tables: FloorTable[];
}

export function PosMetrics({ tables }: PosMetricsProps) {
  const total = tables.length;
  const available = tables.filter((t) => t.status === "AVAILABLE").length;
  const occupied = tables.filter(
    (t) => t.status === "OCCUPIED" || t.status === "ORDERING",
  ).length;
  const preparing = tables.filter((t) => t.status === "PREPARING").length;
  const ready = tables.filter((t) => t.status === "READY").length;
  const payment = tables.filter((t) => t.status === "PAYMENT").length;

  const metrics = [
    { label: "Total Meja", value: total, tone: "text-foreground bg-muted/40" },
    { label: "Kosong", value: available, tone: "text-zinc-600 bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-300" },
    { label: "Terisi & Pesan", value: occupied, tone: "text-blue-700 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-300" },
    { label: "Dapur Memasak", value: preparing, tone: "text-amber-800 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300" },
    { label: "Siap Saji", value: ready, tone: "text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300" },
    { label: "Minta Bill / Bayar", value: payment, tone: "text-violet-700 bg-violet-50 dark:bg-violet-950/60 dark:text-violet-300" },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
      {metrics.map((m) => (
        <Card key={m.label} className="border-border/60 shadow-xs">
          <CardContent className="p-3">
            <p className="text-[11px] font-medium text-muted-foreground">{m.label}</p>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-xl font-bold tracking-tight text-foreground">{m.value}</span>
              <span className="text-[10px] text-muted-foreground">meja</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
