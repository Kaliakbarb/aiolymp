import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarRange, Clock, Code2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CreateProblemForm } from "@/components/admin/CreateProblemForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Contest, Problem } from "@/types/db";

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function AdminContestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: contestRow } = await supabase
    .from("contests")
    .select("*")
    .eq("id", id)
    .single();
  if (!contestRow) notFound();
  const contest = contestRow as Contest;

  const { data: problemRows } = await supabase
    .from("problems")
    .select("*")
    .eq("contest_id", id)
    .order("order_idx", { ascending: true });
  const problems = (problemRows ?? []) as Problem[];

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2.5">
        <Link href="/admin/contests">
          <ArrowLeft className="size-4" />
          Back to contests
        </Link>
      </Button>

      <div className="mb-6">
        <h1 className="text-2xl font-semibold">{contest.title}</h1>
        <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarRange className="size-4" />
          <span>
            {formatDateTime(contest.starts_at)} &ndash;{" "}
            {formatDateTime(contest.ends_at)}
          </span>
        </div>
        {contest.description && (
          <p className="mt-3 text-sm text-muted-foreground">
            {contest.description}
          </p>
        )}
      </div>

      <section className="mb-8 space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">Problems</h2>
        {problems.length === 0 ? (
          <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
            No problems in this contest yet. Add one below.
          </p>
        ) : (
          <div className="space-y-3">
            {problems.map((problem, index) => (
              <Card key={problem.id}>
                <CardContent className="flex items-center gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        #{index + 1}
                      </span>
                      <span className="font-medium">{problem.title}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Code2 className="size-3.5" />
                        {problem.language}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="size-3.5" />
                        {problem.time_limit_min} min
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <CreateProblemForm contestId={id} />
    </div>
  );
}
