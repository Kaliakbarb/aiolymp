import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Gavel, ShieldCheck, Settings } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SeedButton } from "@/components/dev/SeedButton";
import { UserMenu } from "@/components/layout/UserMenu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Contest, Role } from "@/types/db";

export default async function DashboardPage() {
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
  const displayName = profile?.display_name ?? user.email ?? "User";
  const role: Role = profile?.role ?? "student";

  const { data: contestRows } = await supabase
    .from("contests")
    .select("*")
    .order("ends_at", { ascending: true });
  const contests = (contestRows ?? []) as Contest[];

  // Server Component: rendered once per request, so the current time is
  // stable within a render — the react-hooks/purity warning is a false positive here.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const active = contests.filter((c) => new Date(c.ends_at).getTime() > now);
  const past = contests.filter((c) => new Date(c.ends_at).getTime() <= now);
  const isDev = process.env.NODE_ENV === "development";

  return (
    <div className="min-h-screen">
      <header className="flex h-16 items-center justify-between border-b px-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5" />
          <span className="font-semibold">Process Integrity Monitor</span>
        </div>
        <UserMenu displayName={displayName} />
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Contests</h1>
            <p className="text-sm text-muted-foreground">
              Welcome back, {displayName}.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isDev && <SeedButton />}
            {role !== "student" && (
              <Button asChild variant="secondary">
                <Link href="/judge">
                  <Gavel className="size-4" />
                  Go to judge dashboard
                </Link>
              </Button>
            )}
            {role === "admin" && (
              <Button asChild variant="secondary">
                <Link href="/admin">
                  <Settings className="size-4" />
                  Admin panel
                </Link>
              </Button>
            )}
          </div>
        </div>

        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground">
            Active contests
          </h2>
          {active.length === 0 ? (
            <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
              No active contests.
              {isDev ? ' Use "Seed dev data" to create one.' : ""}
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {active.map((c) => (
                <Card key={c.id} className="flex flex-col">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {c.title}
                      {c.is_demo && <Badge variant="secondary">Demo</Badge>}
                    </CardTitle>
                    {c.description && (
                      <CardDescription>{c.description}</CardDescription>
                    )}
                  </CardHeader>
                  <CardFooter className="mt-auto">
                    <Button asChild className="w-full">
                      <Link href={`/contest/${c.id}`}>
                        Enter
                        <ArrowRight className="size-4" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </section>

        {past.length > 0 && (
          <section className="mt-8 space-y-3">
            <h2 className="text-sm font-medium text-muted-foreground">
              Past contests
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {past.map((c) => (
                <Card key={c.id} className="flex flex-col opacity-60">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {c.title}
                      <Badge variant="outline">Ended</Badge>
                    </CardTitle>
                    {c.description && (
                      <CardDescription>{c.description}</CardDescription>
                    )}
                  </CardHeader>
                  <CardFooter className="mt-auto">
                    <Button asChild variant="outline" className="w-full">
                      <Link href={`/contest/${c.id}`}>View</Link>
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
