/**
 * Detection-signal palette — the single source of truth, in JS, for
 * severity / detection-level color. Values resolve to the `--signal-*` CSS
 * custom properties declared in `globals.css`, so charts, markers, and
 * legends never hardcode a hex color.
 *
 *   L1 = hard rule (red) · L2 = within-session drift (orange)
 *   L3 = NRC/PPM (purple) · envelope = emerald primary signal
 */
export const SIGNAL_COLOR: Record<1 | 2 | 3, string> = {
  1: "var(--signal-l1)",
  2: "var(--signal-l2)",
  3: "var(--signal-l3)",
};

/** Color of the aggregate V2 risk envelope. */
export const SIGNAL_ENVELOPE = "var(--signal-envelope)";

/** Human-readable detection-level labels, used in legends and tooltips. */
export const SIGNAL_LEVEL_LABEL: Record<1 | 2 | 3, string> = {
  1: "Level 1 — hard rule",
  2: "Level 2 — drift",
  3: "Level 3 — NRC/PPM",
};
