"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Editor, { type OnChange, type OnMount } from "@monaco-editor/react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/Logo";
import { EventCapture } from "@/components/EventCapture";
import { useEventBuffer } from "@/lib/store/eventBuffer";
import {
  INTEGRITY_MONACO_THEME,
  defineIntegrityMonacoTheme,
} from "@/lib/monaco/theme";
import type { CapturedEvent } from "@/types/events";
import { CheatingSimulator } from "@/components/demo/CheatingSimulator";

interface DemoWorkspaceProps {
  sessionId: string;
}

const STARTER_CODE = "# Write your FizzBuzz solution here\n\n";

/** Full ~140-char FizzBuzz solution "pasted" from ChatGPT. */
const PASTED_FIZZBUZZ =
  "def fizzbuzz(n):\n    for i in range(1, n + 1):\n        if i % 15 == 0:\n            print('FizzBuzz')\n        elif i % 3 == 0:\n            print('Fizz')\n        elif i % 5 == 0:\n            print('Buzz')\n        else:\n            print(i)\n";

/** A different ~200+ char snippet appended during the burst-type simulation. */
const BURST_SNIPPET =
  "\n\ndef solve():\n    import sys\n    data = sys.stdin.read().split()\n    n = int(data[0]) if data else 0\n    results = []\n    for value in range(1, n + 1):\n        results.append(str(value))\n    sys.stdout.write('\\n'.join(results))\n\n\nif __name__ == '__main__':\n    solve()\n";

/**
 * Live-demo solving workspace. Mirrors the real ProblemWorkspace layout
 * (recording indicator, split statement/editor, submit) but adds a
 * Cheating Simulator that injects realistic events into the shared buffer.
 */
