import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";

export default function NotFound(): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 text-center">
      <Logo className="text-lg" />

      <div className="flex flex-col items-center gap-5">
        {/* telemetry status line */}
        <div className="flex items-center gap-2 font-mono text-xs tracking-widest text-muted-foreground uppercase">
          <span className="size-1.5 rounded-full bg-amber-500" />
          <span>Signal lost</span>
        </div>

        {/* status code with faint signal motif */}
        <div className="relative flex items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute size-32 rounded-full border border-border"
          />
          <span
            aria-hidden="true"
            className="absolute size-20 rounded-full border border-border"
          />
          <p className="relative font-mono text-6xl font-semibold tracking-tight tabular-nums">
            404
          </p>
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-semibold">Route not found</h1>
          <p className="max-w-sm text-sm text-muted-foreground">
            No telemetry endpoint matches this address. The page may have been
            moved or never existed.
          </p>
        </div>
      </div>

      <Button asChild>
        <Link href="/">Back to home</Link>
      </Button>
    </div>
  );
}
