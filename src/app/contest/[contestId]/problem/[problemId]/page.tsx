import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProblemWorkspace } from "@/components/contest/ProblemWorkspace";
import { Button } from "@/components/ui/button";
import type { Problem } from "@/types/db";

export default async function ProblemPage({
  params,
}: {
  params: Promise<{ contestId: string; problemId: string }>;
}) {
  const { contestId, problemId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: problemRow } = await supabase
    .from("problems")
    .select("*, contests(ends_at)")
    .eq("id", problemId)
    .single();
  if (!problemRow) notFound();

  const contest = Array.isArray(problemRow.contests)
    ? problemRow.contests[0]
    : problemRow.contests;
  // Server Component: the current time is stable within a single render.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const ended =
    contest != null &&
    new Date(contest.ends_at as string).getTime() <= now;

  if (ended) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-xl font-semibold">This contest has ended</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          You can no longer start this problem.
        </p>
        <Button asChild>
          <Link href={`/contest/${contestId}`}>Back to contest</Link>
        </Button>
      </div>
    );
  }

  return <ProblemWorkspace problem={problemRow as Problem} contestId={contestId} />;
}
