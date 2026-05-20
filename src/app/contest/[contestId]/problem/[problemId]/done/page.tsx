import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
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
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="flex max-w-sm flex-col items-center text-center">
        <CheckCircle2 className="size-16 text-emerald-500" />
        <h1 className="mt-4 text-xl font-semibold">Submitted successfully</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your solution has been recorded.
        </p>
        {minutes !== null && (
          <p className="mt-4 text-sm">
            Time on task:{" "}
            <span className="font-medium">
              {minutes} minute{minutes === 1 ? "" : "s"}
            </span>
          </p>
        )}
        {sessionId && (
          <div className="mt-4">
            <AnalysisStatus sessionId={sessionId} />
          </div>
        )}
        <Button asChild className="mt-6">
          <Link href={`/contest/${contestId}`}>Back to contest</Link>
        </Button>
      </div>
    </div>
  );
}
