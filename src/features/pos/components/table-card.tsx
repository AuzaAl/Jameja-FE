import { Plus } from "lucide-react";
import {
  BellIcon,
  ClockIcon,
  CookingPotIcon,
  ReceiptIcon,
  UsersIcon,
} from "@/components/icons/animated";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableStatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";
import type { FloorTable } from "../types";

interface TableCardProps {
  table: FloorTable;
  isKasir: boolean;
  onSelect: (table: FloorTable) => void;
  onOpenTable: (table: FloorTable) => void;
}

export function TableCard({ table, isKasir, onSelect, onOpenTable }: TableCardProps) {
  const isAvailable = table.status === "AVAILABLE";
  const hasReadyItems = table.orders.some((o) => o.status === "READY");

  return (
    <Card
      onClick={() => (isAvailable ? onOpenTable(table) : onSelect(table))}
      className={cn(
        "group relative cursor-pointer border transition-all duration-200 select-none",
        "hover:-translate-y-0.5 hover:shadow-md",
        isAvailable
          ? "border-dashed border-border/80 bg-background hover:border-zinc-400"
          : "border-border bg-card shadow-xs",
        table.hasBillRequest && "ring-2 ring-rose-500/80 border-rose-400",
        table.hasCall && "ring-2 ring-amber-400/80 border-amber-300",
      )}
    >
      <CardContent className="flex h-full flex-col justify-between p-4">
        {/* Header: Table No & Status */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-foreground">
                  Meja {table.number}
                </span>
                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase text-muted-foreground">
                  {table.zone}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{table.capacity} Kursi</p>
            </div>
            <TableStatusBadge status={table.status} />
          </div>

          {/* Alerts on table */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {table.hasBillRequest && (
              <Badge variant="destructive" className="h-5 gap-1 text-[10px] font-medium">
                <ReceiptIcon size={12} className="inline-flex" />
                Minta Bill
              </Badge>
            )}
            {table.hasCall && (
              <Badge className="h-5 gap-1 border-transparent bg-amber-500 text-[10px] text-white font-medium">
                <BellIcon size={12} className="inline-flex" />
                Panggilan
              </Badge>
            )}
            {hasReadyItems && (
              <Badge className="h-5 gap-1 border-transparent bg-emerald-600 text-[10px] text-white font-medium">
                <CookingPotIcon size={12} className="inline-flex" />
                Siap Saji
              </Badge>
            )}
          </div>
        </div>

        {/* Body: Session details or Open prompt */}
        <div className="mt-4 border-t border-border/60 pt-3">
          {isAvailable ? (
            <div className="flex items-center justify-between text-xs text-muted-foreground group-hover:text-foreground">
              <span>Siap digunakan</span>
              <span className="flex items-center font-semibold text-primary">
                <Plus className="mr-0.5 size-3.5" /> Buka Meja
              </span>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <UsersIcon size={12} className="inline-flex" /> {table.guestCount ?? 2} tamu
                </span>
                <span className="flex items-center gap-1">
                  <ClockIcon size={12} className="inline-flex" /> {table.durationMinutes ?? 10} mnt
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-1">
                <span className="text-[11px] text-muted-foreground">
                  {table.orders.length} item pesanan
                </span>
                <span className="font-semibold text-foreground">
                  Rp {table.subtotal.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
