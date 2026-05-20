import { redirect } from "next/navigation";
import { Gavel } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getContests, getJudgeSessions } from "@/lib/judge/queries";
import { ContestFilter } from "@/components/judge/ContestFilter";
import { SessionsTable } from "@/components/judge/SessionsTable";
import { UserMenu } from "@/components/layout/UserMenu";
import type { Role } from "@/types/db";

interface JudgePageProps {
  searchParams: Promise<{ contest?: string }>;
}

export default async function JudgePage({ searchParams }: JudgePageProps) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profileRow } = await supabase
    .from("profiles")
    .select("display_name, role")
    .eq("id", user.id)
    .single();
  const profile = profileRow as { display_name: string; role: Role } | null;
  const role: Role = profile?.role ?? "student";
  if (role !== "judge" && role !== "admin") redirect("/dashboard");

  const displayName = profile?.display_name ?? user.email ?? "User";

  const { contest } = await searchParams;
  const contests = await getContests();
  const sessions = await getJudgeSessions(contest);

  const reviewed = sessions.filter((s) => s.verdict !== null).length;
  const pending = sessions.length - reviewed;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-border bg-background/90 px-6 backdrop-blur">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-md bg-secondary ring-1 ring-white/5">
            <Gavel className="size-4 text-primary" />
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold tracking-tight">
              Judge Console
            </span>
            <span className="font-mono text-[10px] tracking-wide text-muted-foreground uppercase">
              Process Integrity Monitor
            </span>
          </div>
        </div>
        <UserMenu displayName={displayName} />
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight">Sessions</h1>
            <p className="text-sm text-muted-foreground">
              Review submitted attempts for integrity anomalies.
            </p>
          </div>
          <ContestFilter contests={contests} selected={contest} />
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatTile label="Total" value={sessions.length} />
          <StatTile label="Pending" value={pending} accent="amber" />
          <StatTile label="Reviewed" value={reviewed} accent="emerald" />
          <StatTile label="Contests" value={contests.length} />
        </div>

        <SessionsTable rows={sessions} />
      </main>
    </div>
  );
}

function StatTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: "amber" | "emerald";
}) {
  const valueColor =
    accent === "amber"
      ? "text-amber-400"
      : accent === "emerald"
        ? "text-primary"
        : "text-foreground";

  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3 ring-1 ring-white/5">
      <p className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
        {label}
      </p>
      <p className={`mt-1 font-mono text-2xl leading-none ${valueColor}`}>
        {value}
      </p>
    </div>
  );
}
