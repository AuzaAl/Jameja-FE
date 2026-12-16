"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft, X } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { cancelQrServiceRequest } from "@/features/customer/api";
import { useQrRoute } from "@/features/customer/qr-context";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";
import { toApiError } from "@/lib/api-client";

export interface WaiterFeedbackViewProps {
  tableId: string;
}

export function WaiterFeedbackView({ tableId }: WaiterFeedbackViewProps) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableId);
  const { sessionQuery, effectiveToken } = useQrSessionGuard(tableId);
  const { waiterCall, cancelWaiterCall } = useCustomerStore();

  const formattedTable = sessionQuery.data?.table.code ?? qrRoute.tableCode;
  const pendingWaiterRequest =
    sessionQuery.data?.pending_service_requests?.find((r) => r.type === "call_waiter") ?? null;
  const activeRequestId = pendingWaiterRequest?.id ?? waiterCall?.id ?? null;

  const cancelMutation = useMutation({
    mutationFn: async () => {
      if (activeRequestId) {
        await cancelQrServiceRequest(effectiveToken, activeRequestId);
      }
    },
    onSuccess: () => {
      cancelWaiterCall();
      toast.info("Panggilan pelayan dibatalkan.");
      router.push(qrRoute.buildPath("menu") as Route);
    },
    onError: (err) => {
      cancelWaiterCall();
      toast.error(toApiError(err).message);
      router.push(qrRoute.buildPath("menu") as Route);
    },
  });

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA]">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200/80 bg-white/95 px-4 backdrop-blur-md">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex size-9 items-center justify-center rounded-xl text-zinc-700 hover:bg-zinc-100 active:scale-95"
          aria-label="Kembali"
        >
          <ChevronLeft className="size-5" />
        </button>

        <h1 className="text-[16px] font-semibold tracking-tight text-[#09090B]">Panggil Pelayan</h1>

        <div className="size-9" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 pt-10 pb-[60px] text-center">
        <div className="relative flex size-[150px] shrink-0 items-center justify-center select-none">
          <div className="relative size-[176px] shrink-0">
            <Image
              src="/images/cat-chef-feedback.png"
              alt="Pelayan Sedang Menuju Meja"
              fill
              sizes="176px"
              priority
              className="object-contain"
            />
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-[20px] font-semibold tracking-tight text-[#09090B]">
            Pelayan Sedang Menuju Meja
          </h2>
          <p className="mx-auto max-w-[320px] text-[13.5px] leading-relaxed text-[#71717A]">
            Staf kami telah menerima panggilan Anda dan akan segera datang ke Meja {formattedTable}.
          </p>
        </div>

        <button
          type="button"
          disabled={cancelMutation.isPending}
          onClick={() => cancelMutation.mutate()}
          className="border-specular-neutral inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-white px-4 text-[13px] font-semibold whitespace-nowrap text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-[0.98] disabled:opacity-50"
        >
          <X className="size-3.5 text-zinc-700" />
          <span>{cancelMutation.isPending ? "Membatalkan..." : "Batalkan Panggilan"}</span>
        </button>
      </main>

      <footer className="flex justify-center pt-4 pb-8">
        <Link
          href={qrRoute.buildPath("menu") as Route}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zinc-500 transition-colors hover:text-zinc-900"
        >
          <span>Kembali ke Menu Utama</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </footer>
    </div>
  );
}
