"use client";

import type { JudgeAnomaly } from "@/types/judge";

interface DemoTimelineProps {
  anomalies: JudgeAnomaly[];
  durationSec: number;
}

const LEVEL_COLOR: Record<1 | 2 | 3, string> = {
  1: "#ef4444",
  2: "#f97316",
  3: "#a855f7",
};

const LEVEL_LABEL: Record<1 | 2 | 3, string> = {
  1: "Level 1 — hard rule",
  2: "Level 2 — drift",
  3: "Level 3 — intrinsic",
};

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
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-center">
        <p className="text-sm font-medium text-zinc-400">
          No anomalies detected — clean session.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 sm:p-8">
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
        <p className="text-sm font-semibold tracking-wide text-emerald-300 uppercase">
          Detection Timeline
        </p>
        <p className="text-xs text-zinc-500">
          {anomalies.length} signal{anomalies.length === 1 ? "" : "s"}
        </p>
      </div>

      <div className="relative h-28 w-full">
        {/* Baseline track */}
        <div className="absolute top-1/2 left-0 h-1 w-full -translate-y-1/2 rounded-full bg-zinc-800" />
        <div className="absolute top-1/2 left-0 h-1 w-full -translate-y-1/2 rounded-full bg-gradient-to-r from-emerald-500/0 via-emerald-500/30 to-emerald-500/0" />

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
          const color = LEVEL_COLOR[anomaly.level];
          const delay = 0.2 + index * 0.18 + fraction * 0.6;

          return (
            <div
              key={anomaly.id}
              className="absolute top-1/2"
              style={{ left: `${leftPercent}%` }}
            >
              <div
                className="relative -translate-x-1/2 -translate-y-1/2"
                style={{
                  animation: "demoMarkerPop 0.6s cubic-bezier(0.34,1.56,0.64,1) both",
                  animationDelay: `${delay}s`,
                }}
                title={`${LEVEL_LABEL[anomaly.level]} · ${anomaly.kind}`}
              >
                <span
                  className="block size-7 rounded-full ring-4 ring-zinc-950"
                  style={{
                    backgroundColor: color,
                    boxShadow: `0 0 22px 4px ${color}`,
                  }}
                />
                <span
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    width: "0.7rem",
                    height: "0.7rem",
                    backgroundColor: "rgba(9,9,11,0.85)",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Axis labels */}
      <div className="mt-2 flex items-center justify-between text-xs font-medium text-zinc-500">
        <span>0:00</span>
        <span>{formatClock(hasDuration ? durationSec : 0)}</span>
      </div>

      {/* Legend */}
      <div className="mt-5 flex flex-wrap gap-4 border-t border-zinc-800 pt-4">
        {([1, 2, 3] as const).map((level) => (
          <div key={level} className="flex items-center gap-2">
            <span
              className="size-3 rounded-full"
              style={{ backgroundColor: LEVEL_COLOR[level] }}
            />
            <span className="text-xs text-zinc-400">{LEVEL_LABEL[level]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
