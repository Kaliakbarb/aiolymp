import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/** Accent encodes what the metric *means* — not decoration. */
type StatAccent = "default" | "primary" | "amber" | "red";

interface StatTileProps {
  /** Short mono-uppercase metric label. */
  label: string;
  /** The metric value — usually a number. */
  value: React.ReactNode;
  /** Optional one-line context under the value. */
  hint?: string;
  /** Signal accent: emerald for good, amber for pending, red for flagged. */
  accent?: StatAccent;
  /** Optional trailing icon. */
  icon?: LucideIcon;
  className?: string;
}

const ACCENT_VALUE: Record<StatAccent, string> = {
  default: "text-foreground",
  primary: "text-primary",
  amber: "text-amber-400",
  red: "text-red-400",
};

const ACCENT_BAR: Record<StatAccent, string> = {
  default: "bg-border",
  primary: "bg-primary",
  amber: "bg-amber-400",
  red: "bg-red-400",
};

/**
 * A single metric tile for dashboard / console summary rows. A thin accent
 * rail on the left gives the row real hierarchy instead of four identical
 * boxes — the accent reflects the metric's meaning (pending = amber,
 * reviewed = emerald, flagged = red).
 */
export function StatTile({
  label,
  value,
  hint,
  accent = "default",
  icon: Icon,
  className,
}: StatTileProps): React.JSX.Element {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-border bg-card px-4 py-3 ring-1 ring-white/5",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn("absolute inset-y-0 left-0 w-0.5", ACCENT_BAR[accent])}
      />
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
          {label}
        </span>
        {Icon ? (
          <Icon className="size-3.5 text-muted-foreground/60" aria-hidden />
        ) : null}
      </div>
      <p
        className={cn(
          "mt-1.5 font-mono text-2xl leading-none tabular-nums",
          ACCENT_VALUE[accent],
        )}
      >
        {value}
      </p>
      {hint ? (
        <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
