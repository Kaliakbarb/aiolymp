"use client";

import { ShieldCheck } from "lucide-react";

import { EmptyState } from "@/components/ui/empty-state";
import { SectionLabel } from "@/components/ui/section-label";
import { SIGNAL_COLOR, SIGNAL_LEVEL_LABEL } from "@/lib/signal";
import type { JudgeAnomaly } from "@/types/judge";

interface DemoTimelineProps {
  anomalies: JudgeAnomaly[];
  durationSec: number;
}

function formatClock(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) && totalSeconds > 0 ? totalSeconds : 0;
  const minutes = Math.floor(safe / 60);
  const seconds = Math.floor(safe % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function DemoTimeline({
  anomalies,
  durationSec,
}: DemoTimelineProps): React.JSX.Element {
  const hasDuration = durationSec > 0;

  if (anomalies.length === 0) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="No anomalies detected"
        description="A clean session — the monitor recorded nothing suspicious."
        className="rounded-2xl"
      />
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-6 ring-1 ring-white/5 sm:p-8">
      <style>{`
        @keyframes demoMarkerPop {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.2);
          }
          70% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1.25);
          }
          100% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
          }
        }
      `}</style>

      <div className="mb-6 flex items-center justify-between">
        <SectionLabel>Detection timeline</SectionLabel>
        <p className="font-mono text-xs text-muted-foreground tabular-nums">
          {anomalies.length} signal{anomalies.length === 1 ? "" : "s"}
        </p>
      </div>

      <div className="relative h-28 w-full">
        {/* Baseline track */}
        <div className="absolute top-1/2 left-0 h-1 w-full -translate-y-1/2 rounded-full bg-secondary" />
        <div className="absolute top-1/2 left-0 h-1 w-full -translate-y-1/2 rounded-full bg-gradient-to-r from-primary/0 via-primary/30 to-primary/0" />

        {/* Markers */}
        {anomalies.map((anomaly, index) => {
          const fraction = hasDuration
            ? Math.min(
                Math.max(anomaly.ts / 1000 / durationSec, 0),
                1,
              )
            : anomalies.length === 1
              ? 0.5
              : index / (anomalies.length - 1);

          const leftPercent = fraction * 100;
          const color = SIGNAL_COLOR[anomaly.level];
          const delay = 0.2 + index * 0.18 + fraction * 0.6;

          return (
            <div
              key={anomaly.id}
              className="absolute top-1/2"
              style={{ left: `${leftPercent}%` }}
            >
              <div
                className="group relative -translate-x-1/2 -translate-y-1/2"
                style={{
                  animation:
                    "demoMarkerPop 0.6s cubic-bezier(0.34,1.56,0.64,1) both",
                  animationDelay: `${delay}s`,
                }}
              >
                <span
                  className="block size-7 cursor-default rounded-full ring-4 ring-background transition-transform group-hover:scale-110"
                  style={{
                    backgroundColor: color,
                    boxShadow: `0 0 22px 4px ${color}`,
                  }}
                />
                <span className="absolute top-1/2 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-background/85" />

                {/* Hover tooltip — mirrors the judge timeline's inspector card. */}
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-3 -translate-x-1/2 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                  <div className="overflow-hidden rounded-lg border border-border bg-popover text-center whitespace-nowrap shadow-lg ring-1 ring-white/5">
                    <p
                      className="border-b border-border px-3 py-1 font-mono text-[10px] tracking-wider uppercase"
                      style={{ color }}
                    >
                      {SIGNAL_LEVEL_LABEL[anomaly.level]}
                    </p>
                    <p className="px-3 pt-1.5 font-mono text-xs text-foreground">
                      {anomaly.kind}
                    </p>
                    <p className="px-3 pb-1.5 font-mono text-[10px] text-muted-foreground tabular-nums">
                      {formatClock(anomaly.ts / 1000)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Axis labels */}
      <div className="mt-2 flex items-center justify-between font-mono text-xs text-muted-foreground tabular-nums">
        <span>0:00</span>
        <span>{formatClock(hasDuration ? durationSec : 0)}</span>
      </div>

      {/* Legend */}
      <div className="mt-5 flex flex-wrap gap-4 border-t border-border pt-4">
        {([1, 2, 3] as const).map((level) => (
          <div key={level} className="flex items-center gap-2">
            <span
              className="size-3 rounded-full"
              style={{ backgroundColor: SIGNAL_COLOR[level] }}
            />
            <span className="font-mono text-xs text-muted-foreground">
              {SIGNAL_LEVEL_LABEL[level]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
