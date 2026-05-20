import type { CapturedEvent } from "@/types/events";
import type { AnomalyDraft } from "@/types/anomaly";

interface Stats {
  meanIET: number;
  stdIET: number;
  backspaceRate: number;
  pasteCount: number;
  rate: number;
}

function computeStats(events: CapturedEvent[]): Stats {
  if (events.length < 2) {
    return { meanIET: 0, stdIET: 0, backspaceRate: 0, pasteCount: 0, rate: 0 };
  }
  const iets: number[] = [];
  for (let i = 1; i < events.length; i++) {
    iets.push(events[i].ts - events[i - 1].ts);
  }
  const meanIET = iets.reduce((a, b) => a + b, 0) / iets.length;
  const variance =
    iets.reduce((a, b) => a + (b - meanIET) ** 2, 0) / iets.length;
  const stdIET = Math.sqrt(variance);
  const keydowns = events.filter((e) => e.type === "keydown");
  const backspaces = keydowns.filter((e) => e.key === "Backspace").length;
  const backspaceRate = keydowns.length > 0 ? backspaces / keydowns.length : 0;
  const pasteCount = events.filter((e) => e.type === "paste").length;
  const totalSec = (events[events.length - 1].ts - events[0].ts) / 1000;
  const rate = totalSec > 0 ? events.length / totalSec : 0;
  return { meanIET, stdIET, backspaceRate, pasteCount, rate };
}

/**
 * Level 2 — within-session drift. Compares the metric distribution of the
 * first third of the session against the last third; a sharp change between
 * them is flagged as a drift anomaly.
 */
export function detectLevel2(events: CapturedEvent[]): AnomalyDraft[] {
  if (events.length < 100) return [];

  const sorted = [...events].sort((a, b) => a.ts - b.ts);
  const third = Math.floor(sorted.length / 3);
  const first = sorted.slice(0, third);
  const last = sorted.slice(-third);
  const s1 = computeStats(first);
  const s2 = computeStats(last);
  const out: AnomalyDraft[] = [];

  // 1. Inter-event-time drift.
  if (s1.meanIET > 0 && s2.meanIET > 0) {
    const ratio =
      Math.max(s1.meanIET, s2.meanIET) / Math.min(s1.meanIET, s2.meanIET);
    if (ratio > 2.5) {
      out.push({
        ts: last[0].ts,
        kind: "pace_drift_iet",
        severity: Math.min(1, (ratio - 2.5) / 5),
        level: 2,
        metadata: {
          first_mean_iet: Math.round(s1.meanIET),
          last_mean_iet: Math.round(s2.meanIET),
          ratio,
        },
      });
    }
  }

  // 2. Backspace-rate drift.
  const bsDiff = Math.abs(s1.backspaceRate - s2.backspaceRate);
  if (bsDiff > 0.15 && (s1.backspaceRate < 0.02 || s2.backspaceRate < 0.02)) {
    out.push({
      ts: last[0].ts,
      kind: "editing_pattern_shift",
      severity: Math.min(1, bsDiff * 3),
      level: 2,
      metadata: {
        first_bs: s1.backspaceRate.toFixed(3),
        last_bs: s2.backspaceRate.toFixed(3),
      },
    });
  }

  // 3. Paste concentration late in the session.
  const firstPastes = first.filter((e) => e.type === "paste").length;
  const lastPastes = last.filter((e) => e.type === "paste").length;
  if (lastPastes >= 2 && firstPastes === 0) {
    out.push({
      ts: last[0].ts,
      kind: "paste_concentration_late",
      severity: Math.min(1, lastPastes / 5),
      level: 2,
      metadata: { early: firstPastes, late: lastPastes },
    });
  }

  return out;
}
