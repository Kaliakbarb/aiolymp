import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const createSchema = z.object({
  problem_id: z.uuid(),
});

/**
 * POST /api/sessions — start (or resume) a solving session for the current
 * user. Reuses an existing active session for the same problem so a page
 * refresh does not spawn duplicates, and refuses to start once the contest
 * has ended.
 */
export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { problem_id } = parsed.data;

  // Refuse to start once the parent contest has ended.
  const { data: problemRow } = await supabase
    .from("problems")
    .select("contests(ends_at)")
    .eq("id", problem_id)
    .single();
  if (!problemRow) {
    return NextResponse.json({ error: "Problem not found" }, { status: 404 });
  }
  const contest = Array.isArray(problemRow.contests)
    ? problemRow.contests[0]
    : problemRow.contests;
  if (!contest) {
    return NextResponse.json({ error: "Problem not found" }, { status: 404 });
  }
  if (new Date(contest.ends_at as string).getTime() <= Date.now()) {
    return NextResponse.json(
      { error: "This contest has ended" },
      { status: 403 },
    );
  }

  // Resume the most recent active session for this user + problem, if any,
  // so refreshing the page does not create duplicate sessions.
  const { data: existing } = await supabase
    .from("sessions")
    .select("id")
    .eq("user_id", user.id)
    .eq("problem_id", problem_id)
    .eq("status", "active")
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ id: existing.id as string });
  }

  const { data, error } = await supabase
    .from("sessions")
    .insert({ user_id: user.id, problem_id })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to create session" },
      { status: 500 },
    );
  }

  return NextResponse.json({ id: data.id as string });
}
