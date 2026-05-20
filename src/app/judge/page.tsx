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

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="flex h-16 items-center justify-between border-b border-zinc-800 px-6">
        <div className="flex items-center gap-2">
          <Gavel className="size-5 text-emerald-400" />
          <span className="font-semibold">Judge Dashboard</span>
        </div>
        <UserMenu displayName={displayName} />
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Sessions</h1>
            <p className="text-sm text-zinc-400">
              {sessions.length} session{sessions.length === 1 ? "" : "s"} to
              review.
            </p>
          </div>
          <ContestFilter contests={contests} selected={contest} />
        </div>

        <SessionsTable rows={sessions} />
      </main>
    </div>
  );
}
