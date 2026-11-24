import { Loader2 } from "lucide-react";

export default function CustomerLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA]">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
    </div>
  );
}
