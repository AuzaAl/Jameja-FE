"use client";

import { HelpCircle, Mail, Bell, ChevronsUpDown } from "lucide-react";

interface AdminTopbarProps {
  greeting?: string;
  userName?: string;
  userRole?: string;
}

export function AdminTopbar({
  greeting = "Good afternoon, Ana",
  userName = "Ana R.",
  userRole = "Shift · Counter",
}: AdminTopbarProps) {
  return (
    <header className="flex h-[68px] w-full shrink-0 items-center justify-between px-4 py-2.5 select-none lg:px-6">
      {/* Left Title */}
      <h1 className="text-[20px] font-semibold tracking-[-0.5px] text-[#111827]">{greeting}</h1>

      {/* Right Actions & Profile */}
      <div className="flex items-center gap-3.5">
        {/* Icon Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            title="Bantuan / Help"
            className="border-specular-neutral flex h-[32px] w-[32px] items-center justify-center rounded-full bg-white text-zinc-600 shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
          >
            <HelpCircle className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Pesan / Messages"
            className="border-specular-neutral flex h-[32px] w-[32px] items-center justify-center rounded-full bg-white text-zinc-600 shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
          >
            <Mail className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Notifikasi / Notifications"
            className="border-specular-neutral relative flex h-[32px] w-[32px] items-center justify-center rounded-full bg-white text-zinc-600 shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
          >
            <Bell className="h-3.5 w-3.5" />
            <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#EF4444] ring-2 ring-white" />
          </button>
        </div>

        {/* Profile Pill */}
        <div className="flex h-[36px] cursor-pointer items-center gap-2.5 rounded-full py-0.5 pr-1.5 pl-1 transition-colors hover:bg-black/[0.03]">
          <div className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full bg-[#18181B] text-[12px] font-semibold text-white">
            AR
          </div>
          <div className="flex flex-col text-left">
            <span className="text-[13px] leading-[15px] font-semibold text-[#111827]">
              {userName}
            </span>
            <span className="text-[11px] leading-[13px] text-[#8C929E]">{userRole}</span>
          </div>
          <ChevronsUpDown className="ml-0.5 h-3.5 w-3.5 text-zinc-400" />
        </div>
      </div>
    </header>
  );
}
