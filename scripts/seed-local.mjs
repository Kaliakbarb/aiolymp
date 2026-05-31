/**
 * Local seed script — creates login accounts (admin / judge / student) and a
 * realistic body of data so every surface of the app works for testing:
 * an active contest with problems, plus historical judged sessions so the
 * judge console and dashboard are populated rather than empty.
 *
 * Run:  node --env-file=.env.local scripts/seed-local.mjs
 * Safe to re-run — it deletes and recreates its own contest each time.
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

/* ---------- env ---------- */

function loadEnv() {
  const out = {};
  for (const key of ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]) {
    if (process.env[key]) out[key] = process.env[key];
  }
  if (!out.NEXT_PUBLIC_SUPABASE_URL || !out.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const raw = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
      for (const line of raw.split("\n")) {
        const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
        if (m) out[m[1]] ??= m[2].replace(/^["']|["']$/g, "");
      }
    } catch {
      /* fall through to the check below */
    }
  }
  if (!out.NEXT_PUBLIC_SUPABASE_URL || !out.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY (.env.local).",
    );
  }
  return out;
}

const env = loadEnv();
const admin = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } },
);

const PASSWORD = "aiolymp123";

/* ---------- users ---------- */

/** Ensure an auth user exists with the given password, then sync its profile. */
async function ensureUser(email, displayName, role) {
  const { data: list, error: listErr } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (listErr) throw new Error(`listUsers: ${listErr.message}`);

  let id = list.users.find((u) => u.email === email)?.id;

  if (id) {
    const { error } = await admin.auth.admin.updateUserById(id, {
      password: PASSWORD,
      email_confirm: true,
      user_metadata: { display_name: displayName, role },
    });
    if (error) throw new Error(`updateUser ${email}: ${error.message}`);
  } else {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password: PASSWORD,
      email_confirm: true,
      user_metadata: { display_name: displayName, role },
    });
    if (error || !data.user) {
      throw new Error(`createUser ${email}: ${error?.message ?? "unknown"}`);
    }
    id = data.user.id;
  }

  const { error: profileErr } = await admin
    .from("profiles")
    .upsert({ id, display_name: displayName, role }, { onConflict: "id" });
  if (profileErr) throw new Error(`profile ${email}: ${profileErr.message}`);

  return id;
}

/* ---------- problems ---------- */

const PROBLEMS = [
  {
    title: "FizzBuzz",
    statement_md:
      "## FizzBuzz\n\nPrint the integers from `1` to `n`, one per line. For multiples of three print `Fizz`, for multiples of five print `Buzz`, and for multiples of both print `FizzBuzz`.\n\n### Input\nA single integer `n` (`1 <= n <= 100`).\n\n### Output\n`n` lines, one value per line.",
    code: "n = int(input())\nfor i in range(1, n + 1):\n    if i % 15 == 0:\n        print('FizzBuzz')\n    elif i % 3 == 0:\n        print('Fizz')\n    elif i % 5 == 0:\n        print('Buzz')\n    else:\n        print(i)\n",
  },
  {
    title: "Palindrome Check",
    statement_md:
      "## Palindrome Check\n\nGiven a string, determine whether it reads the same forwards and backwards. Comparison is **case-insensitive** and ignores non-alphanumeric characters.\n\n### Input\nA single line containing the string `s` (`1 <= |s| <= 1000`).\n\n### Output\nPrint `true` if `s` is a palindrome, otherwise `false`.",
    code: "s = input()\nclean = [c.lower() for c in s if c.isalnum()]\nprint('true' if clean == clean[::-1] else 'false')\n",
  },
  {
    title: "Two Sum",
    statement_md:
      "## Two Sum\n\nGiven an array of integers and a target value, return the **indices** of the two numbers that add up to the target. Exactly one solution exists.\n\n### Input\n- Line 1: space-separated integers — the array.\n- Line 2: the integer `target`.\n\n### Output\nTwo space-separated 0-based indices, smaller first.",
    code: "nums = list(map(int, input().split()))\ntarget = int(input())\nseen = {}\nfor i, x in enumerate(nums):\n    if target - x in seen:\n        print(seen[target - x], i)\n        break\n    seen[x] = i\n",
  },
];

/* ---------- detection-score model (mirrors runAnalysis.aggregateV2) ---------- */

