"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

/**
 * Polls the session results endpoint and shows a privacy-safe status.
 * Only the HTTP status is observed — never any score, count, or detail.
 */
export function AnalysisStatus({ sessionId }: { sessionId: string }) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;
    const id = setInterval(() => {
      void (async () => {
        try {
          const res = await fetch(`/api/sessions/${sessionId}/results`);
          if (res.status === 200 && active) {
            setDone(true);
            clearInterval(id);
          }
        } catch {
          // Network blip — keep polling on the next tick.
        }
      })();
    }, 2000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [sessionId]);

  if (done) {
    return (
      <div className="flex items-center gap-2.5 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2">
        <CheckCircle2 className="size-4 shrink-0 text-primary" />
        <span className="font-mono text-xs tracking-wide text-primary uppercase">
          Analysis complete
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-border bg-background/60 px-3 py-2">
      <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" />
      <span className="font-mono text-xs tracking-wide text-muted-foreground uppercase">
        Analyzing session…
      </span>
    </div>
  );
}
