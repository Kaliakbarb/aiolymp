import { NextResponse } from "next/server";

import { DEMO_EMAIL, DEMO_PASSWORD, ensureDemoData } from "@/lib/demo/seed";
import { createClient } from "@/lib/supabase/server";

/**
 * POST /api/demo/start — start a public, no-login Live Demo session.
 *
 * Ensures the demo data exists, transparently signs the visitor in as the
 * shared demo user (setting auth cookies on the response), creates a fresh
 * session for the demo problem, and returns its id.
 */
export async function POST() {
  try {
    const ids = await ensureDemoData();

    const supabase = await createClient();

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
    });
    if (signInError) {
      return NextResponse.json(
        { error: `Demo sign-in failed: ${signInError.message}` },
        { status: 500 },
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: "Demo sign-in did not produce a user" },
        { status: 500 },
      );
    }

    const { data, error: sessionError } = await supabase
      .from("sessions")
      .insert({ user_id: user.id, problem_id: ids.demoProblemId })
      .select("id")
      .single();
    if (sessionError || !data) {
      return NextResponse.json(
        {
          error:
            sessionError?.message ?? "Failed to create demo session",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({ sessionId: data.id as string });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to start demo";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
