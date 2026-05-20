// Row types for the public schema (see supabase/migrations/0001_init.sql).
// Hand-maintained until generated Supabase types are introduced.

export type Role = "student" | "judge" | "admin";
export type SessionStatus = "active" | "submitted" | "abandoned";

export interface Profile {
  id: string;
  display_name: string;
  role: Role;
  created_at: string;
}

export interface Contest {
  id: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string;
  created_by: string | null;
  is_demo: boolean;
  created_at: string;
}

export interface Problem {
  id: string;
  contest_id: string;
  title: string;
  statement_md: string;
  language: string;
  time_limit_min: number;
  order_idx: number;
}

export interface Session {
  id: string;
  user_id: string;
  problem_id: string;
  started_at: string;
  finished_at: string | null;
  status: SessionStatus;
}
