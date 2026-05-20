/**
 * Server-only module for the public "Live Demo" flow. Uses the service-role
 * admin client — never import this from a client component.
 */
import { createAdminClient } from "@/lib/supabase/admin";

/** Shared demo account email. Used to transparently sign in demo visitors. */
export const DEMO_EMAIL = "demo@aiolymp.dev";

/**
 * Password for the shared demo account. This is a throwaway credential for a
 * public, no-login demo flow — it is intentionally not a real secret.
 */
export const DEMO_PASSWORD = "demo-aiolymp-2026";

/** Title of the contest used for the Live Demo flow. */
const DEMO_CONTEST_TITLE = "Live Demo";

/** Title of the single problem in the Live Demo contest. */
const DEMO_PROBLEM_TITLE = "FizzBuzz";

/** Markdown statement for the demo FizzBuzz problem. */
const DEMO_PROBLEM_STATEMENT = `## FizzBuzz

Print the integers from \`1\` to \`n\`, one per line. For multiples of three
print \`Fizz\` instead of the number, for multiples of five print \`Buzz\`, and
for multiples of both three and five print \`FizzBuzz\`.

### Input
A single integer \`n\` (\`1 <= n <= 100\`).

### Output
\`n\` lines. For each integer \`i\` from \`1\` to \`n\`:
- print \`FizzBuzz\` if \`i\` is divisible by both \`3\` and \`5\`;
- otherwise print \`Fizz\` if \`i\` is divisible by \`3\`;
- otherwise print \`Buzz\` if \`i\` is divisible by \`5\`;
- otherwise print \`i\`.

### Example
\`\`\`
Input:  5
Output:
1
2
Fizz
4
Buzz
\`\`\``;

/** Identifiers for the shared demo user, contest, and problem. */
interface DemoIds {
  demoUserId: string;
  demoContestId: string;
  demoProblemId: string;
}

/**
 * Ensures the shared demo auth user, demo contest, and demo problem all exist.
 *
 * Fully idempotent — safe to call on every demo start. Uses the service-role
 * admin client so it can create the auth user and bypass RLS on contests and
 * problems (which have no INSERT policy).
 *
 * Throws a descriptive `Error` if any Supabase call fails so the calling route
 * can surface a 500 with the message.
 */
export async function ensureDemoData(): Promise<DemoIds> {
  const admin = createAdminClient();

  // 1. Demo auth user — find it, or create it (the handle_new_user trigger
  //    then creates the matching profile row from user_metadata).
  const { data: usersData, error: listError } =
    await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (listError) {
    throw new Error(`Failed to list users: ${listError.message}`);
  }

  let demoUserId: string | undefined = usersData.users.find(
    (u) => u.email === DEMO_EMAIL,
  )?.id;

  if (!demoUserId) {
    const { data: created, error: createError } =
      await admin.auth.admin.createUser({
        email: DEMO_EMAIL,
        password: DEMO_PASSWORD,
        email_confirm: true,
        user_metadata: { display_name: "Demo Student", role: "student" },
      });
    if (createError || !created.user) {
      throw new Error(
        `Failed to create demo user: ${createError?.message ?? "unknown error"}`,
      );
    }
    demoUserId = created.user.id;
  }

  // 2. Demo contest — select by title, or insert it.
  const { data: existingContest, error: contestSelectError } = await admin
    .from("contests")
    .select("id")
    .eq("title", DEMO_CONTEST_TITLE)
    .maybeSingle();
  if (contestSelectError) {
    throw new Error(
      `Failed to look up demo contest: ${contestSelectError.message}`,
    );
  }

  let demoContestId: string;
  if (existingContest) {
    demoContestId = existingContest.id as string;
  } else {
    const now = Date.now();
    const oneYearMs = 365 * 24 * 60 * 60 * 1000;
    const { data: insertedContest, error: contestInsertError } = await admin
      .from("contests")
      .insert({
        title: DEMO_CONTEST_TITLE,
        description: "Watch the integrity monitor detect cheating live.",
        starts_at: new Date(now).toISOString(),
        ends_at: new Date(now + oneYearMs).toISOString(),
        is_demo: true,
        created_by: demoUserId,
      })
      .select("id")
      .single();
    if (contestInsertError || !insertedContest) {
      throw new Error(
        `Failed to create demo contest: ${
          contestInsertError?.message ?? "unknown error"
        }`,
      );
    }
    demoContestId = insertedContest.id as string;
  }

  // 3. Demo problem — select by contest + title, or insert it.
  const { data: existingProblem, error: problemSelectError } = await admin
    .from("problems")
    .select("id")
    .eq("contest_id", demoContestId)
    .eq("title", DEMO_PROBLEM_TITLE)
    .maybeSingle();
  if (problemSelectError) {
    throw new Error(
      `Failed to look up demo problem: ${problemSelectError.message}`,
    );
  }

  let demoProblemId: string;
  if (existingProblem) {
    demoProblemId = existingProblem.id as string;
  } else {
    const { data: insertedProblem, error: problemInsertError } = await admin
      .from("problems")
      .insert({
        contest_id: demoContestId,
        title: DEMO_PROBLEM_TITLE,
        statement_md: DEMO_PROBLEM_STATEMENT,
        language: "python",
        time_limit_min: 30,
        order_idx: 0,
      })
      .select("id")
      .single();
    if (problemInsertError || !insertedProblem) {
      throw new Error(
        `Failed to create demo problem: ${
          problemInsertError?.message ?? "unknown error"
        }`,
      );
    }
    demoProblemId = insertedProblem.id as string;
  }

  return { demoUserId, demoContestId, demoProblemId };
}
