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
import { FieldError } from "@/components/ui/field-error";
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

interface FormErrors {
  title?: string;
  statementMd?: string;
  timeLimit?: string;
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
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [submitting, setSubmitting] = React.useState(false);

  function clearError(field: keyof FormErrors): void {
    setErrors((e) => (e[field] ? { ...e, [field]: undefined } : e));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    if (submitting) return;

    const trimmedTitle = title.trim();
    const trimmedStatement = statementMd.trim();
    const parsedTimeLimit = Number.parseInt(timeLimit, 10);

    const next: FormErrors = {};
    if (trimmedTitle.length === 0) next.title = "Title is required.";
    if (trimmedStatement.length === 0)
      next.statementMd = "Statement is required.";
    if (!Number.isFinite(parsedTimeLimit) || parsedTimeLimit < 1)
      next.timeLimit = "Time limit must be at least 1 minute.";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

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
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="problem-title">Title</Label>
            <Input
              id="problem-title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                clearError("title");
              }}
              disabled={submitting}
              placeholder="Two Sum"
              aria-invalid={errors.title ? true : undefined}
              aria-describedby={errors.title ? "problem-title-error" : undefined}
            />
            <FieldError id="problem-title-error">{errors.title}</FieldError>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="problem-statement">Statement (Markdown)</Label>
            <textarea
              id="problem-statement"
              value={statementMd}
              onChange={(event) => {
                setStatementMd(event.target.value);
                clearError("statementMd");
              }}
              disabled={submitting}
              rows={8}
              placeholder="Describe the problem in Markdown…"
              aria-invalid={errors.statementMd ? true : undefined}
              aria-describedby={
                errors.statementMd ? "problem-statement-error" : undefined
              }
              className={cn(
                "w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-2.5 py-2 font-mono text-sm transition-colors outline-none",
                "placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50",
                "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
              )}
            />
            <FieldError id="problem-statement-error">
              {errors.statementMd}
            </FieldError>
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
                onChange={(event) => {
                  setTimeLimit(event.target.value);
                  clearError("timeLimit");
                }}
                disabled={submitting}
                aria-invalid={errors.timeLimit ? true : undefined}
                aria-describedby={
                  errors.timeLimit ? "problem-time-limit-error" : undefined
                }
              />
              <FieldError id="problem-time-limit-error">
                {errors.timeLimit}
              </FieldError>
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
