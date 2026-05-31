import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { runAnalysis } from "@/lib/detectors/runAnalysis";

const bodySchema = z.object({
  code: z.string().optional(),
});

type RouteContext = { params: Promise<{ id: string }> };

/**
 * POST /api/sessions/[id]/submit — finalise a session.
 * Marks it submitted, optionally stores a final code snapshot, and kicks
 * off the analysis pipeline as a background task. Only the owner may submit.
 */
export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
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

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { data: session, error: sessionError } = await supabase
    .from("sessions")
    .select("user_id, started_at")
    .eq("id", id)
    .single();

  if (sessionError || !session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  if (session.user_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // RLS (sessions_update_own) ensures only the session owner can update.
  const { error: updateError } = await supabase
    .from("sessions")
    .update({ status: "submitted", finished_at: new Date().toISOString() })
    .eq("id", id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  // Store a final snapshot only when the client sent code; the editor
  // already posts a snapshot on unmount, so an absent code is fine to skip.
  if (parsed.data.code !== undefined) {
    const ts = Math.max(
      0,
      Date.now() - new Date(session.started_at).getTime(),
    );
    await supabase
      .from("snapshots")
      .insert({ session_id: id, ts, code: parsed.data.code });
  }

  // Run analysis inline, before responding, so the result reflects the
  // complete event set the client flushed just before submitting. Analysis
  // is best-effort — a failure here must not fail the submit itself.
  try {
    await runAnalysis(id);
  } catch {
    /* analysis is best-effort; the session is still submitted */
  }

  return NextResponse.json({ ok: true });
}
