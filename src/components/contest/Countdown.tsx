"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";

function format(ms: number): string {
  const total = Math.floor(ms / 1000);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (n: number) => n.toString().padStart(2, "0");
  const clock = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return days > 0 ? `${days}d ${clock}` : clock;
}

/** Live countdown to an ISO target timestamp. Renders "Ended" once passed. */
export function Countdown({
  target,
  className,
}: {
  target: string;
  className?: string;
}) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setRemaining(new Date(target).getTime() - Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  if (remaining === null) {
    return (
      <span
        className={cn(
          "font-mono text-sm tracking-tight text-muted-foreground tabular-nums",
          className,
        )}
      >
        --:--:--
      </span>
    );
  }
  if (remaining <= 0) {
    return (
      <span
        className={cn(
          "font-mono text-sm tracking-tight text-muted-foreground uppercase",
          className,
        )}
      >
        Ended
      </span>
    );
  }
  return (
    <span
      className={cn(
        "font-mono text-sm tracking-tight tabular-nums",
        className,
      )}
    >
      {format(remaining)}
    </span>
  );
}
