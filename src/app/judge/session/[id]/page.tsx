import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { AnomalyList } from "@/components/judge/AnomalyList";
import { ReviewForm } from "@/components/judge/ReviewForm";
import { CodeSnapshotViewer } from "@/components/CodeSnapshotViewer";
import { IntegrityTimeline } from "@/components/IntegrityTimeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { getJudgeSessionDetail } from "@/lib/judge/queries";
import { cn } from "@/lib/utils";
import type { Verdict } from "@/types/judge";

function formatDuration(durationSec: number | null): string {
  if (durationSec === null || durationSec < 0) return "—";
  const total = Math.floor(durationSec);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function formatStartedAt(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

/** Signal classification for the combined score, per the project color rule. */
function combinedSignal(combined: number | null): {
  ringClass: string;
  textClass: string;
  trackClass: string;
  label: string;
} {
  if (combined === null) {
    return {
      ringClass: "ring-border",
      textClass: "text-muted-foreground",
      trackClass: "stroke-muted-foreground",
      label: "No score",
    };
  }
  if (combined < 30) {
    return {
      ringClass: "ring-emerald-500/30",
      textClass: "text-emerald-400",
      trackClass: "stroke-emerald-400",
      label: "Low risk",
    };
  }
  if (combined < 60) {
    return {
      ringClass: "ring-amber-500/30",
      textClass: "text-amber-400",
      trackClass: "stroke-amber-400",
      label: "Elevated",
    };
  }
  return {
    ringClass: "ring-red-500/30",
    textClass: "text-red-400",
    trackClass: "stroke-red-400",
    label: "High risk",
  };
}

const VERDICT_COLOR: Record<Verdict, string> = {
  clean: "text-emerald-400",
  suspicious: "text-amber-400",
  cheating: "text-red-400",
};

/** Circular gauge readout for the combined integrity score. */
function CombinedGauge({ combined }: { combined: number | null }) {
  const signal = combinedSignal(combined);
  const display = combined === null ? "—" : String(Math.round(combined));
  const fraction =
    combined === null ? 0 : Math.min(1, Math.max(0, combined / 100));
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const dash = circumference * fraction;

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 ring-1",
        signal.ringClass,
      )}
    >
      <div className="relative size-[72px] shrink-0">
        <svg viewBox="0 0 72 72" className="size-full -rotate-90">
          <circle
            cx="36"
            cy="36"
            r={radius}
            fill="none"
            strokeWidth="6"
            className="stroke-secondary"
          />
          <circle
            cx="36"
            cy="36"
            r={radius}
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference}`}
            className={signal.trackClass}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className={cn(
              "font-mono text-2xl leading-none tabular-nums",
              signal.textClass,
            )}
          >
            {display}
          </span>
        </div>
      </div>
      <div className="space-y-0.5">
        <p className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
          Combined
        </p>
        <p className={cn("text-sm font-medium", signal.textClass)}>
          {signal.label}
        </p>
        <p className="font-mono text-[10px] text-muted-foreground">/ 100</p>
      </div>
    </div>
  );
}

function SectionCard({
  step,
  title,
  description,
  children,
}: {
  step: number;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="border-border bg-card ring-white/5">
      <CardHeader className="border-b border-border">
        <div className="flex items-center gap-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-secondary font-mono text-xs text-muted-foreground ring-1 ring-white/5">
            {step}
          </span>
          <div>
            <CardTitle className="text-foreground">{title}</CardTitle>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-2">{children}</CardContent>
    </Card>
  );
}

export default async function JudgeSessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const role = (profile as { role?: string } | null)?.role;
  if (role !== "judge" && role !== "admin") redirect("/dashboard");

  const detail = await getJudgeSessionDetail(id);
  if (!detail) notFound();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-start justify-between gap-4 px-6 py-4">
          <div className="min-w-0 space-y-1.5">
            <Link
              href="/judge"
              className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" />
              Back to sessions
            </Link>
            <h1 className="truncate text-lg font-semibold tracking-tight text-foreground">
              {detail.user_display_name}
            </h1>
            <p className="truncate font-mono text-xs text-muted-foreground">
              {detail.user_email ?? "No email on record"}
            </p>
            <p className="truncate text-sm text-muted-foreground">
              <span className="text-foreground">{detail.problem_title}</span>
              <span className="text-muted-foreground"> · </span>
              <span>{detail.contest_title}</span>
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-muted-foreground">
              <span>
                <span className="text-muted-foreground/70">started </span>
                {formatStartedAt(detail.started_at)}
              </span>
              <span>
                <span className="text-muted-foreground/70">duration </span>
                <span className="text-foreground">
                  {formatDuration(detail.duration_sec)}
                </span>
              </span>
              <span>
                <span className="text-muted-foreground/70">v2 </span>
                <span className="text-foreground">
                  {detail.v2_final === null
                    ? "—"
                    : detail.v2_final.toFixed(2)}
                </span>
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <CombinedGauge combined={detail.combined} />
            <p className="font-mono text-[11px] text-muted-foreground">
              {detail.review ? (
                <>
                  reviewed{" "}
                  <span
                    className={cn(
                      "font-medium",
                      VERDICT_COLOR[detail.review.verdict],
                    )}
                  >
                    {detail.review.verdict}
                  </span>
                </>
              ) : (
                <span>unreviewed</span>
              )}
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-6 py-8">
        <SectionCard
          step={1}
          title="Integrity timeline"
          description="Detected anomalies plotted across the session."
        >
          <IntegrityTimeline
            anomalies={detail.anomalies}
            durationSec={detail.duration_sec ?? 0}
          />
        </SectionCard>

        <SectionCard
          step={2}
          title="Anomalies"
          description="All flagged patterns grouped by detection level."
        >
          <AnomalyList anomalies={detail.anomalies} />
        </SectionCard>

        <SectionCard
          step={3}
          title="Code snapshots"
          description="Periodic captures of the submitted solution."
        >
          <CodeSnapshotViewer
            snapshots={detail.snapshots}
            language={detail.problem_language}
          />
        </SectionCard>

        <SectionCard
          step={4}
          title="Judge review"
          description="Record a verdict and an explanatory comment."
        >
          <ReviewForm
            sessionId={detail.session_id}
            existingReview={detail.review}
          />
        </SectionCard>
      </main>
    </div>
  );
}
