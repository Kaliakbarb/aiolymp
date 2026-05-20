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
    <div className="min-h-screen">
      <header className="flex h-16 items-center justify-between gap-4 border-b px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button asChild variant="ghost" size="icon">
            <Link href="/dashboard" aria-label="Back to dashboard">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <h1 className="truncate font-semibold">{contest.title}</h1>
          {ended && <Badge variant="outline">Ended</Badge>}
        </div>
        <div className="flex shrink-0 items-center gap-2 text-sm">
          <Clock className="size-4 text-muted-foreground" />
          <Countdown target={contest.ends_at} />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-8">
        {contest.description && (
          <p className="mb-6 text-sm text-muted-foreground">{contest.description}</p>
        )}
        <h2 className="mb-3 text-sm font-medium text-muted-foreground">Problems</h2>
        {problems.length === 0 ? (
          <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
            No problems in this contest yet.
          </p>
        ) : (
          <div className="space-y-3">
            {problems.map((p, i) => (
              <Card key={p.id}>
                <CardContent className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        #{i + 1}
                      </span>
                      <span className="font-medium">{p.title}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Code2 className="size-3.5" />
                        {p.language}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="size-3.5" />
                        {p.time_limit_min} min
                      </span>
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
