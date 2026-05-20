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
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-zinc-950 px-6 py-20 text-zinc-100">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(16,185,129,0.18),transparent_70%)]"
      />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center gap-8 text-center">
        <Logo className="text-xl" />

        <div className="flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium tracking-wide text-emerald-300 uppercase">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Live demo
          </span>

          <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl">
            Live Demo
          </h1>

          <p className="max-w-xl text-lg text-zinc-300 sm:text-xl">
            Watch the system detect copy-paste cheating in real time.
          </p>

          <p className="max-w-lg text-sm text-zinc-500">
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
              className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4"
            >
              <p className="text-sm font-semibold text-emerald-300">
                {item.title}
              </p>
              <p className="mt-1 text-xs text-zinc-400">{item.detail}</p>
            </li>
          ))}
        </ul>

        <p className="text-xs text-zinc-600">
          No account required — the demo runs as a shared visitor session.
        </p>
      </div>
    </main>
  );
}
