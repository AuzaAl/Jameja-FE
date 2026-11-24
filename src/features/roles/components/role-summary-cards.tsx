"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UsersIcon, ReceiptIcon } from "@/components/icons/animated";
import { ShieldCheck, Lock, SlidersHorizontal } from "lucide-react";
import { ROLE_INFOS, PERMISSIONS, PERMISSION_CATEGORIES } from "../data";

interface RoleSummaryCardsProps {
  hasUnsavedChanges: boolean;
}

export function RoleSummaryCards({ hasUnsavedChanges }: RoleSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {/* Total Roles */}
      <Card className="border-specular-neutral shadow-xs">
        <CardContent className="flex items-center gap-3.5 p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300">
            <UsersIcon size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">Total Role Sistem</p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-xl font-bold tracking-tight text-foreground">
                {ROLE_INFOS.length} Role
              </span>
              <span className="text-[11px] text-muted-foreground">Aktif</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Total Permissions */}
      <Card className="border-specular-neutral shadow-xs">
        <CardContent className="flex items-center gap-3.5 p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-300">
            <SlidersHorizontal className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">Hak Akses Tersedia</p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-xl font-bold tracking-tight text-foreground">
                {PERMISSIONS.length} Izin
              </span>
              <span className="text-[11px] text-muted-foreground">
                ({PERMISSION_CATEGORIES.length} Modul)
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Superadmin Protection */}
      <Card className="border-specular-neutral shadow-xs">
        <CardContent className="flex items-center gap-3.5 p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300">
            <ShieldCheck className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">Proteksi Superadmin</p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <Badge
                variant="outline"
                className="border-specular-status h-5 gap-1 bg-emerald-50/50 text-[10px] font-semibold text-emerald-800 [--specular-color:#10B981] dark:bg-emerald-950/30 dark:text-emerald-300"
              >
                <Lock className="size-2.5" /> Role Owner Terkunci
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sync Status */}
      <Card className="border-specular-neutral shadow-xs">
        <CardContent className="flex items-center gap-3.5 p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
            <ReceiptIcon size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">Status Konfigurasi</p>
            <div className="mt-0.5 flex items-baseline gap-2">
              {hasUnsavedChanges ? (
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                  Ada Perubahan Belum Disimpan
                </span>
              ) : (
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  Tersinkronisasi &amp; Aman
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
