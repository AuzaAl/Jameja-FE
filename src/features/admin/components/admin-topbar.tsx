"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import {
  HelpCircle,
  Mail,
  Bell,
  ChevronsUpDown,
  Settings,
  ShieldCheck,
  KeyRound,
  LogOut,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSessionProfile } from "./use-session-profile";

interface AdminTopbarProps {
  greeting?: string;
  userName?: string;
  userRole?: string;
}

export function AdminTopbar({ greeting, userName, userRole }: AdminTopbarProps) {
  const pathname = usePathname();
  const profile = useSessionProfile();
  const displayName = userName ?? profile.name;
  const displayRole = userRole ?? profile.roleLabel;
  const displayGreeting = greeting ?? `Selamat datang, ${displayName}`;
  const isNotifikasiPage = pathname === "/admin/settings/notifikasi";

  return (
    <header className="flex h-[68px] w-full shrink-0 items-center justify-between gap-2 px-4 py-2.5 select-none lg:px-6">
      {/* Left Title */}
      <h1 className="min-w-0 truncate text-[20px] font-semibold tracking-[-0.5px] text-[#09090B]">
        {displayGreeting}
      </h1>

      {/* Right Actions & Profile */}
      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
        {/* Icon Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href={"/admin/settings" as Route}
            title="Bantuan & Pengaturan"
            aria-label="Bantuan & Pengaturan"
            className="border-specular-neutral flex h-[32px] w-[32px] items-center justify-center rounded-full bg-white text-zinc-600 shadow-2xs transition-all hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none active:scale-95"
          >
            <HelpCircle className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={"/admin/laporan" as Route}
            title="Ringkasan Laporan"
            aria-label="Ringkasan Laporan"
            className="border-specular-neutral flex h-[32px] w-[32px] items-center justify-center rounded-full bg-white text-zinc-600 shadow-2xs transition-all hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none active:scale-95"
          >
            <Mail className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={"/admin/settings/notifikasi" as Route}
            title="Preferensi Notifikasi"
            aria-label="Preferensi Notifikasi"
            aria-current={isNotifikasiPage ? "page" : undefined}
            className={
              isNotifikasiPage
                ? "border-specular-status relative flex h-[32px] w-[32px] items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB] shadow-2xs transition-all [--specular-color:#2563EB] focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none active:scale-95"
                : "border-specular-neutral relative flex h-[32px] w-[32px] items-center justify-center rounded-full bg-white text-zinc-600 shadow-2xs transition-all hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none active:scale-95"
            }
          >
            <Bell className="h-3.5 w-3.5" />
            {!isNotifikasiPage && (
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#EF4444] ring-2 ring-white" />
            )}
          </Link>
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
            <DropdownMenuItem asChild>
              <Link href={"/admin/settings" as Route} className="cursor-pointer">
                <Settings className="mr-2 size-4" />
                Pengaturan Sistem
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={"/admin/settings/roles" as Route} className="cursor-pointer">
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
