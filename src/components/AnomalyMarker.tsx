"use client";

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
}

const LEVEL_COLOR: Record<1 | 2 | 3, string> = {
  1: "#ef4444",
  2: "#f97316",
  3: "#a855f7",
};

export function AnomalyMarker({
  cx,
  cy,
  payload,
}: AnomalyMarkerProps): React.JSX.Element | null {
  if (cx === undefined || cy === undefined) {
    return null;
  }

  const level: 1 | 2 | 3 = payload?.level ?? 1;
  const fill = LEVEL_COLOR[level];

  return (
    <g style={{ cursor: "pointer" }}>
      <circle cx={cx} cy={cy} r={9} fill={fill} fillOpacity={0.18} />
      <circle
        cx={cx}
        cy={cy}
        r={4.5}
        fill={fill}
        stroke="#0a0a0a"
        strokeWidth={1.5}
      />
      <circle cx={cx} cy={cy} r={1.6} fill="#f4f4f5" fillOpacity={0.85} />
    </g>
  );
}
