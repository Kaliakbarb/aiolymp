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

function combinedColorClass(combined: number | null): string {
  if (combined === null) {
    return "border-zinc-700 bg-zinc-800/60 text-zinc-400";
  }
  if (combined < 30) {
    return "border-emerald-500/40 bg-emerald-500/10 text-emerald-300";
  }
  if (combined < 60) {
    return "border-amber-500/40 bg-amber-500/10 text-amber-300";
  }
  return "border-red-500/40 bg-red-500/10 text-red-300";
}

const VERDICT_COLOR: Record<Verdict, string> = {
  clean: "text-emerald-400",
  suspicious: "text-amber-400",
  cheating: "text-red-400",
};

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
    <Card className="border-zinc-800 bg-zinc-900/60 ring-zinc-800">
      <CardHeader className="border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-zinc-800 font-mono text-xs text-zinc-400">
            {step}
          </span>
          <div>
            <CardTitle className="text-zinc-100">{title}</CardTitle>
            <p className="text-xs text-zinc-500">{description}</p>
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

  const combinedDisplay =
    detail.combined === null ? "—" : String(Math.round(detail.combined));

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-start justify-between gap-4 px-6 py-4">
          <div className="min-w-0 space-y-1">
            <Link
              href="/judge"
              className="inline-flex items-center gap-1 text-xs text-zinc-400 transition-colors hover:text-zinc-100"
            >
              <ArrowLeft className="size-3.5" />
              Back to sessions
            </Link>
            <h1 className="truncate text-lg font-semibold text-zinc-100">
              {detail.user_display_name}
            </h1>
            <p className="truncate text-xs text-zinc-500">
              {detail.user_email ?? "No email on record"}
            </p>
            <p className="truncate text-sm text-zinc-300">
              {detail.problem_title}
              <span className="text-zinc-600"> · </span>
              <span className="text-zinc-400">{detail.contest_title}</span>
            </p>
            <p className="text-xs text-zinc-500">
              Started {formatStartedAt(detail.started_at)}
              <span className="text-zinc-700"> · </span>
              Duration{" "}
              <span className="font-mono text-zinc-400">
                {formatDuration(detail.duration_sec)}
              </span>
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div
              className={cn(
                "flex flex-col items-center rounded-xl border px-5 py-2",
                combinedColorClass(detail.combined),
              )}
            >
              <span className="text-3xl font-bold leading-none tabular-nums">
                {combinedDisplay}
              </span>
              <span className="mt-1 text-[10px] font-medium tracking-wide uppercase opacity-80">
                Combined
              </span>
            </div>
            <p className="text-xs text-zinc-500">
              {detail.review ? (
                <>
                  Reviewed:{" "}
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
                <span className="text-zinc-500">Unreviewed</span>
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
