// Server-only data helpers. Never import this module into client components.
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { SessionStatus } from "@/types/db";
import type {
  JudgeAnomaly,
  JudgeReview,
  JudgeSessionDetail,
  JudgeSessionRow,
  JudgeSnapshot,
  Verdict,
} from "@/types/judge";

/** Compute solving duration in whole seconds, or null when unfinished. */
function computeDurationSec(
  startedAt: string | null,
  finishedAt: string | null,
): number | null {
  if (!startedAt || !finishedAt) return null;
  const start = new Date(startedAt).getTime();
  const end = new Date(finishedAt).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return null;
  return Math.round((end - start) / 1000);
}

/** Coerce an arbitrary jsonb value into a string-keyed record. */
function toMetadata(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

/** Narrow an anomaly level integer to the 1|2|3 union. */
function toLevel(value: unknown): 1 | 2 | 3 {
  return value === 2 ? 2 : value === 3 ? 3 : 1;
}

interface ContestEmbed {
  title: string | null;
}

interface ProblemEmbed {
  title: string | null;
  language?: string | null;
  contest_id: string | null;
  contests: ContestEmbed | ContestEmbed[] | null;
}

interface ProfileEmbed {
  display_name: string | null;
}

interface ResultEmbed {
  v2_final: number | null;
  combined: number | null;
}

interface ReviewEmbed {
  verdict: Verdict | null;
  reviewed_at: string;
}

interface SessionListRow {
  id: string;
  started_at: string | null;
  finished_at: string | null;
  status: SessionStatus;
  profiles: ProfileEmbed | ProfileEmbed[] | null;
  problems: ProblemEmbed | ProblemEmbed[] | null;
  results: ResultEmbed | ResultEmbed[] | null;
  anomalies: { id: string }[] | null;
  reviews: ReviewEmbed[] | null;
}

interface SessionDetailRow {
  id: string;
  user_id: string;
  started_at: string | null;
  finished_at: string | null;
  status: SessionStatus;
  profiles: ProfileEmbed | ProfileEmbed[] | null;
  problems: ProblemEmbed | ProblemEmbed[] | null;
  results: ResultEmbed | ResultEmbed[] | null;
}

/** Supabase embeds may resolve to an object or a single-element array. */
function firstOf<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value.length > 0 ? value[0] : null;
  return value ?? null;
}

/** All contests, id + title, ordered by title. */
export async function getContests(): Promise<{ id: string; title: string }[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("contests")
      .select("id, title")
      .order("title", { ascending: true });

    if (error || !data) return [];
    return data.map((row) => ({
      id: row.id as string,
      title: (row.title as string | null) ?? "",
    }));
  } catch {
    return [];
  }
}

/** Judge session list, optionally scoped to a single contest. */
export async function getJudgeSessions(
  contestId?: string,
): Promise<JudgeSessionRow[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("sessions")
      .select(
        "id, started_at, finished_at, status, " +
          "profiles(display_name), " +
          "problems(title, contest_id, contests(title)), " +
          "results(v2_final, combined), " +
          "anomalies(id), " +
          "reviews(verdict, reviewed_at)",
      );

    if (error || !data) return [];

    const rows = data as unknown as SessionListRow[];

    const mapped: JudgeSessionRow[] = rows.map((row) => {
      const profile = firstOf(row.profiles);
      const problem = firstOf(row.problems);
      const contest = firstOf(problem?.contests);
      const result = firstOf(row.results);

      const reviews = row.reviews ?? [];
      const latestReview = reviews
        .slice()
        .sort(
          (a, b) =>
            new Date(b.reviewed_at).getTime() -
            new Date(a.reviewed_at).getTime(),
        )[0];

      return {
        session_id: row.id,
        user_display_name: profile?.display_name ?? "",
        problem_title: problem?.title ?? "",
        contest_id: problem?.contest_id ?? "",
        contest_title: contest?.title ?? "",
        duration_sec: computeDurationSec(row.started_at, row.finished_at),
        finished_at: row.finished_at,
        anomalies_count: row.anomalies?.length ?? 0,
        v2_final: result?.v2_final ?? null,
        combined: result?.combined ?? null,
        status: row.status,
        verdict: latestReview?.verdict ?? null,
      };
    });

    const filtered = contestId
      ? mapped.filter((row) => row.contest_id === contestId)
      : mapped;

    // Unreviewed sessions first (a fresh submission needs a verdict and must
    // be easy to find), then newest submission first within each group.
    return filtered.sort((a, b) => {
      const aPending = a.verdict === null ? 0 : 1;
      const bPending = b.verdict === null ? 0 : 1;
      if (aPending !== bPending) return aPending - bPending;
      return (
        new Date(b.finished_at ?? 0).getTime() -
        new Date(a.finished_at ?? 0).getTime()
      );
    });
  } catch {
    return [];
  }
}

