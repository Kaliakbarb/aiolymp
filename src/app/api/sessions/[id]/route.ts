import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const patchSchema = z.object({
  status: z.enum(["active", "submitted", "abandoned"]),
  finished_at: z.string().optional(),
});

type RouteContext = { params: Promise<{ id: string }> };

/** PATCH /api/sessions/[id] — update session status (e.g. on submit). */
export async function PATCH(request: Request, { params }: RouteContext) {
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

  const parsed = patchSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const finishedAt =
    parsed.data.status === "active"
      ? parsed.data.finished_at ?? null
      : parsed.data.finished_at ?? new Date().toISOString();

  // RLS (sessions_update_own) ensures only the session owner can update.
  const { error } = await supabase
    .from("sessions")
    .update({ status: parsed.data.status, finished_at: finishedAt })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

/**
 * POST /api/sessions/[id] — abandon beacon.
 * navigator.sendBeacon can only issue POST, so unload events land here.
 * Only flips an still-active session to 'abandoned'.
 */
export async function POST(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // RLS scopes this to the owner; .eq('status','active') avoids clobbering a submit.
  await supabase
    .from("sessions")
    .update({ status: "abandoned", finished_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "active");

  return new NextResponse(null, { status: 204 });
}
