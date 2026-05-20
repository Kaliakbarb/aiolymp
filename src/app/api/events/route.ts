import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const eventSchema = z.object({
  ts: z.number(),
  type: z.enum([
    "keydown",
    "keyup",
    "paste",
    "cut",
    "copy",
    "focus",
    "blur",
    "cursor_jump",
    "model_change",
  ]),
  key: z.string().nullable(),
  delta_len: z.number(),
  cursor_pos: z.number(),
  total_len: z.number(),
});

const bodySchema = z.object({
  session_id: z.uuid(),
  events: z.array(eventSchema).max(200),
});

/** POST /api/events — bulk-ingest keystroke events for a session (also hit via sendBeacon). */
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

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { session_id, events } = parsed.data;

  const { data: session, error: sessionError } = await supabase
    .from("sessions")
    .select("user_id")
    .eq("id", session_id)
    .single();

  if (sessionError || !session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  if (session.user_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rows = events.map((e) => ({
    session_id,
    ts: Math.round(e.ts),
    type: e.type,
    key: e.key,
    delta_len: e.delta_len,
    cursor_pos: e.cursor_pos,
    total_len: e.total_len,
  }));

  const { error } = await supabase.from("events").insert(rows);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, count: parsed.data.events.length });
}
