/**
 * Re-runs the detection pipeline over every submitted session — useful after
 * a detector change, or to repair sessions whose original analysis ran on an
 * incomplete event set (the pre-fix submit race). `runAnalysis` is idempotent.
 *
 * Run:  npx tsx scripts/reanalyze.mts
 */
import { readFileSync } from "node:fs";

// Load .env.local into process.env before importing modules that read it.
const raw = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
for (const line of raw.split("\n")) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && !process.env[m[1]]) {
    process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const { createAdminClient } = await import("@/lib/supabase/admin");
const { runAnalysis } = await import("@/lib/detectors/runAnalysis");

const admin = createAdminClient();
const { data, error } = await admin
  .from("sessions")
  .select("id")
  .eq("status", "submitted");

if (error) {
  console.error("Failed to list sessions:", error.message);
  process.exit(1);
}

console.log(`Scanning ${data.length} submitted session(s)…\n`);
for (const s of data) {
  // Skip sessions with no raw events — re-analysing them would wipe any
  // directly-inserted anomalies (e.g. seeded demo data) and yield score 0.
  const { count } = await admin
    .from("events")
    .select("*", { count: "exact", head: true })
    .eq("session_id", s.id);
  if (!count) {
    console.log(`  ${s.id.slice(0, 8)} → skipped (no captured events)`);
    continue;
  }
  const r = await runAnalysis(s.id);
  console.log(
    `  ${s.id.slice(0, 8)} → ${r.anomalies_count} anomalies, score ${Math.round(r.combined)}`,
  );
}
console.log("\nDone.");
