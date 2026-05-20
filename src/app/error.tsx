"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 text-center">
      <Logo className="text-lg" />

      <div className="flex flex-col items-center gap-5">
        {/* telemetry status line */}
        <div className="flex items-center gap-2 font-mono text-xs tracking-widest text-muted-foreground uppercase">
          <span className="size-1.5 animate-pulse rounded-full bg-destructive" />
          <span>Process interrupted</span>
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
            500
          </p>
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-semibold">Something went wrong</h1>
          <p className="max-w-sm text-sm text-muted-foreground">
            An unexpected error interrupted this view. Your work is safe —
            please retry in a moment.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button asChild variant="outline">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
}
