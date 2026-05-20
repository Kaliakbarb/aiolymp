import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";

export default async function Home() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      redirect("/dashboard");
    }
  } catch {
    // Ignore auth lookup failures and render the landing page.
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-8 text-center">
      <div className="flex flex-col items-center gap-4">
        <Logo className="text-2xl text-muted-foreground" />
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Process Integrity Monitor
        </h1>
        <p className="max-w-md text-lg text-muted-foreground">
          Behavioral integrity analysis for coding olympiads.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild>
          <Link href="/login">Log in</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/signup">Sign up</Link>
        </Button>
      </div>
      <Link href="/demo" className="group block w-full max-w-md">
        <Card className="ring-emerald-500/30 transition-all group-hover:ring-emerald-500/60 group-hover:shadow-lg">
          <CardContent className="flex items-center gap-4 text-left">
            <span
              aria-hidden="true"
              className="size-3 shrink-0 rounded-full bg-emerald-500"
            />
            <div className="flex flex-col gap-1">
              <CardTitle className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                Try the demo
                <span
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5"
                >
                  &rarr;
                </span>
              </CardTitle>
              <CardDescription>
                Trigger copy-paste cheating and watch the integrity monitor
                catch it live &mdash; no account required.
              </CardDescription>
            </div>
          </CardContent>
        </Card>
      </Link>
    </main>
  );
}
