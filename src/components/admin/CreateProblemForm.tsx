"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const LANGUAGE_OPTIONS: { value: string; label: string }[] = [
  { value: "python", label: "Python" },
  { value: "cpp", label: "C++" },
  { value: "java", label: "Java" },
  { value: "javascript", label: "JavaScript" },
];

const DEFAULT_LANGUAGE = "python";
const DEFAULT_TIME_LIMIT = "60";

interface CreateProblemSuccess {
  id: string;
}

function isCreateProblemSuccess(value: unknown): value is CreateProblemSuccess {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof (value as { id: unknown }).id === "string"
  );
}

export function CreateProblemForm({
  contestId,
}: {
  contestId: string;
}): React.JSX.Element {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [statementMd, setStatementMd] = React.useState("");
  const [language, setLanguage] = React.useState(DEFAULT_LANGUAGE);
  const [timeLimit, setTimeLimit] = React.useState(DEFAULT_TIME_LIMIT);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    if (submitting) return;

    const trimmedTitle = title.trim();
    const trimmedStatement = statementMd.trim();

    if (trimmedTitle.length === 0) {
      toast.error("Title is required");
      return;
    }
    if (trimmedStatement.length === 0) {
      toast.error("Statement is required");
      return;
    }
    const parsedTimeLimit = Number.parseInt(timeLimit, 10);
    if (!Number.isFinite(parsedTimeLimit) || parsedTimeLimit < 1) {
      toast.error("Time limit must be at least 1 minute");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/problems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contest_id: contestId,
          title: trimmedTitle,
          statement_md: trimmedStatement,
          language,
          time_limit_min: parsedTimeLimit,
        }),
      });

      const payload: unknown = await response.json().catch(() => null);

      if (!response.ok || !isCreateProblemSuccess(payload)) {
        throw new Error("Create problem request failed");
      }

      toast.success("Problem created", {
        description: `"${trimmedTitle}" has been added.`,
      });
      setTitle("");
      setStatementMd("");
      setLanguage(DEFAULT_LANGUAGE);
      setTimeLimit(DEFAULT_TIME_LIMIT);
      router.refresh();
    } catch {
      toast.error("Could not create problem", {
        description: "Please try again in a moment.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New problem</CardTitle>
        <CardDescription>
          Add a problem to this contest for students to solve.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="problem-title">Title</Label>
            <Input
              id="problem-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              disabled={submitting}
              required
              placeholder="Two Sum"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="problem-statement">Statement (Markdown)</Label>
            <textarea
              id="problem-statement"
              value={statementMd}
              onChange={(event) => setStatementMd(event.target.value)}
              disabled={submitting}
              required
              rows={8}
              placeholder="Describe the problem in Markdown…"
              className={cn(
                "w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-2.5 py-2 font-mono text-sm transition-colors outline-none",
                "placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50",
              )}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="problem-language">Language</Label>
              <Select
                value={language}
                onValueChange={setLanguage}
                disabled={submitting}
              >
                <SelectTrigger id="problem-language" className="w-full">
                  <SelectValue placeholder="Select a language" />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="problem-time-limit">Time limit (minutes)</Label>
              <Input
                id="problem-time-limit"
                type="number"
                min={1}
                value={timeLimit}
                onChange={(event) => setTimeLimit(event.target.value)}
                disabled={submitting}
                required
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Creating…" : "Create problem"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
