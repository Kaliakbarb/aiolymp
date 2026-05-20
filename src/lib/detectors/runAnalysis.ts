import { createAdminClient } from "@/lib/supabase/admin";
import { detectLevel1 } from "@/lib/detectors/level1";
import { detectLevel2 } from "@/lib/detectors/level2";
import { detectLevel3 } from "@/lib/detectors/level3";
import type { AnomalyDraft } from "@/types/anomaly";
import type { CapturedEvent, EventType } from "@/types/events";

/**
 * Aggregate Level-1+ anomaly drafts into a single V2 score in [0, 1).
 * Each anomaly contributes `severity * weight`; the accumulated mass is
 * squashed through `1 - exp(-acc)` so the score saturates rather than
 * exceeding 1.
 */
function aggregateV2(anomalies: AnomalyDraft[]): number {
  const weights: Record<string, number> = {
    large_paste: 1.0,
    focus_loss: 0.4,
    burst_typing: 0.5,
    pace_drift_iet: 0.7,
    editing_pattern_shift: 0.6,
    paste_concentration_late: 0.8,
    nrc_divergence: 0.9,
  };
  let acc = 0;
  for (const a of anomalies) {
    const w = weights[a.kind] ?? 0.3;
    acc += a.severity * w;
  }
  return 1 - Math.exp(-acc);
}

/**
 * Shared analysis pipeline. Used by both the analyze route and the submit
 * route's background `after()` task. Runs as trusted server work with the
 * service-role admin client, bypassing RLS.
 *
 * Robust by design: a Supabase error never throws — a failed events query
 * is treated as no events, and downstream writes are best-effort.
 */
export async function runAnalysis(
  sessionId: string,
): Promise<{ anomalies_count: number; v2_final: number; combined: number }> {
  const admin = createAdminClient();

  const { data: rows, error: eventsError } = await admin
    .from("events")
    .select("ts, type, key, delta_len, cursor_pos, total_len")
    .eq("session_id", sessionId)
    .order("ts", { ascending: true });

  const events: CapturedEvent[] =
    eventsError || !rows
      ? []
      : rows.map((row) => ({
          ts: Number(row.ts),
          type: row.type as EventType,
          key: row.key,
          delta_len: row.delta_len ?? 0,
          cursor_pos: row.cursor_pos ?? 0,
          total_len: row.total_len ?? 0,
        }));

  // Level 1 (hard rules) + Level 2 (within-session drift) + Level 3 (NRC/PPM).
  const drafts: AnomalyDraft[] = [
    ...detectLevel1(events),
    ...detectLevel2(events),
    ...detectLevel3(events),
  ];

  // Idempotency: clear prior anomalies so re-running analysis cannot duplicate rows.
  await admin.from("anomalies").delete().eq("session_id", sessionId);

  if (drafts.length > 0) {
    await admin.from("anomalies").insert(
      drafts.map((d) => ({
        session_id: sessionId,
        ts: Math.round(d.ts),
        kind: d.kind,
        severity: d.severity,
        level: d.level,
        metadata: d.metadata,
      })),
    );
  }

  const v2 = aggregateV2(drafts);
  const combined = v2 * 100;

  await admin.from("results").upsert(
    {
      session_id: sessionId,
      v1_final: null,
      v2_final: v2,
      combined,
      computed_at: new Date().toISOString(),
    },
    { onConflict: "session_id" },
  );

  return { anomalies_count: drafts.length, v2_final: v2, combined };
}
