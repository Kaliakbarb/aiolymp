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
import { cn } from "@/lib/utils";

interface CreateContestSuccess {
  id: string;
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
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    if (submitting) return;

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (trimmedTitle.length === 0) {
      toast.error("Title is required");
      return;
    }
    if (startsAt === "" || endsAt === "") {
      toast.error("Start and end times are required");
      return;
    }
    const start = new Date(startsAt);
    const end = new Date(endsAt);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      toast.error("Invalid start or end time");
      return;
    }
    if (end.getTime() <= start.getTime()) {
      toast.error("End time must be after the start time");
      return;
    }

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
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="contest-title">Title</Label>
            <Input
              id="contest-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              disabled={submitting}
              required
              placeholder="Spring Olympiad 2026"
            />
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
                onChange={(event) => setStartsAt(event.target.value)}
                disabled={submitting}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contest-ends-at">Ends at</Label>
              <Input
                id="contest-ends-at"
                type="datetime-local"
                value={endsAt}
                onChange={(event) => setEndsAt(event.target.value)}
                disabled={submitting}
                required
              />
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
