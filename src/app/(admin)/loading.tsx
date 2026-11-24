export default function AdminLoading() {
  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-[#F8F8FA] p-6 dark:bg-zinc-950">
      <div className="flex flex-col items-center gap-3">
        <div className="size-7 animate-spin rounded-full border-2 border-[#E4E4E7] border-t-[#09090B] dark:border-zinc-800 dark:border-t-zinc-100" />
        <p className="text-xs font-medium text-[#71717A] dark:text-zinc-400">
          Memuat panel admin...
        </p>
      </div>
    </div>
  );
}