/** Full judge view of one session, or null when it does not exist. */
export async function getJudgeSessionDetail(
  sessionId: string,
): Promise<JudgeSessionDetail | null> {
  try {
    const supabase = await createClient();

    const { data: sessionData, error: sessionError } = await supabase
      .from("sessions")
      .select(
        "id, user_id, started_at, finished_at, status, " +
          "profiles(display_name), " +
          "problems(title, language, contest_id, contests(title)), " +
          "results(v2_final, combined)",
      )
      .eq("id", sessionId)
      .maybeSingle();

    if (sessionError || !sessionData) return null;

    const session = sessionData as unknown as SessionDetailRow;
    const profile = firstOf(session.profiles);
    const problem = firstOf(session.problems);
    const contest = firstOf(problem?.contests);
    const result = firstOf(session.results);

    const { data: anomalyData } = await supabase
      .from("anomalies")
      .select("id, ts, kind, severity, level, metadata")
      .eq("session_id", sessionId)
      .order("ts", { ascending: true });

    const anomalies: JudgeAnomaly[] = (anomalyData ?? []).map((a) => ({
      id: a.id as string,
      ts: Number(a.ts),
      kind: (a.kind as string | null) ?? "",
      severity: Number(a.severity),
      level: toLevel(a.level),
      metadata: toMetadata(a.metadata),
    }));

    const { data: snapshotData } = await supabase
      .from("snapshots")
      .select("id, ts, code")
      .eq("session_id", sessionId)
      .order("ts", { ascending: true });

    const snapshots: JudgeSnapshot[] = (snapshotData ?? []).map((s) => ({
      id: s.id as string,
      ts: Number(s.ts),
      code: (s.code as string | null) ?? "",
    }));

    const { data: reviewData } = await supabase
      .from("reviews")
      .select("verdict, comment, reviewed_at")
      .eq("session_id", sessionId)
      .order("reviewed_at", { ascending: false })
      .limit(1);

    const reviewRow = (reviewData ?? [])[0] as
      | { verdict: Verdict; comment: string | null; reviewed_at: string }
      | undefined;

    const review: JudgeReview | null = reviewRow
      ? {
          verdict: reviewRow.verdict,
          comment: reviewRow.comment,
          reviewed_at: reviewRow.reviewed_at,
        }
      : null;

    let userEmail: string | null = null;
    try {
      const admin = createAdminClient();
      const { data: userData } = await admin.auth.admin.getUserById(
        session.user_id,
      );
      userEmail = userData.user?.email ?? null;
    } catch {
      userEmail = null;
    }

    return {
      session_id: session.id,
      user_display_name: profile?.display_name ?? "",
      user_email: userEmail,
      problem_title: problem?.title ?? "",
      problem_language: problem?.language ?? "",
      contest_id: problem?.contest_id ?? "",
      contest_title: contest?.title ?? "",
      started_at: session.started_at ?? "",
      finished_at: session.finished_at,
      duration_sec: computeDurationSec(
        session.started_at,
        session.finished_at,
      ),
      status: session.status,
      v2_final: result?.v2_final ?? null,
      combined: result?.combined ?? null,
      anomalies,
      snapshots,
      review,
    };
  } catch {
    return null;
  }
}
