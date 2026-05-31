import type { Metadata } from "next";

import { Logo } from "@/components/Logo";
import { StartDemoButton } from "@/components/demo/StartDemoButton";

export const metadata: Metadata = {
  title: "Live Demo — Integrity",
  description: "Watch the system detect copy-paste cheating in real time.",
};

const HIGHLIGHTS: ReadonlyArray<{ title: string; detail: string }> = [
  {
    title: "Paste detection",
    detail: "Large clipboard inserts are flagged the moment they land.",
  },
  {
    title: "Focus tracking",
    detail: "Tab switches away from the editor are timed and scored.",
  },
  {
    title: "Live integrity score",
    detail: "A combined verdict is computed from every signal collected.",
  },
];

export default function DemoPage(): React.JSX.Element {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-6 py-20 text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,oklch(0.72_0.17_162_/_0.18),transparent_70%)]"
      />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center gap-8 text-center">
        <Logo className="text-xl" />

        <div className="flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-xs tracking-wide text-primary uppercase">
            <span className="size-1.5 rounded-full bg-primary" />
            Live demo
          </span>

          <h1 className="text-5xl font-semibold tracking-tight text-balance sm:text-6xl">
            Watch the monitor work
          </h1>

          <p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">
            See the system detect copy-paste cheating in real time.
          </p>

          <p className="max-w-lg text-sm text-pretty text-muted-foreground">
            Start a shared demo session, solve a quick task, and we&apos;ll
            replay every suspicious signal we caught — paste events, tab
            switches, and pace shifts — with a final integrity score.
          </p>
        </div>

        <StartDemoButton />

        <ul className="mt-4 grid w-full gap-3 text-left sm:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
            <li
              key={item.title}
              className="rounded-xl border border-border bg-card/60 p-4 ring-1 ring-white/5"
            >
              <p className="text-sm font-semibold text-primary">
                {item.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {item.detail}
              </p>
            </li>
          ))}
        </ul>

        <p className="text-xs text-muted-foreground/70">
          No account required — the demo runs as a shared visitor session.
        </p>
      </div>
    </main>
  );
}
