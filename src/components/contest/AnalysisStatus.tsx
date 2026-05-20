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
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <CheckCircle2 className="size-4 text-emerald-500" />
        <span>Analysis complete</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <Loader2 className="size-4 animate-spin" />
      <span>Analyzing your session…</span>
    </div>
  );
}
