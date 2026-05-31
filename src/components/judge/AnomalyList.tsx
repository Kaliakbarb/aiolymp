"use client";

import * as React from "react";
import { ChevronDown, ShieldCheck } from "lucide-react";

import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import type { JudgeAnomaly } from "@/types/judge";

type AnomalyLevel = 1 | 2 | 3;

const LEVEL_META: Record<
  AnomalyLevel,
  {
    label: string;
    badgeClass: string;
    meterClass: string;
    dotClass: string;
    textClass: string;
  }
> = {
  1: {
    label: "Level 1 — Hard rules",
    badgeClass: "border-red-500/40 bg-red-500/10 text-red-400",
    meterClass: "bg-red-500",
    dotClass: "bg-red-500",
    textClass: "text-red-400",
  },
  2: {
    label: "Level 2 — Within-session drift",
    badgeClass: "border-amber-500/40 bg-amber-500/10 text-amber-400",
    meterClass: "bg-amber-500",
    dotClass: "bg-amber-500",
    textClass: "text-amber-400",
  },
  3: {
    label: "Level 3 — NRC / PPM",
    badgeClass: "border-purple-500/40 bg-purple-500/10 text-purple-400",
    meterClass: "bg-purple-500",
    dotClass: "bg-purple-500",
    textClass: "text-purple-400",
  },
};

const LEVELS: AnomalyLevel[] = [1, 2, 3];

function formatTimestamp(ts: number): string {
  const totalSeconds = Math.max(0, Math.floor(ts / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** Segmented telemetry meter for an anomaly severity (0–1). */
function SeverityMeter({
  pct,
  meterClass,
}: {
  pct: number;
  meterClass: string;
}) {
  const segments = 20;
  const lit = Math.round((pct / 100) * segments);
  return (
    <div className="flex h-2.5 items-stretch gap-px overflow-hidden rounded-sm">
      {Array.from({ length: segments }, (_, i) => (
        <span
          key={i}
          className={cn(
            "flex-1",
            i < lit ? meterClass : "bg-secondary",
          )}
        />
      ))}
    </div>
  );
}

function AnomalyCard({ anomaly }: { anomaly: JudgeAnomaly }) {
  const meta = LEVEL_META[anomaly.level];
  const metadataEntries = Object.entries(anomaly.metadata);
  const severityPct = Math.round(
    Math.min(1, Math.max(0, anomaly.severity)) * 100,
  );

  return (
    <div className="rounded-lg border border-border bg-background ring-1 ring-white/5">
      <div className="flex items-center justify-between gap-3 border-b border-border px-3 py-2">
        <span
          className={cn(
            "rounded-md border px-2 py-0.5 font-mono text-xs",
            meta.badgeClass,
          )}
        >
          {anomaly.kind}
        </span>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {formatTimestamp(anomaly.ts)}
        </span>
      </div>
      <div className="space-y-3 px-3 py-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-[10px] tracking-wider uppercase">
            <span className="text-muted-foreground">Severity</span>
            <span className={cn("tabular-nums", meta.textClass)}>
              {severityPct}%
            </span>
          </div>
          <SeverityMeter pct={severityPct} meterClass={meta.meterClass} />
        </div>
        {metadataEntries.length > 0 && (
          <dl className="grid gap-1.5 rounded-md border border-border bg-card p-2.5 text-xs">
            {metadataEntries.map(([key, value]) => (
              <div
                key={key}
                className="flex items-baseline justify-between gap-3"
              >
                <dt className="shrink-0 font-mono text-muted-foreground">
                  {key}
                </dt>
                <dd className="truncate text-right font-mono text-foreground">
                  {String(value)}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}

function LevelGroup({
  level,
  anomalies,
}: {
  level: AnomalyLevel;
  anomalies: JudgeAnomaly[];
}) {
  const [open, setOpen] = React.useState(true);
  const meta = LEVEL_META[level];

  return (
    <section className="overflow-hidden rounded-lg border border-border bg-card ring-1 ring-white/5">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-accent"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-foreground">
          <span className={cn("size-2 rounded-full", meta.dotClass)} />
          {meta.label}
        </span>
        <span className="flex items-center gap-2">
          <span
            className={cn(
              "rounded-md border px-2 py-0.5 font-mono text-xs tabular-nums",
              meta.badgeClass,
            )}
          >
            {anomalies.length}
          </span>
          <ChevronDown
            className={cn(
              "size-4 text-muted-foreground transition-transform",
              open && "rotate-180",
            )}
          />
        </span>
      </button>
      {open && (
        <div className="space-y-3 border-t border-border p-4">
          {anomalies.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No level {level} anomalies.
            </p>
          ) : (
            anomalies.map((anomaly) => (
              <AnomalyCard key={anomaly.id} anomaly={anomaly} />
            ))
          )}
        </div>
      )}
    </section>
  );
}

export function AnomalyList({
  anomalies,
}: {
  anomalies: JudgeAnomaly[];
}): React.JSX.Element {
  if (anomalies.length === 0) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="No anomalies detected"
        description="This session shows no integrity anomalies across any of the three detection levels."
      />
    );
  }

  const byLevel: Record<AnomalyLevel, JudgeAnomaly[]> = {
    1: [],
    2: [],
    3: [],
  };
  for (const anomaly of anomalies) {
    byLevel[anomaly.level].push(anomaly);
  }
  for (const level of LEVELS) {
    byLevel[level].sort((a, b) => a.ts - b.ts);
  }

  return (
    <div className="space-y-3">
      {LEVELS.filter((level) => byLevel[level].length > 0).map((level) => (
        <LevelGroup key={level} level={level} anomalies={byLevel[level]} />
      ))}
    </div>
  );
}
