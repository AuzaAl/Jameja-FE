import { CheckCircle2, Info, Pencil, Printer, RotateCcw, Trash2, XCircle } from "lucide-react";
import { toast, type ExternalToast } from "sonner";

export type ToastActionContext =
  "save" | "edit" | "delete" | "reject" | "restore" | "print" | "info";

const CONTEXT_ICONS: Record<ToastActionContext, React.ReactNode> = {
  save: (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center text-[#059669] dark:text-emerald-400">
      <CheckCircle2 className="h-[18px] w-[18px]" />
    </span>
  ),
  edit: (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center text-[#2563EB] dark:text-blue-400">
      <Pencil className="h-[18px] w-[18px]" />
    </span>
  ),
  delete: (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center text-[#DC2626] dark:text-rose-400">
      <Trash2 className="h-[18px] w-[18px]" />
    </span>
  ),
  reject: (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center text-[#DC2626] dark:text-rose-400">
      <XCircle className="h-[18px] w-[18px]" />
    </span>
  ),
  restore: (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center text-[#D97706] dark:text-amber-400">
      <RotateCcw className="h-[18px] w-[18px]" />
    </span>
  ),
  print: (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center text-[#09090B] dark:text-zinc-200">
      <Printer className="h-[18px] w-[18px]" />
    </span>
  ),
  info: (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center text-[#2563EB] dark:text-blue-400">
      <Info className="h-[18px] w-[18px]" />
    </span>
  ),
};

/**
 * Trigger a contextual toast where only the icon carries semantic color (no colored background).
 * `toast.success(...)` remains untouched and keeps the cat illustration.
 */
export function toastAction(
  context: ToastActionContext,
  title: string,
  options?: Omit<ExternalToast, "icon">,
) {
  return toast(title, {
    ...options,
    icon: CONTEXT_ICONS[context],
  });
}