const WEIGHTS = {
  large_paste: 1.0,
  focus_loss: 0.4,
  burst_typing: 0.5,
  pace_drift_iet: 0.7,
  editing_pattern_shift: 0.6,
  paste_concentration_late: 0.8,
  nrc_divergence: 0.9,
};

function computeV2(anomalies) {
  let acc = 0;
  for (const a of anomalies) acc += a.severity * (WEIGHTS[a.kind] ?? 0.3);
  return 1 - Math.exp(-acc);
}

/* ---------- session fixtures ---------- */

const MIN = 60_000;

/** contestant: index into CONTESTANTS · problem: index into PROBLEMS. */
const SESSIONS = [
  {
    contestant: 0,
    problem: 0,
    startedHoursAgo: 26,
    durationMin: 14,
    anomalies: [],
    verdict: "clean",
    comment: "Steady, incremental composition. No concerns.",
  },
  {
    contestant: 1,
    problem: 1,
    startedHoursAgo: 22,
    durationMin: 18,
    anomalies: [
      { ts: 5.3 * MIN, kind: "focus_loss", severity: 0.18, level: 1, metadata: { duration_sec: 22 } },
    ],
    verdict: "clean",
    comment: "One short tab-away — within normal range.",
  },
  {
    contestant: 2,
    problem: 2,
    startedHoursAgo: 19,
    durationMin: 9,
    anomalies: [
      { ts: 2.3 * MIN, kind: "large_paste", severity: 0.55, level: 1, metadata: { delta_len: 110 } },
      { ts: 2.5 * MIN, kind: "burst_typing", severity: 0.6, level: 1, metadata: { rate_per_sec: 19, count: 57 } },
    ],
    verdict: null,
  },
  {
    contestant: 0,
    problem: 1,
    startedHoursAgo: 7,
    durationMin: 11,
    anomalies: [
      { ts: 6.6 * MIN, kind: "pace_drift_iet", severity: 0.5, level: 2, metadata: { first_mean_iet: 240, last_mean_iet: 70, ratio: 3.4 } },
      { ts: 6.7 * MIN, kind: "editing_pattern_shift", severity: 0.55, level: 2, metadata: { first_bs: "0.061", last_bs: "0.004" } },
    ],
    verdict: "suspicious",
    comment: "Behaviour shifts sharply in the final third — flag for follow-up.",
  },
  {
    contestant: 1,
    problem: 2,
    startedHoursAgo: 5,
    durationMin: 6,
    anomalies: [
      { ts: 1.0 * MIN, kind: "focus_loss", severity: 0.4, level: 1, metadata: { duration_sec: 48 } },
      { ts: 1.5 * MIN, kind: "large_paste", severity: 0.85, level: 1, metadata: { delta_len: 180 } },
      { ts: 3.0 * MIN, kind: "nrc_divergence", severity: 0.7, level: 3, metadata: { baseline_nrc: "2.140", test_nrc: "3.910", ratio: "1.827" } },
    ],
    verdict: "cheating",
    comment: "Large paste after a tab-away, plus a sharp NRC divergence. Clear substitution.",
  },
  {
    contestant: 2,
    problem: 0,
    startedHoursAgo: 3,
    durationMin: 7,
    anomalies: [
      { ts: 1.8 * MIN, kind: "large_paste", severity: 0.7, level: 1, metadata: { delta_len: 140 } },
      { ts: 3.3 * MIN, kind: "paste_concentration_late", severity: 0.6, level: 2, metadata: { early: 0, late: 3 } },
      { ts: 3.5 * MIN, kind: "nrc_divergence", severity: 0.65, level: 3, metadata: { baseline_nrc: "2.310", test_nrc: "3.620", ratio: "1.567" } },
    ],
    verdict: null,
  },
];

const CONTESTANTS = [
  { email: "student@aiolymp.dev", name: "Test Student" },
  { email: "aigerim@aiolymp.dev", name: "Aigerim Sultanova" },
  { email: "daniyar@aiolymp.dev", name: "Daniyar Kim" },
];

/* ---------- run ---------- */

