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
import { cn } from "@/lib/utils";

interface CreateContestSuccess {
  id: string;
}

interface FormErrors {
  title?: string;
  startsAt?: string;
  endsAt?: string;
}

function isCreateContestSuccess(value: unknown): value is CreateContestSuccess {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof (value as { id: unknown }).id === "string"
  );
}

export function CreateContestForm(): React.JSX.Element {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [startsAt, setStartsAt] = React.useState("");
  const [endsAt, setEndsAt] = React.useState("");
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
    const trimmedDescription = description.trim();

    const next: FormErrors = {};
    if (trimmedTitle.length === 0) next.title = "Title is required.";
    if (startsAt === "") next.startsAt = "Start time is required.";
    if (endsAt === "") next.endsAt = "End time is required.";

    const start = new Date(startsAt);
    const end = new Date(endsAt);
    if (startsAt !== "" && Number.isNaN(start.getTime()))
      next.startsAt = "Invalid start time.";
    if (endsAt !== "" && Number.isNaN(end.getTime()))
      next.endsAt = "Invalid end time.";
    if (
      next.startsAt === undefined &&
      next.endsAt === undefined &&
      startsAt !== "" &&
      endsAt !== "" &&
      end.getTime() <= start.getTime()
    ) {
      next.endsAt = "End time must be after the start time.";
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/contests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: trimmedTitle,
          description:
            trimmedDescription.length > 0 ? trimmedDescription : undefined,
          starts_at: start.toISOString(),
          ends_at: end.toISOString(),
        }),
      });

      const payload: unknown = await response.json().catch(() => null);

      if (!response.ok || !isCreateContestSuccess(payload)) {
        throw new Error("Create contest request failed");
      }

      toast.success("Contest created", {
        description: `"${trimmedTitle}" has been added.`,
      });
      setTitle("");
      setDescription("");
      setStartsAt("");
      setEndsAt("");
      router.refresh();
    } catch {
      toast.error("Could not create contest", {
        description: "Please try again in a moment.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New contest</CardTitle>
        <CardDescription>
          Define the contest window. Problems can be added afterwards.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="contest-title">Title</Label>
            <Input
              id="contest-title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                clearError("title");
              }}
              disabled={submitting}
              placeholder="Spring Olympiad 2026"
              aria-invalid={errors.title ? true : undefined}
              aria-describedby={errors.title ? "contest-title-error" : undefined}
            />
            <FieldError id="contest-title-error">{errors.title}</FieldError>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contest-description">
              Description{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </Label>
            <textarea
              id="contest-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              disabled={submitting}
              rows={3}
              placeholder="A short summary of the contest…"
              className={cn(
                "w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm transition-colors outline-none",
                "placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50",
              )}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="contest-starts-at">Starts at</Label>
              <Input
                id="contest-starts-at"
                type="datetime-local"
                value={startsAt}
                onChange={(event) => {
                  setStartsAt(event.target.value);
                  clearError("startsAt");
                }}
                disabled={submitting}
                aria-invalid={errors.startsAt ? true : undefined}
                aria-describedby={
                  errors.startsAt ? "contest-starts-at-error" : undefined
                }
              />
              <FieldError id="contest-starts-at-error">
                {errors.startsAt}
              </FieldError>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contest-ends-at">Ends at</Label>
              <Input
                id="contest-ends-at"
                type="datetime-local"
                value={endsAt}
                onChange={(event) => {
                  setEndsAt(event.target.value);
                  clearError("endsAt");
                }}
                disabled={submitting}
                aria-invalid={errors.endsAt ? true : undefined}
                aria-describedby={
                  errors.endsAt ? "contest-ends-at-error" : undefined
                }
              />
              <FieldError id="contest-ends-at-error">
                {errors.endsAt}
              </FieldError>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Creating…" : "Create contest"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
