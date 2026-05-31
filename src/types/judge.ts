import type { SessionStatus } from "@/types/db";

export type Verdict = "clean" | "suspicious" | "cheating";

export interface JudgeSessionRow {
  session_id: string;
  user_display_name: string;
  problem_title: string;
  contest_id: string;
  contest_title: string;
  duration_sec: number | null;
  finished_at: string | null;
  anomalies_count: number;
  v2_final: number | null;
  combined: number | null;
  status: SessionStatus;
  verdict: Verdict | null;
}

export interface JudgeAnomaly {
  id: string;
  ts: number;
  kind: string;
  severity: number;
  level: 1 | 2 | 3;
  metadata: Record<string, unknown>;
}

export interface JudgeSnapshot {
  id: string;
  ts: number;
  code: string;
}

export interface JudgeReview {
  verdict: Verdict;
  comment: string | null;
  reviewed_at: string;
}

export interface JudgeSessionDetail {
  session_id: string;
  user_display_name: string;
  user_email: string | null;
  problem_title: string;
  problem_language: string;
  contest_id: string;
  contest_title: string;
  started_at: string;
  finished_at: string | null;
  duration_sec: number | null;
  status: SessionStatus;
  v2_final: number | null;
  combined: number | null;
  anomalies: JudgeAnomaly[];
  snapshots: JudgeSnapshot[];
  review: JudgeReview | null;
}
