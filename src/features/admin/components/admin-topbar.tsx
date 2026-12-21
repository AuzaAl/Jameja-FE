"use client";

import Link from "next/link";
import type { Route } from "next";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  Bell,
  ChevronsUpDown,
  HelpCircle,
  KeyRound,
  Keyboard,
  LogOut,
  Mail,
  Receipt,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { fetchMenus } from "@/features/admin/menu/api";
import { useSession } from "@/features/auth/hooks";
import { fetchServiceRequests } from "@/features/pos/api";
import { useOperationalAlerts } from "@/features/pos/hooks/use-operational-alerts";
import { queryKeys } from "@/lib/query-keys";
import { useSessionProfile } from "./use-session-profile";

interface AdminTopbarProps {
  greeting?: string;
  userName?: string;
  userRole?: string;
}

export function AdminTopbar({ greeting, userName, userRole }: AdminTopbarProps) {
  const profile = useSessionProfile();
  const { user, currentOutlet } = useSession();

  const displayName = userName ?? profile.name;
  const displayRole = userRole ?? profile.roleLabel;
  const displayGreeting = greeting ?? `Selamat datang, ${displayName}`;
  const isSupervisor = profile.role === "supervisor" || user?.role === "supervisor";
  const hasOutlet = Boolean(currentOutlet?.id);

  const pendingRequestsQuery = useQuery({
    queryKey: [...queryKeys.tables.all, "topbar-service-requests", currentOutlet?.id],
    queryFn: () => fetchServiceRequests({ status: "pending" }),
    enabled: hasOutlet && Boolean(user),
    staleTime: 15_000,
  });

  const menusQuery = useQuery({
    queryKey: queryKeys.menu.list(),
    queryFn: fetchMenus,
    enabled: Boolean(user),
    staleTime: 30_000,
  });

  const alertsQuery = useOperationalAlerts({
    audience: "all",
    enabled: hasOutlet && Boolean(user),
  });

  const pendingRequests = pendingRequestsQuery.data ?? [];
  const operationalAlerts = (alertsQuery.data ?? []).filter(
    (a) => a.rule !== "service_request.overdue",
  );
  const soldOutMenus = (menusQuery.data ?? []).filter((m) => !m.is_available || m.is_sold_out);
  const totalAlerts = pendingRequests.length + soldOutMenus.length + operationalAlerts.length;

  return (
    <header className="flex h-[68px] w-full shrink-0 items-center justify-between gap-2 px-4 py-2.5 select-none lg:px-6">
      {/* Left Title */}
      <h1 className="min-w-0 truncate text-[20px] font-semibold tracking-[-0.5px] text-[#09090B]">
        {displayGreeting}
      </h1>

      {/* Right Actions & Profile */}
      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
        {/* Icon Actions matching actual icon intent */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* 1. Help & Shortcuts */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                title="Bantuan & Pintasan Keyboard"
                aria-label="Bantuan & Pintasan"
                className="border-specular-neutral flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-full bg-white text-zinc-600 shadow-2xs transition-all hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none active:scale-95"
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 p-2">
              <DropdownMenuLabel className="text-xs font-semibold text-[#09090B]">
                Panduan &amp; Pintasan Cepat
              </DropdownMenuLabel>
              <div className="space-y-1.5 px-2 py-1.5 text-[11.5px] text-[#52525B]">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Keyboard className="size-3.5 text-zinc-400" />
                    Cari navigasi sidebar
                  </span>
                  <kbd className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-700">
                    ⌘K
                  </kbd>
                </div>
                <div className="flex items-center justify-between">
                  <span>Alur utama</span>
                  <span className="font-medium text-zinc-800">Meja → Order → KDS → Bayar</span>
                </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href={"/supervisor" as Route} className="cursor-pointer text-xs">
                  <ShieldCheck className="mr-2 size-3.5" />
                  Buka Ringkasan Supervisor
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={"/pos" as Route} className="cursor-pointer text-xs">
                  <Receipt className="mr-2 size-3.5" />
                  Buka Terminal Kasir (POS)
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* 2. Inbox Permintaan Tamu / Layanan Meja */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                title="Inbox Layanan Meja (Panggilan & Minta Bill)"
                aria-label="Inbox Layanan Meja"
                className="border-specular-neutral relative flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-full bg-white text-zinc-600 shadow-2xs transition-all hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none active:scale-95"
              >
                <Mail className="h-3.5 w-3.5" />
                {pendingRequests.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2563EB] px-1 text-[9.5px] font-bold text-white tabular-nums ring-2 ring-white">
                    {pendingRequests.length}
                  </span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72 p-2">
              <DropdownMenuLabel className="flex items-center justify-between text-xs font-semibold text-[#09090B]">
                <span>Inbox Layanan Meja</span>
                <span className="text-[11px] font-normal text-[#71717A] tabular-nums">
                  {pendingRequests.length} aktif
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {pendingRequests.length === 0 ? (
                <div className="px-2 py-4 text-center text-[12px] text-[#71717A]">
                  Belum ada panggilan pelayan atau permintaan bill aktif.
                </div>
              ) : (
                <div className="max-h-56 space-y-1 overflow-y-auto py-1">
                  {pendingRequests.slice(0, 5).map((req) => (
                    <DropdownMenuItem key={req.id} asChild>
                      <Link
                        href={
                          (req.type === "request_bill"
                            ? "/pos/minta-bill"
                            : "/admin/transaksi?tab=sesi") as Route
                        }
                        className="flex cursor-pointer items-start justify-between gap-2 rounded-md p-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-semibold text-[#09090B]">
                            {req.type === "request_bill" ? "Minta Bill" : "Panggil Pelayan"} · Meja{" "}
                            {req.table?.code ?? "-"}
                          </p>
                          <p className="truncate text-[11px] text-[#71717A]">
                            {req.notes?.trim() || "Menunggu tindak lanjut staf"}
                          </p>
                        </div>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </div>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link
                  href={"/admin/transaksi?tab=sesi" as Route}
                  className="cursor-pointer justify-center text-xs font-medium text-[#2563EB]"
                >
                  Lihat Sesi Meja Aktif
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* 3. Live Operational Alerts Bell */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                title="Notifikasi Operasional"
                aria-label="Notifikasi Operasional"
                className="border-specular-neutral relative flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-full bg-white text-zinc-600 shadow-2xs transition-all hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none active:scale-95"
              >
                <Bell className="h-3.5 w-3.5" />
                {totalAlerts > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#EF4444] ring-2 ring-white" />
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72 p-2">
              <DropdownMenuLabel className="flex items-center justify-between text-xs font-semibold text-[#09090B]">
                <span>Notifikasi Operasional</span>
                <span className="text-[11px] font-normal text-[#71717A] tabular-nums">
                  {totalAlerts} peringatan
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {totalAlerts === 0 ? (
                <div className="px-2 py-4 text-center text-[12px] text-[#71717A]">
                  Semua operasional outlet normal. Tidak ada peringatan aktif.
                </div>
              ) : (
                <div className="space-y-1 py-1">
                  {operationalAlerts.slice(0, 4).map((alert) => (
                    <DropdownMenuItem key={alert.id} asChild>
                      <Link
                        href={"/pos" as Route}
                        className="flex cursor-pointer flex-col items-start gap-0.5 rounded-md p-2 text-xs"
                      >
                        <span className="font-semibold text-[#09090B]">{alert.title}</span>
                        <span className="text-[11px] text-[#71717A]">{alert.message}</span>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                  {soldOutMenus.length > 0 && (
                    <DropdownMenuItem asChild>
                      <Link
                        href={"/admin/menu" as Route}
                        className="flex cursor-pointer items-center gap-2 rounded-md p-2 text-xs"
                      >
                        <AlertTriangle className="size-3.5 shrink-0 text-amber-600" />
                        <span>
                          <strong>{soldOutMenus.length}</strong> menu berstatus Habis / Sold Out
                        </span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {pendingRequests.length > 0 && (
                    <DropdownMenuItem asChild>
                      <Link
                        href={"/pos/minta-bill" as Route}
                        className="flex cursor-pointer items-center gap-2 rounded-md p-2 text-xs"
                      >
                        <Users className="size-3.5 shrink-0 text-[#2563EB]" />
                        <span>
                          <strong>{pendingRequests.length}</strong> permintaan layanan meja aktif
                        </span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                </div>
              )}
              {!isSupervisor && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link
                      href={"/admin/settings/notifikasi" as Route}
                      className="cursor-pointer justify-center text-xs font-medium text-[#2563EB]"
                    >
                      Atur Preferensi Notifikasi
                    </Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Profile Pill Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex h-[36px] cursor-pointer items-center gap-2.5 rounded-full py-0.5 pr-1.5 pl-1 transition-colors hover:bg-black/[0.03] focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none"
            >
              <div className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full bg-[#18181B] text-[12px] font-semibold text-white">
                {profile.initials}
              </div>
              <div className="hidden flex-col text-left sm:flex">
                <span className="text-[13px] leading-[15px] font-semibold text-[#111827]">
                  {displayName}
                </span>
                <span className="text-[11px] leading-[13px] text-[#8C929E]">{displayRole}</span>
              </div>
              <ChevronsUpDown className="ml-0.5 h-3.5 w-3.5 text-zinc-400" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
              Akun &amp; Outlet
            </DropdownMenuLabel>
            {!isSupervisor && (
              <DropdownMenuItem asChild>
                <Link href={"/admin/settings" as Route} className="cursor-pointer">
                  <Settings className="mr-2 size-4" />
                  Pengaturan Sistem
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem asChild>
              <Link href={"/admin/user?tab=peran" as Route} className="cursor-pointer">
                <ShieldCheck className="mr-2 size-4" />
                Matriks Hak Akses
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={"/auth/ganti-password" as Route} className="cursor-pointer">
                <KeyRound className="mr-2 size-4" />
                Ganti Password
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className="text-rose-600 focus:text-rose-600">
              <Link href={"/auth/logout" as Route} className="cursor-pointer">
                <LogOut className="mr-2 size-4" />
                Keluar
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
