import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";

import { TelemetryBackdrop } from "./TelemetryBackdrop";

/**
 * Landing hero — wordmark, headline, sub-line, primary CTAs.
 *
 * Stateless and dependency-free aside from <Link>, so it renders as a
 * Server Component.
 */
export function Hero(): React.JSX.Element {
  return (
    <section className="relative isolate flex flex-col items-center px-6 pt-20 pb-24 text-center duration-500 sm:pt-28 sm:pb-32 animate-in fade-in slide-in-from-bottom-2">
      <TelemetryBackdrop />

      <Logo className="text-base text-muted-foreground" />

      <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-xs text-muted-foreground ring-1 ring-white/5">
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-primary"
        />
        Process Integrity Monitor
        <span aria-hidden="true" className="text-muted-foreground/40">
          /
        </span>
        <span className="text-foreground">v2</span>
      </div>

      <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
        Integrity is about{" "}
        <span className="text-primary">how</span>{" "}a solution was
        written&nbsp;&mdash; not just what was submitted.
      </h1>

      <p className="mt-6 max-w-xl text-base text-pretty text-muted-foreground sm:text-lg">
        Process Integrity Monitor analyzes the recorded process of a coding
        olympiad submission&nbsp;&mdash; paste events, tab-aways, typing
        tempo&nbsp;&mdash; and surfaces a reasoned case of AI-assisted cheating
        to a human judge.
      </p>

      <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
        <Button asChild size="lg" className="px-5">
          <Link href="/demo">Try the live demo</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="px-5">
          <Link href="/login">Log in</Link>
        </Button>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        New here?{" "}
        <Link
          href="/signup"
          className="font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>

      <p className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
        Privacy-first capture &mdash; letter keys are never stored
      </p>
    </section>
  );
}
