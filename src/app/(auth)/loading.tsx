import { Loader2 } from "lucide-react";

export default function AuthLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#F8F8FA]">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
    </div>
  );
}
