import { Loader2 } from "lucide-react";

export default function StaffLoading() {
  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-center gap-3 bg-[#F8F8FA] p-6 text-center dark:bg-zinc-950">
      <div className="border-specular-neutral flex size-11 items-center justify-center rounded-xl bg-white shadow-2xs dark:bg-zinc-900">
        <Loader2 className="size-5 animate-spin text-[#09090B] dark:text-zinc-100" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-[#09090B] dark:text-zinc-100">
          Memuat Workspace Staff...
        </p>
        <p className="text-xs text-[#71717A] dark:text-zinc-400">
          Menyiapkan terminal POS &amp; layanan meja.
        </p>
      </div>
    </div>
  );
}
