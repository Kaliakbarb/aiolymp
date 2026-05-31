"use client";

import { useMemo, useState } from "react";
import { MousePointerClick } from "lucide-react";
import {
  Area,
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
import { EmptyState } from "@/components/ui/empty-state";
import {
  SIGNAL_COLOR,
  SIGNAL_ENVELOPE,
  SIGNAL_LEVEL_LABEL,
} from "@/lib/signal";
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

const LEVEL_COLOR = SIGNAL_COLOR;
const LEVEL_LABEL = SIGNAL_LEVEL_LABEL;
const ENVELOPE_COLOR = SIGNAL_ENVELOPE;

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
    <div className="max-w-xs overflow-hidden rounded-lg border border-border bg-popover text-xs text-popover-foreground shadow-lg ring-1 ring-white/5">
      <div className="flex items-center gap-2 border-b border-border px-3 py-2">
        <span
          className="inline-block size-2.5 rounded-full"
          style={{ backgroundColor: LEVEL_COLOR[point.level] }}
        />
        <span className="font-medium text-foreground">{point.kind}</span>
        <span className="ml-auto font-mono text-[10px] text-muted-foreground">
          L{point.level}
        </span>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 px-3 py-2">
        <dt className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
          severity
        </dt>
        <dd className="text-right font-mono text-foreground tabular-nums">
          {point.severity.toFixed(3)}
        </dd>
        <dt className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
          time
        </dt>
        <dd className="text-right font-mono text-foreground tabular-nums">
          {formatMmSs(point.ts / 1000)}
        </dd>
      </dl>
      {metadataEntries.length > 0 && (
        <div className="border-t border-border px-3 py-2">
          {metadataEntries.map(([key, value]) => (
            <div
              key={key}
              className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5"
            >
              <span className="font-mono text-muted-foreground">{key}</span>
              <span className="truncate text-right font-mono text-foreground">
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
      <div className="flex flex-col gap-3 overflow-hidden rounded-xl border border-border bg-card py-4 text-card-foreground ring-1 ring-white/5">
        <div className="flex items-baseline justify-between px-4">
          <h3 className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
            Risk envelope
          </h3>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {anomalies.length}{" "}
            {anomalies.length === 1 ? "anomaly" : "anomalies"}
          </span>
        </div>

        <div className="px-2">
          <ResponsiveContainer width="100%" height={320}>
            <ComposedChart
              data={envelope}
              margin={{ top: 12, right: 20, bottom: 8, left: 4 }}
            >
              <defs>
                <linearGradient
                  id="riskEnvelopeFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={ENVELOPE_COLOR}
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="100%"
                    stopColor={ENVELOPE_COLOR}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="oklch(1 0 0 / 6%)"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="t"
                type="number"
                domain={[0, xMax]}
                tickFormatter={formatMmSs}
                stroke="oklch(1 0 0 / 12%)"
                tick={{
                  fill: "var(--muted-foreground)",
                  fontSize: 12,
                  fontFamily: "var(--font-mono)",
                }}
                tickLine={{ stroke: "oklch(1 0 0 / 12%)" }}
                axisLine={{ stroke: "oklch(1 0 0 / 12%)" }}
              />
              <YAxis
                type="number"
                domain={[0, 1]}
                stroke="oklch(1 0 0 / 12%)"
                tick={{
                  fill: "var(--muted-foreground)",
                  fontSize: 12,
                  fontFamily: "var(--font-mono)",
                }}
                tickLine={{ stroke: "oklch(1 0 0 / 12%)" }}
                axisLine={{ stroke: "oklch(1 0 0 / 12%)" }}
                width={36}
              />
              <Tooltip
                content={<IntegrityTooltip />}
                cursor={{
                  stroke: "var(--muted-foreground)",
                  strokeDasharray: "3 3",
                }}
              />
              <Area
                type="monotone"
                dataKey="risk"
                name="V2 risk envelope fill"
                stroke="none"
                fill="url(#riskEnvelopeFill)"
                isAnimationActive={false}
                legendType="none"
                tooltipType="none"
              />
              <Line
                type="monotone"
                dataKey="risk"
                name="V2 risk envelope"
                stroke={ENVELOPE_COLOR}
                strokeWidth={2.5}
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />
              <Scatter
                name="Anomalies"
                data={markers}
                dataKey="y"
                shape={<AnomalyMarker selectedTs={selected?.ts} />}
                onClick={handleMarkerClick}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-wrap items-center gap-4 px-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5 font-mono">
            <span
              className="inline-block h-0.5 w-5 rounded"
              style={{ backgroundColor: ENVELOPE_COLOR }}
            />
            V2 risk envelope
          </span>
          {([1, 2, 3] as const).map((lvl) => (
            <span key={lvl} className="flex items-center gap-1.5 font-mono">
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

      <div className="flex flex-col gap-3 overflow-hidden rounded-xl border border-border bg-card py-4 text-sm text-card-foreground ring-1 ring-white/5">
        <div className="px-4">
          <h4 className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
            Anomaly inspector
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
                <span className="font-medium text-foreground">
                  {selected.kind}
                </span>
                <span className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                  {LEVEL_LABEL[selected.level]}
                </span>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
                <dt className="font-mono text-muted-foreground">severity</dt>
                <dd className="font-mono text-foreground tabular-nums">
                  {selected.severity.toFixed(3)}
                </dd>
                <dt className="font-mono text-muted-foreground">time</dt>
                <dd className="font-mono text-foreground tabular-nums">
                  {formatMmSs(selected.ts / 1000)}
                </dd>
                <dt className="font-mono text-muted-foreground">level</dt>
                <dd className="font-mono text-foreground tabular-nums">
                  {selected.level}
                </dd>
              </dl>
              <div>
                <p className="mb-1 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                  metadata
                </p>
                {Object.keys(selected.metadata).length > 0 ? (
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg border border-border bg-background p-2.5 text-xs">
                    {Object.entries(selected.metadata).map(([key, value]) => (
                      <div
                        key={key}
                        className="col-span-2 grid grid-cols-subgrid"
                      >
                        <dt className="font-mono text-muted-foreground">
                          {key}
                        </dt>
                        <dd className="font-mono break-all text-foreground">
                          {String(value)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="text-xs text-muted-foreground">No metadata.</p>
                )}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={MousePointerClick}
              title="No marker selected"
              description="Click a point on the risk envelope to inspect that anomaly's severity and metadata."
            />
          )}
        </div>
      </div>
    </section>
  );
}
