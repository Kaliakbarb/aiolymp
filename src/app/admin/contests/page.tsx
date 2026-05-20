import Link from "next/link";
import { ArrowRight, CalendarRange } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CreateContestForm } from "@/components/admin/CreateContestForm";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Contest } from "@/types/db";

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function AdminContestsPage() {
  const supabase = await createClient();

  const { data: contestRows } = await supabase
    .from("contests")
    .select("*")
    .order("created_at", { ascending: false });
  const contests = (contestRows ?? []) as Contest[];

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Contests</h1>
        <p className="text-sm text-muted-foreground">
          Create contests and manage their problems.
        </p>
      </div>

      <div className="mb-8">
        <CreateContestForm />
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          All contests
        </h2>
        {contests.length === 0 ? (
          <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
            No contests yet. Create your first one above.
          </p>
        ) : (
          <div className="space-y-3">
            {contests.map((contest) => (
              <Link
                key={contest.id}
                href={`/admin/contests/${contest.id}`}
                className="block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Card className="transition-colors hover:bg-muted/40">
                  <CardContent className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-medium">
                          {contest.title}
                        </span>
                        {contest.is_demo && (
                          <Badge variant="secondary">Demo</Badge>
                        )}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CalendarRange className="size-3.5" />
                        <span>
                          {formatDateTime(contest.starts_at)} &ndash;{" "}
                          {formatDateTime(contest.ends_at)}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
