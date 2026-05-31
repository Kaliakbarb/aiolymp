import { ScanLine, GitCompareArrows, Binary } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { SectionLabel } from "@/components/ui/section-label";

/**
 * One detection level. Each level's signal color is fixed by the product:
 * L1 = red, L2 = amber, L3 = purple. Color is signal here, never decoration.
 */
interface DetectionLevel {
  readonly id: string;
  readonly index: string;
  readonly name: string;
  readonly tag: string;
  readonly description: string;
  readonly icon: LucideIcon;
  /** Pre-resolved Tailwind classes — kept literal so the JIT can see them. */
  readonly accentText: string;
  readonly accentChip: string;
  readonly accentRing: string;
}

const LEVELS: readonly DetectionLevel[] = [
  {
    id: "level-1",
    index: "01",
    name: "Hard rules",
    tag: "deterministic",
    description:
      "Explainable, auditable flags: a large paste, a long tab-away, or an implausibly fast typing burst. A judge can see exactly why each flag fired.",
    icon: ScanLine,
    accentText: "text-red-400",
    accentChip: "bg-red-500/10 text-red-400 ring-red-500/20",
    accentRing: "group-hover/card:ring-red-500/30",
  },
  {
    id: "level-2",
    index: "02",
    name: "Within-session drift",
    tag: "statistical",
    description:
      "The session is split into thirds. The first third is compared against the last third — a sharp behavioral shift mid-task is suspicious, even when no single event crosses a threshold.",
    icon: GitCompareArrows,
    accentText: "text-amber-400",
    accentChip: "bg-amber-500/10 text-amber-400 ring-amber-500/20",
    accentRing: "group-hover/card:ring-amber-500/30",
  },
  {
    id: "level-3",
    index: "03",
    name: "NRC / PPM",
    tag: "information-theoretic",
    description:
      "A compression model trained on the session's own early behavior. When later behavior compresses far worse — bits-per-symbol spikes — the process has diverged, signalling a behavioral substitution.",
    icon: Binary,
    accentText: "text-purple-400",
    accentChip: "bg-purple-500/10 text-purple-400 ring-purple-500/20",
    accentRing: "group-hover/card:ring-purple-500/30",
  },
];

/**
 * "Three-level detection" section. Stateless — renders as a Server Component.
 */
export function DetectionLevels(): React.JSX.Element {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-20 duration-500 sm:py-24 animate-in fade-in slide-in-from-bottom-2">
      <div className="flex flex-col items-center text-center">
        <SectionLabel tone="primary">Detection engine</SectionLabel>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Three levels, each catching what the level below it misses.
        </h2>
        <p className="mt-4 max-w-xl text-pretty text-muted-foreground">
          Every level runs post-submit, in TypeScript, inside one Next.js app.
          No separate model service, no extra infrastructure.
        </p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {LEVELS.map((level) => {
          const Icon = level.icon;
          return (
            <Card
              key={level.id}
              className={`relative transition-all duration-200 ${level.accentRing} hover:bg-accent`}
            >
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex size-9 items-center justify-center rounded-lg ring-1 ${level.accentChip}`}
                  >
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    LEVEL {level.index}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h3
                    className={`text-lg font-medium tracking-tight ${level.accentText}`}
                  >
                    {level.name}
                  </h3>
                  <span className="font-mono text-[0.7rem] tracking-wide text-muted-foreground">
                    {level.tag}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  {level.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <p className="mt-10 text-center font-mono text-xs text-muted-foreground">
        signals combine into a bounded{" "}
        <span className="text-foreground">V2 risk score</span> &mdash;{" "}
        <span className="text-foreground">1 &minus; exp(&minus;acc)</span>{" "}
        &mdash; surfaced to a human judge.
      </p>
    </section>
  );
}
