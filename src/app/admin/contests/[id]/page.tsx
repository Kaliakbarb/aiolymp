import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarRange, Clock, Code2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CreateProblemForm } from "@/components/admin/CreateProblemForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionLabel } from "@/components/ui/section-label";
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
        <SectionLabel dot count={problems.length}>
          Problems
        </SectionLabel>
        {problems.length === 0 ? (
          <EmptyState
            icon={Code2}
            title="No problems yet"
            description="Add the first problem to this contest with the form below."
          />
        ) : (
          <div className="space-y-2.5">
            {problems.map((problem, index) => (
              <Card
                key={problem.id}
                size="sm"
                style={{ animationDelay: `${index * 55}ms` }}
                className="animate-card-enter"
              >
                <CardContent className="flex items-center gap-3.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-background/60 font-mono text-xs text-muted-foreground tabular-nums">
                    {(index + 1).toString().padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate font-medium">
                      {problem.title}
                    </span>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded border border-border bg-background/60 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                        <Code2 className="size-3" />
                        {problem.language}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded border border-border bg-background/60 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                        <Clock className="size-3" />
                        {problem.time_limit_min}m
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
