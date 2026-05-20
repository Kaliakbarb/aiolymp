"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

interface StartDemoResponse {
  sessionId: string;
}

export function StartDemoButton(): React.JSX.Element {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleStart(): Promise<void> {
    setLoading(true);
    try {
      const res = await fetch("/api/demo/start", { method: "POST" });
      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const data = (await res.json()) as Partial<StartDemoResponse>;
      if (typeof data.sessionId !== "string" || data.sessionId.length === 0) {
        throw new Error("Missing session id in response");
      }

      router.push(`/demo/run?session=${encodeURIComponent(data.sessionId)}`);
    } catch {
      toast.error("Could not start the demo session. Please try again.");
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      size="lg"
      disabled={loading}
      onClick={() => {
        void handleStart();
      }}
      className="h-12 rounded-xl bg-emerald-500 px-8 text-base font-semibold text-emerald-950 shadow-lg shadow-emerald-500/25 transition-all hover:bg-emerald-400 hover:shadow-emerald-400/40 focus-visible:ring-emerald-400/50 disabled:opacity-70"
    >
      {loading ? "Starting…" : "Start demo session"}
    </Button>
  );
}
