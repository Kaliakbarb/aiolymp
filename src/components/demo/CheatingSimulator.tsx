"use client";

import { ClipboardPaste, MonitorX, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface CheatingSimulatorProps {
  onPaste: () => void | Promise<void>;
  onTabSwitch: () => void | Promise<void>;
  onBurst: () => void | Promise<void>;
  disabled: boolean;
}

interface CheatAction {
  label: string;
  caption: string;
  icon: typeof ClipboardPaste;
  run: () => void | Promise<void>;
}

/**
 * Presentational "danger" panel for the live demo. Each button triggers a
 * cheating pattern in the parent workspace — the integrity monitor records
 * the exact same events it would for a real action.
 */
export function CheatingSimulator({
  onPaste,
  onTabSwitch,
  onBurst,
  disabled,
}: CheatingSimulatorProps) {
  const actions: CheatAction[] = [
    {
      label: "Paste FizzBuzz from ChatGPT",
      caption: "Drops a full solution in one shot — fires paste + model_change events.",
      icon: ClipboardPaste,
      run: onPaste,
    },
    {
      label: "Switch tab for 30 sec",
      caption: "Fabricates a 31-second blur → focus gap, like leaving for a hint.",
      icon: MonitorX,
      run: onTabSwitch,
    },
    {
      label: "Burst type 200 chars",
      caption: "Floods ~200 keystrokes over 4s — an inhumanly fast typing burst.",
      icon: Zap,
      run: onBurst,
    },
  ];

  return (
    <section className="rounded-xl border border-amber-500/40 bg-amber-950/30 p-4 shadow-[0_0_0_1px_rgba(245,158,11,0.08)]">
      <div className="flex items-center gap-2">
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex size-2.5 rounded-full bg-amber-400" />
        </span>
        <h2 className="text-sm font-semibold tracking-wide text-amber-300">
          Cheating Simulator
        </h2>
        <Badge className="border-amber-500/40 bg-amber-500/15 text-amber-300">
          sandbox
        </Badge>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-amber-200/70">
        Trigger cheating patterns — the monitor records the same events as real
        actions.
      </p>

      <div className="mt-3 grid gap-2.5">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <div key={action.label} className="flex flex-col gap-1">
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={disabled}
                onClick={() => void action.run()}
                className="w-full justify-start border-amber-500/40 bg-amber-500/10 text-amber-100 hover:bg-amber-500/20 hover:text-amber-50 disabled:opacity-40"
              >
                <Icon className="size-4 text-amber-400" />
                {action.label}
              </Button>
              <p className="pl-1 text-[11px] leading-snug text-amber-200/55">
                {action.caption}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
