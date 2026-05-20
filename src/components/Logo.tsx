import { cn } from "@/lib/utils";

/**
 * Brand wordmark for Process Integrity Monitor.
 *
 * Renders the word "Integrity" with an emerald accent dot. Dependency-free
 * and stateless, so it can safely render as a Server Component.
 */
export function Logo(props?: { className?: string }): React.JSX.Element {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1 font-semibold tracking-tight",
        props?.className
      )}
    >
      <span>Integrity</span>
      <span
        aria-hidden="true"
        className="size-2 self-end rounded-full bg-emerald-500"
      />
    </span>
  );
}