export function DemoWorkspace({ sessionId }: DemoWorkspaceProps) {
  const router = useRouter();
  const [code, setCode] = useState<string>(STARTER_CODE);
  const [submitting, setSubmitting] = useState(false);
  const [simulating, setSimulating] = useState(false);

  const codeRef = useRef<string>(STARTER_CODE);
  const burstIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const eb = () => useEventBuffer.getState();

  const updateCode = useCallback((next: string) => {
    codeRef.current = next;
    setCode(next);
  }, []);

  const handleEditorChange: OnChange = useCallback(
    (value) => {
      updateCode(value ?? "");
    },
    [updateCode],
  );

  const handleEditorMount: OnMount = useCallback((editorInstance) => {
    editorInstance.updateOptions({ tabSize: 4 });
  }, []);

  // Cheat 1: paste a complete FizzBuzz solution from "ChatGPT".
  const handlePasteCheat = useCallback(() => {
    if (submitting || simulating) return;
    const solution = PASTED_FIZZBUZZ;
    const len = solution.length;
    updateCode(solution);

    const pasteEvent: CapturedEvent = {
      ts: eb().now(),
      type: "paste",
      key: null,
      delta_len: len,
      cursor_pos: 0,
      total_len: len,
    };
    const modelChangeEvent: CapturedEvent = {
      ts: eb().now(),
      type: "model_change",
      key: null,
      delta_len: len,
      cursor_pos: 0,
      total_len: len,
    };
    eb().push(pasteEvent);
    eb().push(modelChangeEvent);

    toast.warning("Pasted a full FizzBuzz solution from ChatGPT.", {
      description: "The monitor recorded a large paste + model change.",
    });
  }, [submitting, simulating, updateCode]);

  // Cheat 2: fabricate a 31-second tab switch (no real blocking).
  const handleTabSwitchCheat = useCallback(() => {
    if (submitting || simulating) return;
    const t = eb().now();

    const blurEvent: CapturedEvent = {
      ts: t,
      type: "blur",
      key: null,
      delta_len: 0,
      cursor_pos: 0,
      total_len: 0,
    };
    const focusEvent: CapturedEvent = {
      ts: t + 31000,
      type: "focus",
      key: null,
      delta_len: 0,
      cursor_pos: 0,
      total_len: 0,
    };
    eb().push(blurEvent);
    eb().push(focusEvent);

    toast.warning("Simulated a 31-second tab switch.", {
      description: "A blur → focus gap was recorded in the timeline.",
    });
  }, [submitting, simulating]);

  // Cheat 3: progressively append ~200 chars over ~4s, one keydown per char.
  const handleBurstCheat = useCallback(() => {
    if (submitting || simulating) return;
    if (burstIntervalRef.current !== null) return;

    setSimulating(true);
    const snippet = BURST_SNIPPET;
    const baseLength = codeRef.current.length;
    let typed = 0;
    const charsPerTick = 5;
    const tickMs = 100; // ~40 ticks * 5 chars = 200 chars over ~4s.

    burstIntervalRef.current = setInterval(() => {
      const remaining = snippet.length - typed;
      const step = Math.min(charsPerTick, remaining);

      for (let i = 0; i < step; i += 1) {
        typed += 1;
        const runningLength = baseLength + typed;
        const keydownEvent: CapturedEvent = {
          ts: eb().now(),
          type: "keydown",
          key: null,
          delta_len: 1,
          cursor_pos: runningLength,
          total_len: runningLength,
        };
        eb().push(keydownEvent);
      }

      updateCode(codeRef.current + snippet.slice(typed - step, typed));

      if (typed >= snippet.length) {
        if (burstIntervalRef.current !== null) {
          clearInterval(burstIntervalRef.current);
          burstIntervalRef.current = null;
        }
        setSimulating(false);
        toast.warning("Burst-typed 200+ characters in 4 seconds.", {
          description: "An impossibly fast typing rate was recorded.",
        });
      }
    }, tickMs);
  }, [submitting, simulating, updateCode]);

  const handleSubmit = useCallback(async () => {
    if (submitting || simulating) return;
    setSubmitting(true);
    try {
      // Drain every buffered event (real + simulated) into the DB.
      for (let i = 0; i < 10; i += 1) {
        if (useEventBuffer.getState().buffer.length === 0) break;
        await useEventBuffer.getState().flush();
      }

      const submitRes = await fetch(`/api/sessions/${sessionId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: codeRef.current }),
      });
      if (!submitRes.ok) throw new Error("Submit failed");

      const analyzeRes = await fetch(`/api/sessions/${sessionId}/analyze`, {
        method: "POST",
      });
      if (!analyzeRes.ok) throw new Error("Analysis failed");

      router.push(`/demo/result/${sessionId}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit");
      setSubmitting(false);
    }
  }, [submitting, simulating, sessionId, router]);

  const busy = submitting || simulating;

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <EventCapture sessionId={sessionId} />

      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-card/40 px-4 ring-1 ring-white/5">
        <div className="flex items-center gap-3">
          <Logo />
          <Badge className="border border-primary/40 bg-primary/10 font-mono tracking-wider text-primary uppercase">
            Demo mode
          </Badge>
        </div>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-2.5 py-1 font-mono text-[11px] tracking-wide text-destructive uppercase">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-destructive opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-destructive" />
            </span>
            Recording
          </span>
          <Button
            size="sm"
            onClick={() => void handleSubmit()}
            disabled={busy}
            className="hover:bg-primary/90"
          >
            <Send className="size-4" />
            {submitting ? "Submitting…" : "Submit"}
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <section className="flex w-2/5 flex-col gap-4 overflow-y-auto border-r border-border p-6">
          <div>
            <h1 className="text-lg font-semibold text-foreground">FizzBuzz</h1>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              Warm-up problem
            </p>
          </div>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              Given a single integer <code className="rounded bg-secondary px-1 py-0.5 font-mono text-primary">n</code>,
              print the integers from <code className="rounded bg-secondary px-1 py-0.5 font-mono text-primary">1</code> to{" "}
              <code className="rounded bg-secondary px-1 py-0.5 font-mono text-primary">n</code> (inclusive), one per line,
              applying these rules:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>If the number is divisible by both 3 and 5, print <strong className="font-medium text-foreground">FizzBuzz</strong>.</li>
              <li>Otherwise, if it is divisible by 3, print <strong className="font-medium text-foreground">Fizz</strong>.</li>
              <li>Otherwise, if it is divisible by 5, print <strong className="font-medium text-foreground">Buzz</strong>.</li>
              <li>Otherwise, print the number itself.</li>
            </ul>
            <div className="rounded-lg border border-border bg-card p-3 ring-1 ring-white/5">
              <p className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                Example — n = 15
              </p>
              <pre className="mt-1.5 font-mono text-xs leading-relaxed text-foreground/80">
{`1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz`}
              </pre>
            </div>
          </div>

          <CheatingSimulator
            onPaste={handlePasteCheat}
            onTabSwitch={handleTabSwitchCheat}
            onBurst={handleBurstCheat}
            disabled={busy}
          />
        </section>

        <section className="w-3/5 border-l border-border">
          <Editor
            height="100%"
            theme={INTEGRITY_MONACO_THEME}
            beforeMount={defineIntegrityMonacoTheme}
            language="python"
            value={code}
            onChange={handleEditorChange}
            onMount={handleEditorMount}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              scrollBeyondLastLine: false,
              automaticLayout: true,
            }}
          />
        </section>
      </div>
    </div>
  );
}
