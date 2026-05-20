"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { JudgeReview, Verdict } from "@/types/judge";

const VERDICT_OPTIONS: { value: Verdict; label: string }[] = [
  { value: "clean", label: "Clean" },
  { value: "suspicious", label: "Suspicious" },
  { value: "cheating", label: "Cheating" },
];

interface ReviewSuccess {
  ok: true;
}

function isReviewSuccess(value: unknown): value is ReviewSuccess {
  return (
    typeof value === "object" &&
    value !== null &&
    "ok" in value &&
    (value as { ok: unknown }).ok === true
  );
}

export function ReviewForm({
  sessionId,
  existingReview,
}: {
  sessionId: string;
  existingReview: JudgeReview | null;
}): React.JSX.Element {
  const router = useRouter();
  const [verdict, setVerdict] = React.useState<Verdict | "">(
    existingReview?.verdict ?? "",
  );
  const [comment, setComment] = React.useState<string>(
    existingReview?.comment ?? "",
  );
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    if (verdict === "" || submitting) return;

    setSubmitting(true);
    const trimmedComment = comment.trim();
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          verdict,
          comment: trimmedComment.length > 0 ? trimmedComment : undefined,
        }),
      });

      const payload: unknown = await response.json().catch(() => null);

      if (!response.ok || !isReviewSuccess(payload)) {
        throw new Error("Review request failed");
      }

      toast.success("Review saved", {
        description: "The verdict for this session has been recorded.",
      });
      router.refresh();
    } catch {
      toast.error("Could not save review", {
        description: "Please try again in a moment.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor="review-verdict"
          className="block text-xs font-medium text-zinc-400"
        >
          Verdict
        </label>
        <Select
          value={verdict === "" ? undefined : verdict}
          onValueChange={(value) => setVerdict(value as Verdict)}
          disabled={submitting}
        >
          <SelectTrigger
            id="review-verdict"
            className="w-full border-zinc-700 bg-zinc-900 text-zinc-100"
          >
            <SelectValue placeholder="Select a verdict" />
          </SelectTrigger>
          <SelectContent className="border-zinc-700 bg-zinc-900 text-zinc-100">
            {VERDICT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="review-comment"
          className="block text-xs font-medium text-zinc-400"
        >
          Comment{" "}
          <span className="font-normal text-zinc-600">(optional)</span>
        </label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          disabled={submitting}
          rows={4}
          placeholder="Notes explaining the verdict…"
          className={cn(
            "w-full min-w-0 resize-y rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-2 text-sm text-zinc-100 transition-colors outline-none",
            "placeholder:text-zinc-600 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
            "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
          )}
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        {existingReview ? (
          <p className="text-xs text-zinc-500">
            Last reviewed{" "}
            {new Date(existingReview.reviewed_at).toLocaleString()}
          </p>
        ) : (
          <span className="text-xs text-zinc-600">Not yet reviewed.</span>
        )}
        <Button type="submit" disabled={submitting || verdict === ""}>
          {submitting ? "Submitting…" : "Submit review"}
        </Button>
      </div>
    </form>
  );
}
