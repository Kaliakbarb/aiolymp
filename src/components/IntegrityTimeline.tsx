"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AnomalyMarker, type TimelinePoint } from "@/components/AnomalyMarker";
import type { JudgeAnomaly } from "@/types/judge";

/** Format a number of seconds as `mm:ss`. */
function formatMmSs(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) && totalSeconds > 0 ? totalSeconds : 0;
  const m = Math.floor(safe / 60);
  const ss = Math.floor(safe % 60);
  const mm = String(m).padStart(2, "0");
  const sss = String(ss).padStart(2, "0");
  return `${mm}:${sss}`;
}

const LEVEL_COLOR: Record<1 | 2 | 3, string> = {
  1: "#ef4444",
  2: "#f97316",
  3: "#a855f7",
};

const LEVEL_LABEL: Record<1 | 2 | 3, string> = {
  1: "Level 1 — hard rule",
  2: "Level 2 — drift",
  3: "Level 3 — NRC/PPM",
};

interface EnvelopePoint {
  t: number;
  risk: number;
}

/** Shape of an entry inside the Recharts tooltip `payload` array. */
interface TooltipEntry {
  name?: string;
  dataKey?: string | number;
  value?: number;
  payload?: TimelinePoint | EnvelopePoint;
}

interface IntegrityTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
}

function isTimelinePoint(
  value: TimelinePoint | EnvelopePoint | undefined,
): value is TimelinePoint {
  return value !== undefined && "kind" in value;
}

