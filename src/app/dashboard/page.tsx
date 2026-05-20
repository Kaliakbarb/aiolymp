import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SeedButton } from "@/components/dev/SeedButton";
import { AppHeader } from "@/components/layout/AppHeader";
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
    <div className="min-h-screen bg-background">
      <AppHeader displayName={displayName} role={role} />

      <main className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Contests</h1>
            <p className="text-sm text-muted-foreground">
              Welcome back, {displayName}.
            </p>
          </div>
          {isDev && <SeedButton />}
        </div>

        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-primary"
            />
            <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Active contests
            </h2>
            <span className="font-mono text-xs text-muted-foreground/70">
              {active.length}
            </span>
          </div>
          {active.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card/30 p-10 text-center">
              <p className="text-sm text-muted-foreground">
                No active contests.
              </p>
              {isDev && (
                <p className="mt-1 text-xs text-muted-foreground/70">
                  Use &quot;Seed dev data&quot; to create one.
                </p>
              )}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {active.map((c) => (
                <Card
                  key={c.id}
                  className="flex flex-col transition-colors hover:bg-accent/40"
                >
                  <CardHeader>
                    <CardTitle className="flex items-start justify-between gap-2">
                      <span className="min-w-0 truncate">{c.title}</span>
                      {c.is_demo ? (
                        <Badge
                          variant="outline"
                          className="shrink-0 font-mono text-[10px] tracking-wide uppercase"
                        >
                          Demo
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="shrink-0 gap-1.5 border-primary/30 font-mono text-[10px] tracking-wide text-primary uppercase"
                        >
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-primary"
                          />
                          Active
                        </Badge>
                      )}
                    </CardTitle>
                    {c.description && (
                      <CardDescription className="line-clamp-2">
                        {c.description}
                      </CardDescription>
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
          <section className="mt-10 space-y-3">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-muted-foreground/40"
              />
              <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Past contests
              </h2>
              <span className="font-mono text-xs text-muted-foreground/70">
                {past.length}
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {past.map((c) => (
                <Card
                  key={c.id}
                  className="flex flex-col opacity-65 transition-opacity hover:opacity-90"
                >
                  <CardHeader>
                    <CardTitle className="flex items-start justify-between gap-2">
                      <span className="min-w-0 truncate">{c.title}</span>
                      <Badge
                        variant="outline"
                        className="shrink-0 font-mono text-[10px] tracking-wide text-muted-foreground uppercase"
                      >
                        Ended
                      </Badge>
                    </CardTitle>
                    {c.description && (
                      <CardDescription className="line-clamp-2">
                        {c.description}
                      </CardDescription>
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
