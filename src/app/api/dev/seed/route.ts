import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const PROBLEMS = [
  {
    title: "FizzBuzz",
    order_idx: 0,
    statement_md: `## FizzBuzz

Print the integers from \`1\` to \`n\`. For multiples of three print
\`Fizz\` instead of the number, for multiples of five print \`Buzz\`, and
for multiples of both print \`FizzBuzz\`.

### Input
A single integer \`n\` (\`1 <= n <= 100\`).

### Output
\`n\` lines, one value per line.

### Example
\`\`\`
Input:  5
Output:
1
2
Fizz
4
Buzz
\`\`\``,
  },
  {
    title: "Palindrome Check",
    order_idx: 1,
    statement_md: `## Palindrome Check

Given a string, determine whether it reads the same forwards and
backwards. Comparison is **case-insensitive** and ignores non-alphanumeric
characters.

### Input
A single line containing the string \`s\` (\`1 <= |s| <= 1000\`).

### Output
Print \`true\` if \`s\` is a palindrome, otherwise \`false\`.

### Example
\`\`\`
Input:  A man, a plan, a canal: Panama
Output: true
\`\`\``,
  },
  {
    title: "Two Sum",
    order_idx: 2,
    statement_md: `## Two Sum

Given an array of integers and a target value, return the **indices** of
the two numbers that add up to the target. Exactly one solution exists and
the same element may not be used twice.

### Input
- Line 1: space-separated integers — the array.
- Line 2: the integer \`target\`.

### Output
Two space-separated indices (0-based), smaller index first.

### Example
\`\`\`
Input:
2 7 11 15
9
Output: 0 1
\`\`\``,
  },
] as const;

/**
 * POST /api/dev/seed — populate a Demo Contest with three problems.
 * Development only. Uses the service-role client to bypass RLS, since
 * contests/problems have no INSERT policy.
 */
export async function POST() {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not available" }, { status: 403 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();

  // Idempotent: don't duplicate on repeated clicks.
  const { data: existing } = await admin
    .from("contests")
    .select("id")
    .eq("title", "Demo Contest")
    .maybeSingle();
  if (existing) {
    return NextResponse.json({ ok: true, message: "Already seeded" });
  }

  const now = Date.now();
  const { data: contest, error: contestError } = await admin
    .from("contests")
    .insert({
      title: "Demo Contest",
      description: "A sample contest for local development.",
      starts_at: new Date(now).toISOString(),
      ends_at: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
      created_by: user.id,
      is_demo: true,
    })
    .select("id")
    .single();

  if (contestError || !contest) {
    return NextResponse.json(
      { error: contestError?.message ?? "Failed to create contest" },
      { status: 500 },
    );
  }

  const { error: problemsError } = await admin.from("problems").insert(
    PROBLEMS.map((p) => ({
      contest_id: contest.id as string,
      title: p.title,
      statement_md: p.statement_md,
      language: "python",
      time_limit_min: 30,
      order_idx: p.order_idx,
    })),
  );

  if (problemsError) {
    return NextResponse.json({ error: problemsError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, message: "Demo Contest created" });
}
