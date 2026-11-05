import { Card, CardContent } from "@/components/ui/card";
import type { FloorTable } from "../types";

interface PosMetricsProps {
  tables: FloorTable[];
}

export function PosMetrics({ tables }: PosMetricsProps) {
  const total = tables.length;
  const available = tables.filter((t) => t.status === "AVAILABLE").length;
  const occupied = tables.filter(
    (t) => t.status === "OCCUPIED" || t.status === "CALLING" || t.status === "SELECTED",
  ).length;
  const billed = tables.filter((t) => t.status === "BILLED").length;
  const reserved = tables.filter((t) => t.status === "RESERVED").length;
  const dirty = tables.filter((t) => t.status === "DIRTY" || t.status === "BLOCKED").length;

  const metrics = [
    { label: "Total Meja", value: total, tone: "text-foreground bg-muted/40" },
    {
      label: "Kosong (Available)",
      value: available,
      tone: "text-zinc-600 bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-300",
    },
    {
      label: "Terisi (Occupied)",
      value: occupied,
      tone: "text-amber-800 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300",
    },
    {
      label: "Minta Bill (Billed)",
      value: billed,
      tone: "text-rose-700 bg-rose-50 dark:bg-rose-950/60 dark:text-rose-300",
    },
    {
      label: "Dipesan (Reserved)",
      value: reserved,
      tone: "text-purple-700 bg-purple-50 dark:bg-purple-950/60 dark:text-purple-300",
    },
    {
      label: "Kotor / Blokir",
      value: dirty,
      tone: "text-slate-700 bg-slate-100 dark:bg-slate-800 dark:text-slate-300",
    },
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
