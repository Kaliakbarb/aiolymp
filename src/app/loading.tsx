import { Loader2 } from "lucide-react";
import { Logo } from "@/components/Logo";

export default function Loading(): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <Logo className="text-lg" />
      <Loader2
        aria-hidden="true"
        className="size-5 animate-spin text-muted-foreground"
      />
      <span className="sr-only">Loading</span>
    </div>
  );
}
