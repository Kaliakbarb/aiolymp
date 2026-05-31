"use client";

import { SIGNAL_COLOR } from "@/lib/signal";

/**
 * Custom SVG dot used as the `shape` for the timeline Scatter series.
 * Color encodes the anomaly level:
 *   level 1 -> red, level 2 -> orange, level 3 -> purple.
 *
 * Recharts passes `cx`, `cy` and `payload` into a custom shape component.
 */

export interface TimelinePoint {
  t: number;
  y: number;
  level: 1 | 2 | 3;
  kind: string;
  severity: number;
  ts: number;
  metadata: Record<string, unknown>;
}

export interface AnomalyMarkerProps {
  cx?: number;
  cy?: number;
  payload?: TimelinePoint;
  /** `ts` of the currently selected anomaly — highlights the matching dot. */
  selectedTs?: number;
}

export function AnomalyMarker({
  cx,
  cy,
  payload,
  selectedTs,
}: AnomalyMarkerProps): React.JSX.Element | null {
  if (cx === undefined || cy === undefined) {
    return null;
  }

  const level: 1 | 2 | 3 = payload?.level ?? 1;
  const fill = SIGNAL_COLOR[level];
  const isSelected =
    payload?.ts !== undefined && payload.ts === selectedTs;

  return (
    <g style={{ cursor: "pointer" }}>
      <circle
        cx={cx}
        cy={cy}
        r={9}
        fill={fill}
        fillOpacity={isSelected ? 0.3 : 0.18}
      />
      {isSelected ? (
        <circle
          cx={cx}
          cy={cy}
          r={12}
          fill="none"
          stroke={fill}
          strokeWidth={1.5}
          strokeOpacity={0.9}
        />
      ) : null}
      <circle
        cx={cx}
        cy={cy}
        r={isSelected ? 5.5 : 4.5}
        fill={fill}
        stroke="var(--background)"
        strokeWidth={1.5}
      />
      <circle
        cx={cx}
        cy={cy}
        r={1.6}
        fill="var(--foreground)"
        fillOpacity={0.85}
      />
    </g>
  );
}
