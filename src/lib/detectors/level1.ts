import type { CapturedEvent } from "@/types/events";
import type { AnomalyDraft } from "@/types/anomaly";

export function detectLevel1(events: CapturedEvent[]): AnomalyDraft[] {
  const out: AnomalyDraft[] = [];

  // Rule 1: large_paste
  for (const e of events) {
    if ((e.type === "paste" || e.type === "model_change") && e.delta_len > 30) {
      out.push({
        ts: e.ts,
        kind: "large_paste",
        severity: Math.min(1, e.delta_len / 200),
        level: 1,
        metadata: { delta_len: e.delta_len },
      });
    }
  }

  // Rule 2: focus_loss
  let lastBlur: number | null = null;
  for (const e of events) {
    if (e.type === "blur") lastBlur = e.ts;
    if (e.type === "focus" && lastBlur !== null) {
      const gap = (e.ts - lastBlur) / 1000;
      if (gap > 15) {
        out.push({
          ts: lastBlur,
          kind: "focus_loss",
          severity: Math.min(1, gap / 120),
          level: 1,
          metadata: { duration_sec: Math.round(gap) },
        });
      }
      lastBlur = null;
    }
  }

  // Rule 3: burst_typing — > 15 keydowns/sec for > 3 sec, no backspace
  const keydowns = events.filter((e) => e.type === "keydown");
  const WINDOW_MS = 3000;
  for (let i = 0; i < keydowns.length; i++) {
    const start = keydowns[i].ts;
    let count = 0;
    let backspaces = 0;
    let lastIdx = i;
    for (let j = i; j < keydowns.length; j++) {
      if (keydowns[j].ts - start > WINDOW_MS) break;
      count++;
      if (keydowns[j].key === "Backspace") backspaces++;
      lastIdx = j;
    }
    const rate = count / (WINDOW_MS / 1000);
    if (rate > 15 && backspaces === 0 && count > 30) {
      out.push({
        ts: start,
        kind: "burst_typing",
        severity: 0.6,
        level: 1,
        metadata: { rate_per_sec: rate, count },
      });
      i = lastIdx;
    }
  }

  return out;
}
