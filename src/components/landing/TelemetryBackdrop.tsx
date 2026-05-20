/**
 * Abstract "telemetry" backdrop for the hero — pure CSS/SVG, no client JS.
 *
 * Three restrained layers, stacked behind the hero content:
 *  1. a faint dot-grid (radial-gradient tile)
 *  2. a soft emerald signal glow rising from below
 *  3. a decorative integrity-timeline strip — an SVG signal line that runs
 *     calm, then spikes once, evoking a behavioral discontinuity.
 *
 * Stateless and dependency-free, so it renders as a Server Component.
 */
export function TelemetryBackdrop(): React.JSX.Element {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Layer 1 — faint dot-grid */}
      <div
        className="absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            "radial-gradient(oklch(1 0 0 / 7%) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          maskImage:
            "radial-gradient(ellipse 80% 60% at 50% 28%, #000 0%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 60% at 50% 28%, #000 0%, transparent 78%)",
        }}
      />

      {/* Layer 2 — soft emerald signal glow */}
      <div
        className="absolute -top-32 left-1/2 h-[36rem] w-[64rem] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at center, oklch(0.72 0.17 162 / 14%) 0%, transparent 70%)",
        }}
      />

      {/* Layer 3 — integrity-timeline signal strip */}
      <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
      <svg
        className="absolute inset-x-0 top-1/2 h-24 w-full -translate-y-1/2 text-primary/35"
        viewBox="0 0 1200 96"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M0 48 H180 l24 -3 24 5 24 -4 24 3 24 -2 H540 l30 -34 30 60 30 -52 30 38 H780 l24 -3 24 4 24 -3 24 2 H1200"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* the single spike — the moment behavior diverges */}
        <circle cx="570" cy="14" r="3.5" className="fill-amber-400" />
      </svg>

      {/* Bottom fade into the page background */}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-background" />
    </div>
  );
}
