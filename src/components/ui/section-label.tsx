import { cn } from "@/lib/utils";

interface SectionLabelProps {
  /** The label text — rendered uppercase in the mono face. */
  children: React.ReactNode;
  /** Optional trailing count (e.g. number of items in the section). */
  count?: number | string;
  /** Render a small leading status dot. */
  dot?: boolean;
  /** `muted` (default) for in-app sections, `primary` for marketing eyebrows. */
  tone?: "muted" | "primary";
  className?: string;
}

/**
 * The recurring mono-uppercase section eyebrow used across the app — a
 * landing-page eyebrow, a judge panel header, a dashboard section label.
 * Standardizes tracking, size, and the optional dot + count so every section
 * header reads identically.
 */
export function SectionLabel({
  children,
  count,
  dot = false,
  tone = "muted",
  className,
}: SectionLabelProps): React.JSX.Element {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {dot ? (
        <span
          aria-hidden
          className={cn(
            "size-1.5 rounded-full",
            tone === "primary" ? "bg-primary" : "bg-muted-foreground/50",
          )}
        />
      ) : null}
      <span
        className={cn(
          "font-mono text-[11px] font-medium tracking-wider uppercase",
          tone === "primary" ? "text-primary" : "text-muted-foreground",
        )}
      >
        {children}
      </span>
      {count !== undefined ? (
        <span className="font-mono text-[11px] text-muted-foreground/60 tabular-nums">
          {count}
        </span>
      ) : null}
    </div>
  );
}
