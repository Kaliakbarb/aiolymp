import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getJudgeSessions } from "@/lib/judge/queries";

/** GET /api/judge/sessions — judge session list, optionally filtered by contest. */
export async function GET(request: Request) {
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
    .maybeSingle();

  const role = profile?.role as string | undefined;
  if (role !== "judge" && role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const contestParam = new URL(request.url).searchParams.get("contest");

  return NextResponse.json(await getJudgeSessions(contestParam ?? undefined));
}
