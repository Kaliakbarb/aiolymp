import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { AnalysisStatus } from "@/components/contest/AnalysisStatus";
import type { Session } from "@/types/db";

export default async function DonePage({
  params,
  searchParams,
}: {
  params: Promise<{ contestId: string; problemId: string }>;
  searchParams: Promise<{ session?: string }>;
}) {
  const { contestId } = await params;
  const { session: sessionId } = await searchParams;
  const supabase = await createClient();

  let minutes: number | null = null;
  if (sessionId) {
    const { data } = await supabase
      .from("sessions")
      .select("started_at, finished_at")
      .eq("id", sessionId)
      .single();
    const row = data as Pick<Session, "started_at" | "finished_at"> | null;
    if (row?.finished_at) {
      const ms =
        new Date(row.finished_at).getTime() - new Date(row.started_at).getTime();
      minutes = Math.max(1, Math.round(ms / 60000));
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm overflow-hidden rounded-xl border border-border bg-card ring-1 ring-white/5">
        <div className="flex flex-col items-center px-8 py-9 text-center">
          <div className="flex size-12 items-center justify-center rounded-full border border-primary/30 bg-primary/10">
            <CheckCircle2 className="size-6 text-primary" />
          </div>
          <h1 className="mt-4 text-lg font-semibold tracking-tight">
            Submitted
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your solution has been recorded.
          </p>

          {minutes !== null && (
            <div className="mt-5 flex w-full items-center justify-between rounded-lg border border-border bg-background/60 px-3 py-2.5">
              <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                Time on task
              </span>
              <span className="font-mono text-sm tabular-nums">
                {minutes} min
              </span>
            </div>
          )}
        </div>

        {sessionId && (
          <div className="border-t border-border px-8 py-4">
            <AnalysisStatus sessionId={sessionId} />
          </div>
        )}

        <div className="border-t border-border bg-muted/30 px-8 py-4">
          <Button asChild variant="outline" className="w-full">
            <Link href={`/contest/${contestId}`}>
              <ArrowLeft className="size-4" />
              Back to contest
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
