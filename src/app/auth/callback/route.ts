import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";

/**
 * Returns an app-relative redirect path. Only paths that start with a single
 * "/" are accepted; absolute URLs and protocol-relative ("//") values are
 * rejected to avoid open-redirect attacks.
 */
function safeNext(value: string | null): string {
  if (value && value.startsWith("/") && !value.startsWith("//")) {
    return value;
  }
  return "/dashboard";
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  if (code) {
    try {
      const supabase = await createClient();
      await supabase.auth.exchangeCodeForSession(code);
    } catch {
      // Ignore: fall through to the redirect below.
    }
  }

  return NextResponse.redirect(new URL(next, origin));
}