async function main() {
  console.log("→ Seeding aiolymp local data…\n");

  // 1. Login accounts.
  const adminId = await ensureUser("admin@aiolymp.dev", "Platform Admin", "admin");
  const judgeId = await ensureUser("judge@aiolymp.dev", "Review Judge", "judge");
  const contestantIds = [];
  for (const c of CONTESTANTS) {
    contestantIds.push(await ensureUser(c.email, c.name, "student"));
  }
  console.log("✓ Accounts ready (admin, judge, 3 contestants)");

  // 2. Fresh contest — delete the previous run's contest (cascades to all
  //    problems / sessions / anomalies / results / reviews / snapshots).
  const TITLE = "Spring Practice 2026";
  await admin.from("contests").delete().eq("title", TITLE);

  const now = Date.now();
  const { data: contest, error: contestErr } = await admin
    .from("contests")
    .insert({
      title: TITLE,
      description:
        "An open practice contest — three classic problems for warm-up.",
      starts_at: new Date(now - 2 * 24 * 60 * MIN).toISOString(),
      ends_at: new Date(now + 30 * 24 * 60 * MIN).toISOString(),
      created_by: adminId,
      is_demo: false,
    })
    .select("id")
    .single();
  if (contestErr || !contest) {
    throw new Error(`contest: ${contestErr?.message ?? "insert failed"}`);
  }

  // 3. Problems.
  const { data: problemRows, error: problemErr } = await admin
    .from("problems")
    .insert(
      PROBLEMS.map((p, i) => ({
        contest_id: contest.id,
        title: p.title,
        statement_md: p.statement_md,
        language: "python",
        time_limit_min: 30,
        order_idx: i,
      })),
    )
    .select("id, order_idx");
  if (problemErr || !problemRows) {
    throw new Error(`problems: ${problemErr?.message ?? "insert failed"}`);
  }
  const problemIds = problemRows
    .slice()
    .sort((a, b) => a.order_idx - b.order_idx)
    .map((r) => r.id);
  console.log(`✓ Contest "${TITLE}" + ${problemIds.length} problems`);

  // 4. Historical judged sessions.
  let reviewed = 0;
  for (const spec of SESSIONS) {
    const startedAt = new Date(now - spec.startedHoursAgo * 60 * MIN);
    const finishedAt = new Date(startedAt.getTime() + spec.durationMin * MIN);

    const { data: session, error: sErr } = await admin
      .from("sessions")
      .insert({
        user_id: contestantIds[spec.contestant],
        problem_id: problemIds[spec.problem],
        started_at: startedAt.toISOString(),
        finished_at: finishedAt.toISOString(),
        status: "submitted",
      })
      .select("id")
      .single();
    if (sErr || !session) {
      throw new Error(`session: ${sErr?.message ?? "insert failed"}`);
    }

    // Final code snapshot.
    await admin.from("snapshots").insert({
      session_id: session.id,
      ts: spec.durationMin * MIN,
      code: PROBLEMS[spec.problem].code,
    });

    // Anomalies.
    if (spec.anomalies.length > 0) {
      await admin.from("anomalies").insert(
        spec.anomalies.map((a) => ({
          session_id: session.id,
          ts: Math.round(a.ts),
          kind: a.kind,
          severity: a.severity,
          level: a.level,
          metadata: a.metadata,
        })),
      );
    }

    // Aggregate result.
    const v2 = computeV2(spec.anomalies);
    await admin.from("results").insert({
      session_id: session.id,
      v1_final: null,
      v2_final: v2,
      combined: v2 * 100,
      computed_at: finishedAt.toISOString(),
    });

    // Optional judge verdict.
    if (spec.verdict) {
      await admin.from("reviews").insert({
        session_id: session.id,
        judge_id: judgeId,
        verdict: spec.verdict,
        comment: spec.comment ?? null,
        reviewed_at: new Date(finishedAt.getTime() + 30 * MIN).toISOString(),
      });
      reviewed += 1;
    }
  }
  console.log(
    `✓ ${SESSIONS.length} judged sessions (${reviewed} reviewed, ${SESSIONS.length - reviewed} pending)\n`,
  );

  console.log("Done. Log in at http://localhost:3000/login —");
  console.log("  admin@aiolymp.dev   / aiolymp123   (admin)");
  console.log("  judge@aiolymp.dev   / aiolymp123   (judge)");
  console.log("  student@aiolymp.dev / aiolymp123   (student)");
}

main().catch((err) => {
  console.error("\n✗ Seed failed:", err.message);
  process.exit(1);
});
