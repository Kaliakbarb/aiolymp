import Link from "next/link";
import { notFound } from "next/navigation";

import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { SectionLabel } from "@/components/ui/section-label";
import { DemoTimeline } from "@/components/demo/DemoTimeline";
import { createAdminClient } from "@/lib/supabase/admin";
import type { JudgeAnomaly } from "@/types/judge";

interface ResultPageProps {
  params: Promise<{ id: string }>;
}

interface AnomalyRow {
  id: string;
  ts: number;
  kind: string;
  severity: number;
  level: number;
  metadata: unknown;
}

/* ---------- helpers ---------- */

function formatClock(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) && totalSeconds > 0 ? totalSeconds : 0;
  const minutes = Math.floor(safe / 60);
  const seconds = Math.floor(safe % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function asNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return fallback;
}

function clampLevel(level: number): 1 | 2 | 3 {
  if (level <= 1) return 1;
  if (level >= 3) return 3;
  return 2;
}

function toMetadata(value: unknown): Record<string, unknown> {
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function describeAnomaly(anomaly: JudgeAnomaly): string {
  const at = formatClock(anomaly.ts / 1000);
  const meta = anomaly.metadata;

  switch (anomaly.kind) {
    case "large_paste": {
      const len = asNumber(meta.delta_len, 0);
      return `Detected: paste of ${len} characters at ${at} (FizzBuzz solution)`;
    }
    case "focus_loss": {
      const duration = asNumber(meta.duration_sec, 0);
      return `Detected: tab switch for ${duration} seconds at ${at}`;
    }
    case "burst_typing": {
      const count = asNumber(meta.count, 0);
      return `Detected: burst typing — ${count} keystrokes at ${at}`;
    }
    case "pace_drift_iet": {
      const ratio = asNumber(meta.ratio, 0);
      return `Detected: typing pace shifted sharply mid-session (${ratio.toFixed(
        1,
      )}x change) at ${at}`;
    }
    case "editing_pattern_shift": {
      return `Detected: editing rhythm changed from authoring to transcribing at ${at}`;
    }
    case "paste_concentration_late": {
      const late = asNumber(meta.late, 0);
      const early = asNumber(meta.early, 0);
      return `Detected: pastes concentrated late — ${late} late vs ${early} early at ${at}`;
    }
    case "nrc_divergence": {
      const ratio = asNumber(meta.ratio, anomaly.severity);
      return `Detected: behavior diverges from the session's own baseline (NRC ratio ${ratio.toFixed(
        2,
      )}x) at ${at}`;
    }
    default: {
      const sev = Math.round(anomaly.severity * 100);
      const readableKind = anomaly.kind.replace(/_/g, " ");
      return `Detected: ${readableKind} (severity ${sev}%) at ${at}`;
    }
  }
}

/* ---------- page ---------- */

export default async function DemoResultPage({
  params,
}: ResultPageProps): Promise<React.JSX.Element> {
  const { id } = await params;
  const supabase = createAdminClient();

  const { data: session } = await supabase
    .from("sessions")
    .select("id, started_at, finished_at, problems(language, contests(is_demo))")
    .eq("id", id)
    .maybeSingle();

  if (!session) {
    notFound();
  }

  const problem = Array.isArray(session.problems)
    ? session.problems[0]
    : session.problems;
  const contest = problem
    ? Array.isArray(problem.contests)
      ? problem.contests[0]
      : problem.contests
    : null;

  if (!contest || contest.is_demo !== true) {
    notFound();
  }

  const { data: resultRow } = await supabase
    .from("results")
    .select("v2_final, combined")
    .eq("session_id", id)
    .maybeSingle();

  const { data: anomalyRows } = await supabase
    .from("anomalies")
    .select("id, ts, kind, severity, level, metadata")
    .eq("session_id", id)
    .order("ts", { ascending: true });

  const anomalies: JudgeAnomaly[] = ((anomalyRows ?? []) as AnomalyRow[]).map(
    (row) => ({
      id: row.id,
      ts: row.ts,
      kind: row.kind,
      severity: row.severity,
      level: clampLevel(row.level),
      metadata: toMetadata(row.metadata),
    }),
  );

  /* ---- duration ---- */
  const startedAt = session.started_at
    ? Date.parse(session.started_at)
    : Number.NaN;
  const finishedAt = session.finished_at
    ? Date.parse(session.finished_at)
    : Number.NaN;

  let durationSec = 60;
  if (Number.isFinite(startedAt) && Number.isFinite(finishedAt)) {
    const span = (finishedAt - startedAt) / 1000;
    if (span > 0) {
      durationSec = span;
    }
  } else if (anomalies.length > 0) {
    const maxTs = Math.max(...anomalies.map((a) => a.ts));
    if (maxTs > 0) {
      durationSec = maxTs / 1000;
    }
  }

  /* ---- score ---- */
  const hasScore =
    resultRow !== null &&
    resultRow !== undefined &&
    typeof resultRow.combined === "number";
  const combinedScore = hasScore ? Math.round(resultRow.combined) : 0;

  let scoreColor = "text-emerald-400";
  if (hasScore) {
    if (combinedScore >= 60) {
      scoreColor = "text-red-400";
    } else if (combinedScore >= 30) {
      scoreColor = "text-amber-400";
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-6 py-16 text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_45%_at_50%_0%,oklch(0.72_0.17_162_/_0.16),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col gap-10">
        <header className="flex flex-col items-center gap-4 text-center">
          <Logo className="text-xl" />
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-xs tracking-wide text-primary uppercase">
            <span className="size-1.5 rounded-full bg-primary" />
            Demo session
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Analysis complete
          </h1>
          <p className="max-w-lg text-sm text-pretty text-muted-foreground">
            Here is everything the integrity monitor observed during this
            session — replayed signal by signal.
          </p>
        </header>

        <DemoTimeline anomalies={anomalies} durationSec={durationSec} />

        {/* Detection list */}
        <section className="rounded-2xl border border-border bg-card/60 p-6 ring-1 ring-white/5 sm:p-8">
          <SectionLabel count={anomalies.length} className="mb-4">
            Detections
          </SectionLabel>
          {anomalies.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No suspicious patterns detected.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {anomalies.map((anomaly) => (
                <li
                  key={anomaly.id}
                  className="flex items-start gap-3 text-sm text-foreground"
                >
                  <span
                    aria-hidden
                    className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary ring-1 ring-primary/20"
                  >
                    ✓
                  </span>
                  <span>{describeAnomaly(anomaly)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Score */}
        <section className="rounded-2xl border border-border bg-card/60 p-8 text-center ring-1 ring-white/5">
          <SectionLabel className="justify-center">
            Integrity score
          </SectionLabel>
          {hasScore ? (
            <>
              <p className={`mt-3 text-7xl font-bold tabular-nums ${scoreColor}`}>
                {combinedScore}
                <span className="text-2xl font-medium text-muted-foreground">
                  {" "}
                  / 100
                </span>
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Lower is cleaner — higher scores indicate stronger evidence of
                suspicious behavior.
              </p>
            </>
          ) : (
            <p className="mt-4 text-2xl font-semibold text-muted-foreground">
              Score pending
            </p>
          )}
        </section>

        {/* Actions */}
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-11 rounded-xl px-6 font-semibold">
            <Link href="/demo">Run another demo</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-11 rounded-xl px-6"
          >
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
