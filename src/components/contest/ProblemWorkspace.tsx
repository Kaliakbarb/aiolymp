"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Editor from "@monaco-editor/react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import { Send } from "lucide-react";
import { toast } from "sonner";
import "highlight.js/styles/github-dark.css";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { Problem } from "@/types/db";

const STARTERS: Record<string, string> = {
  python: "# Write your solution here\n",
};

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}

/**
 * Student solving workspace: problem statement + Monaco editor.
 * Creates a session on entry; submit / abandon update its status.
 * (Keystroke capture is added in a later phase — here only the
 * "Recording active" indicator is shown.)
 */
export function ProblemWorkspace({
  problem,
  contestId,
}: {
  problem: Problem;
  contestId: string;
}) {
  const router = useRouter();
  const [code, setCode] = useState<string>(STARTERS[problem.language] ?? "");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(problem.time_limit_min * 60);

  const sessionIdRef = useRef<string | null>(null);
  const submittedRef = useRef(false);
  const createdRef = useRef(false);

  // Start the session once on entry.
  useEffect(() => {
    if (createdRef.current) return;
    createdRef.current = true;
    void (async () => {
      try {
        const res = await fetch("/api/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ problem_id: problem.id }),
        });
        if (!res.ok) throw new Error("Could not start session");
        const body = (await res.json()) as { id: string };
        sessionIdRef.current = body.id;
        setSessionId(body.id);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not start session");
      }
    })();
  }, [problem.id]);

  // Problem time-limit countdown.
  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Mark the session abandoned if the student leaves without submitting.
  useEffect(() => {
    const handler = () => {
      if (submittedRef.current || !sessionIdRef.current) return;
      const blob = new Blob([JSON.stringify({ status: "abandoned" })], {
        type: "application/json",
      });
      navigator.sendBeacon(`/api/sessions/${sessionIdRef.current}`, blob);
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!sessionId || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "submitted",
          finished_at: new Date().toISOString(),
        }),
      });
      if (!res.ok) throw new Error("Submit failed");
      submittedRef.current = true;
      router.push(
        `/contest/${contestId}/problem/${problem.id}/done?session=${sessionId}`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Submit failed");
      setSubmitting(false);
    }
  }, [sessionId, submitting, router, contestId, problem.id]);

  const lowTime = secondsLeft <= 5 * 60;

  return (
    <div className="flex h-screen flex-col">
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b px-4">
        <h1 className="truncate text-sm font-semibold">{problem.title}</h1>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-red-500" />
            </span>
            Recording active
          </span>
          <span
            className={cn(
              "font-mono text-sm tabular-nums",
              lowTime ? "text-destructive" : "text-foreground",
            )}
          >
            {formatClock(secondsLeft)}
          </span>
          <Button size="sm" onClick={handleSubmit} disabled={!sessionId || submitting}>
            <Send className="size-4" />
            {submitting ? "Submitting…" : "Submit"}
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <section className="w-2/5 overflow-y-auto border-r p-6">
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeHighlight]}>
              {problem.statement_md}
            </ReactMarkdown>
          </div>
        </section>
        <section className="w-3/5">
          <Editor
            height="100%"
            theme="vs-dark"
            language={problem.language}
            value={code}
            onChange={(value) => setCode(value ?? "")}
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
