import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  starts_at: z.string().min(1),
  ends_at: z.string().min(1),
});

/**
 * POST /api/admin/contests — create a contest.
 * Admin-only. Uses the service-role client to bypass RLS, since
 * contests has no INSERT policy.
 */
export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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

  const { title, description, starts_at, ends_at } = parsed.data;

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("contests")
    .insert({
      title,
      description: description ?? null,
      starts_at,
      ends_at,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to create contest" },
      { status: 500 },
    );
  }

  return NextResponse.json({ id: data.id as string });
}
