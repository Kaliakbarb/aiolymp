"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { JudgeAnomaly } from "@/types/judge";

type AnomalyLevel = 1 | 2 | 3;

const LEVEL_META: Record<
  AnomalyLevel,
  { label: string; badgeClass: string; barClass: string; dotClass: string }
> = {
  1: {
    label: "Level 1 — Hard rules",
    badgeClass: "border-red-500/40 bg-red-500/10 text-red-300",
    barClass: "[&>[data-slot=progress-indicator]]:bg-red-500",
    dotClass: "bg-red-500",
  },
  2: {
    label: "Level 2 — Within-session drift",
    badgeClass: "border-amber-500/40 bg-amber-500/10 text-amber-300",
    barClass: "[&>[data-slot=progress-indicator]]:bg-amber-500",
    dotClass: "bg-amber-500",
  },
  3: {
    label: "Level 3 — NRC / PPM",
    badgeClass: "border-purple-500/40 bg-purple-500/10 text-purple-300",
    barClass: "[&>[data-slot=progress-indicator]]:bg-purple-500",
    dotClass: "bg-purple-500",
  },
};

const LEVELS: AnomalyLevel[] = [1, 2, 3];

function formatTimestamp(ts: number): string {
  const totalSeconds = Math.max(0, Math.floor(ts / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function AnomalyCard({ anomaly }: { anomaly: JudgeAnomaly }) {
  const meta = LEVEL_META[anomaly.level];
  const metadataEntries = Object.entries(anomaly.metadata);
  const severityPct = Math.round(
    Math.min(1, Math.max(0, anomaly.severity)) * 100,
  );

  return (
    <Card size="sm" className="bg-zinc-900/60 ring-zinc-800">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <Badge className={cn("font-mono", meta.badgeClass)}>
            {anomaly.kind}
          </Badge>
          <span className="font-mono text-xs text-zinc-400">
            {formatTimestamp(anomaly.ts)}
          </span>
        </div>
        <CardTitle className="sr-only">{anomaly.kind}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Severity</span>
            <span className="font-mono text-zinc-300">{severityPct}%</span>
          </div>
          <Progress
            value={severityPct}
            className={cn("h-1.5 bg-zinc-800", meta.barClass)}
          />
        </div>
        {metadataEntries.length > 0 && (
          <dl className="grid gap-1 rounded-md bg-zinc-950/50 p-2 text-xs">
            {metadataEntries.map(([key, value]) => (
              <div key={key} className="flex items-baseline justify-between gap-3">
                <dt className="shrink-0 font-mono text-zinc-500">{key}</dt>
                <dd className="truncate text-right font-mono text-zinc-300">
                  {String(value)}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </CardContent>
    </Card>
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
    <section className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900/40">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-800/50"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-zinc-200">
          <span className={cn("size-2 rounded-full", meta.dotClass)} />
          {meta.label}
        </span>
        <span className="flex items-center gap-2">
          <Badge className={meta.badgeClass}>{anomalies.length}</Badge>
          <span className="text-xs text-zinc-500">{open ? "Hide" : "Show"}</span>
        </span>
      </button>
      {open && (
        <div className="space-y-3 border-t border-zinc-800 p-4">
          {anomalies.length === 0 ? (
            <p className="text-xs text-zinc-500">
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
      <p className="rounded-lg border border-dashed border-zinc-800 p-8 text-center text-sm text-zinc-500">
        No anomalies detected.
      </p>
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
