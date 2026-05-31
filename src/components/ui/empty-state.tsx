import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  /** Optional icon, shown in a ringed chip above the title. */
  icon?: LucideIcon;
  /** Short, sentence-case headline. */
  title: string;
  /** Optional supporting line — keep it to one sentence. */
  description?: string;
  /** Optional action (button / link) rendered below the copy. */
  action?: React.ReactNode;
  className?: string;
}

/**
 * Themed empty / placeholder block — a dashed hairline frame with an optional
 * ringed icon chip. Replaces bare placeholder strings so every "nothing here"
 * state reads as intentional, matching the monitoring-console aesthetic of
 * the system pages (`error.tsx`, `not-found.tsx`).
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps): React.JSX.Element {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card/40 px-6 py-10 text-center",
        className,
      )}
    >
      {Icon ? (
        <span
          aria-hidden
          className="inline-flex size-9 items-center justify-center rounded-lg bg-secondary text-muted-foreground ring-1 ring-white/5"
        >
          <Icon className="size-4.5" />
        </span>
      ) : null}
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {description ? (
          <p className="mx-auto max-w-xs text-xs leading-relaxed text-muted-foreground text-pretty">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