function IntegrityTooltip({
  active,
  payload,
}: IntegrityTooltipProps): React.JSX.Element | null {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const markerEntry = payload.find((entry) => isTimelinePoint(entry.payload));
  if (!markerEntry || !isTimelinePoint(markerEntry.payload)) {
    return null;
  }

  const point = markerEntry.payload;
  const metadataEntries = Object.entries(point.metadata);

  return (
    <div className="max-w-xs rounded-lg border border-zinc-700 bg-zinc-900/95 px-3 py-2 text-xs text-zinc-200 shadow-lg">
      <div className="flex items-center gap-2">
        <span
          className="inline-block size-2.5 rounded-full"
          style={{ backgroundColor: LEVEL_COLOR[point.level] }}
        />
        <span className="font-medium text-zinc-100">{point.kind}</span>
      </div>
      <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
        <dt className="text-zinc-400">severity</dt>
        <dd className="text-right tabular-nums text-zinc-200">
          {point.severity.toFixed(3)}
        </dd>
        <dt className="text-zinc-400">time</dt>
        <dd className="text-right tabular-nums text-zinc-200">
          {formatMmSs(point.ts / 1000)}
        </dd>
      </dl>
      {metadataEntries.length > 0 && (
        <div className="mt-1.5 border-t border-zinc-700 pt-1.5">
          {metadataEntries.map(([key, value]) => (
            <div
              key={key}
              className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5"
            >
              <span className="text-zinc-500">{key}</span>
              <span className="truncate text-right text-zinc-300">
                {String(value)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const ENVELOPE_SAMPLES = 120;
const SLIDING_WINDOW_SEC = 60;

export function IntegrityTimeline(props: {
  anomalies: JudgeAnomaly[];
  durationSec: number;
}): React.JSX.Element {
  const { anomalies, durationSec } = props;
  const [selected, setSelected] = useState<JudgeAnomaly | null>(null);

  const safeDuration =
    Number.isFinite(durationSec) && durationSec > 0 ? durationSec : 0;

  const markers = useMemo<TimelinePoint[]>(
    () =>
      anomalies.map((a) => ({
        t: a.ts / 1000,
        y: a.severity,
        level: a.level,
        kind: a.kind,
        severity: a.severity,
        ts: a.ts,
        metadata: a.metadata,
      })),
    [anomalies],
  );

  const envelope = useMemo<EnvelopePoint[]>(() => {
    if (safeDuration <= 0 || anomalies.length === 0) {
      return [
        { t: 0, risk: 0 },
        { t: Math.max(safeDuration, 1), risk: 0 },
      ];
    }

    const times = anomalies.map((a) => ({
      sec: a.ts / 1000,
      severity: a.severity,
    }));

    const points: EnvelopePoint[] = [];
    for (let i = 0; i < ENVELOPE_SAMPLES; i += 1) {
      const t = (safeDuration * i) / (ENVELOPE_SAMPLES - 1);
      let sum = 0;
      for (const { sec, severity } of times) {
        if (sec > t - SLIDING_WINDOW_SEC && sec <= t) {
          sum += severity;
        }
      }
      points.push({ t, risk: Math.min(1, sum) });
    }
    return points;
  }, [anomalies, safeDuration]);

  const xMax = safeDuration > 0 ? safeDuration : 1;

  const handleMarkerClick = (data: unknown): void => {
    const entry = data as { payload?: TimelinePoint };
    const point = entry.payload;
    if (!point) {
      return;
    }
    const match = anomalies.find(
      (a) => a.ts === point.ts && a.kind === point.kind,
    );
    setSelected(match ?? null);
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 overflow-hidden rounded-xl bg-card py-4 text-card-foreground ring-1 ring-foreground/10">
        <div className="flex items-baseline justify-between px-4">
          <h3 className="font-heading text-base leading-snug font-medium">
            Integrity timeline
          </h3>
          <span className="text-xs text-muted-foreground">
            {anomalies.length} {anomalies.length === 1 ? "anomaly" : "anomalies"}
          </span>
        </div>

        <div className="px-2">
          <ResponsiveContainer width="100%" height={320}>
            <ComposedChart
              data={envelope}
              margin={{ top: 12, right: 20, bottom: 8, left: 4 }}
            >
              <CartesianGrid stroke="#27272a" strokeDasharray="3 3" />
              <XAxis
                dataKey="t"
                type="number"
                domain={[0, xMax]}
                tickFormatter={formatMmSs}
                stroke="#71717a"
                tick={{ fill: "#a1a1aa", fontSize: 11 }}
                tickLine={{ stroke: "#3f3f46" }}
                axisLine={{ stroke: "#3f3f46" }}
              />
              <YAxis
                type="number"
                domain={[0, 1]}
                stroke="#71717a"
                tick={{ fill: "#a1a1aa", fontSize: 11 }}
                tickLine={{ stroke: "#3f3f46" }}
                axisLine={{ stroke: "#3f3f46" }}
                width={36}
              />
              <Tooltip
                content={<IntegrityTooltip />}
                cursor={{ stroke: "#52525b", strokeDasharray: "3 3" }}
              />
              <Line
                type="monotone"
                dataKey="risk"
                name="V2 risk envelope"
                stroke="#a855f7"
                strokeWidth={3}
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />
              <Scatter
                name="Anomalies"
                data={markers}
                dataKey="y"
                shape={<AnomalyMarker />}
                onClick={handleMarkerClick}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-wrap items-center gap-4 px-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-5 rounded bg-[#a855f7]" />
            V2 risk envelope
          </span>
          {([1, 2, 3] as const).map((lvl) => (
            <span key={lvl} className="flex items-center gap-1.5">
              <span
                className="inline-block size-2.5 rounded-full"
                style={{ backgroundColor: LEVEL_COLOR[lvl] }}
              />
              {LEVEL_LABEL[lvl]}
            </span>
          ))}
        </div>

        {anomalies.length === 0 && (
          <p className="px-4 text-xs text-muted-foreground">
            No anomalies detected.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 py-4 text-sm text-zinc-200 ring-1 ring-foreground/10">
        <div className="px-4">
          <h4 className="font-heading text-sm leading-snug font-medium text-zinc-100">
            Anomaly detail
          </h4>
        </div>
        <div className="px-4">
          {selected ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block size-3 rounded-full"
                  style={{ backgroundColor: LEVEL_COLOR[selected.level] }}
                />
                <span className="font-medium text-zinc-100">
                  {selected.kind}
                </span>
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs text-zinc-400">
                  {LEVEL_LABEL[selected.level]}
                </span>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
                <dt className="text-zinc-500">severity</dt>
                <dd className="tabular-nums text-zinc-200">
                  {selected.severity.toFixed(3)}
                </dd>
                <dt className="text-zinc-500">time</dt>
                <dd className="tabular-nums text-zinc-200">
                  {formatMmSs(selected.ts / 1000)}
                </dd>
                <dt className="text-zinc-500">level</dt>
                <dd className="tabular-nums text-zinc-200">{selected.level}</dd>
              </dl>
              <div>
                <p className="mb-1 text-xs font-medium text-zinc-400">
                  metadata
                </p>
                {Object.keys(selected.metadata).length > 0 ? (
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg border border-zinc-800 bg-zinc-950/60 p-2.5 text-xs">
                    {Object.entries(selected.metadata).map(([key, value]) => (
                      <div
                        key={key}
                        className="col-span-2 grid grid-cols-subgrid"
                      >
                        <dt className="text-zinc-500">{key}</dt>
                        <dd className="break-all text-zinc-300">
                          {String(value)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="text-xs text-zinc-500">No metadata.</p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-zinc-500">
              Click a marker to inspect an anomaly.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
