import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Clock, Code2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Countdown } from "@/components/contest/Countdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Contest, Problem } from "@/types/db";

export default async function ContestPage({
  params,
}: {
  params: Promise<{ contestId: string }>;
}) {
  const { contestId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: contestRow } = await supabase
    .from("contests")
    .select("*")
    .eq("id", contestId)
    .single();
  if (!contestRow) notFound();
  const contest = contestRow as Contest;

  const { data: problemRows } = await supabase
    .from("problems")
    .select("*")
    .eq("contest_id", contestId)
    .order("order_idx", { ascending: true });
  const problems = (problemRows ?? []) as Problem[];

  // Server Component: rendered once per request — stable within a render.
  // eslint-disable-next-line react-hooks/purity
  const ended = new Date(contest.ends_at).getTime() <= Date.now();

  return (
    <div className="min-h-screen bg-background">
      <header className="flex h-16 items-center justify-between gap-4 border-b border-border bg-card/40 px-6 ring-1 ring-white/5">
        <div className="flex min-w-0 items-center gap-3">
          <Button asChild variant="ghost" size="icon">
            <Link href="/dashboard" aria-label="Back to dashboard">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <h1 className="truncate font-semibold tracking-tight">
            {contest.title}
          </h1>
          {ended && (
            <Badge
              variant="outline"
              className="shrink-0 font-mono text-[10px] tracking-wide text-muted-foreground uppercase"
            >
              Ended
            </Badge>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2 rounded-md border border-border bg-background/60 px-2.5 py-1.5">
          <Clock className="size-3.5 text-muted-foreground" />
          <Countdown
            target={contest.ends_at}
            className={ended ? "text-muted-foreground" : "text-foreground"}
          />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-8">
        {contest.description && (
          <p className="mb-6 text-sm text-muted-foreground">
            {contest.description}
          </p>
        )}
        <div className="mb-3 flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-primary"
          />
          <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Problems
          </h2>
          <span className="font-mono text-xs text-muted-foreground/70">
            {problems.length}
          </span>
        </div>
        {problems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card/30 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              No problems in this contest yet.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {problems.map((p, i) => (
              <Card
                key={p.id}
                size="sm"
                className="transition-colors hover:bg-accent/40"
              >
                <CardContent className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-background/60 font-mono text-xs text-muted-foreground tabular-nums">
                      {(i + 1).toString().padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <span className="block truncate font-medium">
                        {p.title}
                      </span>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded border border-border bg-background/60 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                          <Code2 className="size-3" />
                          {p.language}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded border border-border bg-background/60 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                          <Clock className="size-3" />
                          {p.time_limit_min}m
                        </span>
                      </div>
                    </div>
                  </div>
                  {ended ? (
                    <Button size="sm" variant="outline" disabled>
                      Closed
                    </Button>
                  ) : (
                    <Button asChild size="sm">
                      <Link href={`/contest/${contestId}/problem/${p.id}`}>
                        Start
                      </Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
