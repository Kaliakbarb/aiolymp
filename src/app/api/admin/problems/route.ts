import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const createSchema = z.object({
  contest_id: z.uuid(),
  title: z.string().min(1),
  statement_md: z.string().min(1),
  language: z.string().min(1),
  time_limit_min: z.number().int().positive(),
  order_idx: z.number().int().nonnegative().optional(),
});

/**
 * POST /api/admin/problems — add a problem to a contest.
 * Admin-only. Uses the service-role client to bypass RLS, since
 * problems has no INSERT policy.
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

  const { contest_id, title, statement_md, language, time_limit_min } =
    parsed.data;

  const admin = createAdminClient();

  let orderIdx = parsed.data.order_idx;
  if (orderIdx === undefined) {
    const { count, error: countError } = await admin
      .from("problems")
      .select("id", { count: "exact", head: true })
      .eq("contest_id", contest_id);

    if (countError) {
      return NextResponse.json({ error: countError.message }, { status: 500 });
    }

    orderIdx = count ?? 0;
  }

  const { data, error } = await admin
    .from("problems")
    .insert({
      contest_id,
      title,
      statement_md,
      language,
      time_limit_min,
      order_idx: orderIdx,
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to create problem" },
      { status: 500 },
    );
  }

  return NextResponse.json({ id: data.id as string });
}
