import { NextResponse } from "next/server";

import { ensureDemoData } from "@/lib/demo/seed";

/**
 * POST /api/demo/seed — ensure the shared demo user, contest, and problem
 * exist. Idempotent and NOT dev-gated: the public Live Demo flow relies on it
 * in production.
 */
export async function POST() {
  try {
    const ids = await ensureDemoData();
    return NextResponse.json({ ok: true, ...ids });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to seed demo data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
