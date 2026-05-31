import { cn } from "@/lib/utils";

/**
 * Brand wordmark for Process Integrity Monitor.
 *
 * Renders a compact emerald "signal pulse" glyph — a filled core inside two
 * concentric rings, echoing a live-monitoring ping — followed by the word
 * "Integrity" with its trailing emerald accent dot. Dependency-free and
 * stateless, so it can safely render as a Server Component.
 */
export function Logo(props?: { className?: string }): React.JSX.Element {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1.5 font-semibold tracking-tight",
        props?.className
      )}
    >
      <SignalPulse />
      <span>Integrity</span>
      <span
        aria-hidden="true"
        className="size-2 self-end rounded-full bg-primary"
      />
    </span>
  );
}

/**
 * Inline SVG telemetry mark: an emerald core ringed by two concentric rings,
 * sized in `em` so it scales with the surrounding text. The outer ring
 * breathes slowly — a live monitoring ping — and falls still when the OS
 * "reduce motion" setting is on (handled globally in `globals.css`).
 */
function SignalPulse(): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-[1.15em] self-center text-primary"
      fill="none"
    >
      {/* outer ring — faint, the edge of the signal field */}
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.3"
        className="animate-integrity-ping"
      />
      {/* inner ring — the active ping */}
      <circle
        cx="12"
        cy="12"
        r="6"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.65"
      />
      {/* core — the live source */}
      <circle cx="12" cy="12" r="3" fill="currentColor" />
    </svg>
  );
}
