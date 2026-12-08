"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { ChevronLeft, Search } from "lucide-react";
import { WaiterMobileShell, WAITER_CARD_BORDER } from "./waiter-mobile-shell";
import { WAITER_RECENT_SEARCHES } from "../mock-data";

export function WaiterOrderSearchEmptyView() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function submitSearch(term: string) {
    const cleaned = term.trim();
    if (!cleaned) return;
    router.push(`/waiter/order/search?q=${encodeURIComponent(cleaned)}` as Route);
  }

  return (
    <WaiterMobileShell
      hideBottomNav
      customHeader={
        <header className="shrink-0 border-b border-[#E4E4E7] bg-white p-4 md:px-6">
          <div className="mx-auto flex w-full max-w-4xl items-center gap-2.5">
            <Link
              href={"/waiter/order" as Route}
              style={{
                background:
                  "linear-gradient(#F8F8FA, #F8F8FA) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
                border: "1px solid transparent",
              }}
              className="flex size-[44px] shrink-0 items-center justify-center rounded-[12px] text-[#09090B]"
              title="Kembali"
            >
              <ChevronLeft className="size-5" />
            </Link>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitSearch(query);
              }}
              style={{
                background:
                  "linear-gradient(#F8F8FA, #F8F8FA) padding-box, linear-gradient(to bottom, #2563EB 0%, rgba(37,99,235,0.10) 100%) border-box",
                border: "1px solid transparent",
              }}
              className="flex h-[44px] flex-1 items-center gap-2 rounded-[12px] px-3"
            >
              <Search className="size-4 shrink-0 text-[#2563EB]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ketik nama menu..."
                autoFocus
                className="w-full bg-transparent text-[14px] font-normal text-[#09090B] placeholder:text-[#71717A] focus:outline-none"
              />
            </form>
          </div>
        </header>
      }
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-3.5 p-4 md:p-6">
        <span className="text-[14px] font-semibold text-[#09090B]">Pencarian Terakhir</span>

        <div className="flex flex-wrap gap-2">
          {WAITER_RECENT_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => submitSearch(term)}
              style={WAITER_CARD_BORDER}
              className="flex h-[36px] cursor-pointer items-center justify-center rounded-full px-3 text-[12px] font-medium text-[#09090B] transition hover:bg-[#FAFAFA] active:scale-[0.98]"
            >
              {term}
            </button>
          ))}
        </div>
      </div>
    </WaiterMobileShell>
  );
}
