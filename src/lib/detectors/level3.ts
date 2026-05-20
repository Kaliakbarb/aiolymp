import { tokenize } from "@/lib/intrinsic/tokenize";
import { PPMModel } from "@/lib/intrinsic/ppm";
import { nrc } from "@/lib/intrinsic/nrc";
import type { CapturedEvent } from "@/types/events";
import type { AnomalyDraft } from "@/types/anomaly";

export function detectLevel3(events: CapturedEvent[]): AnomalyDraft[] {
  if (events.length < 200) return [];

  const sorted = [...events].sort((a, b) => a.ts - b.ts);
  const tokens = tokenize(sorted);
  const tokenCount = tokens.length / 4;
  const halfTokens = Math.floor(tokenCount / 2);
  const half = halfTokens * 4;
  const firstTokens = tokens.substring(0, half);
  const secondTokens = tokens.substring(half);

  // Baseline: how well the first half "compresses itself".
  const quarter = Math.floor(halfTokens / 2) * 4;
  const baselineModel = new PPMModel(4);
  baselineModel.train(firstTokens.substring(0, quarter));
  const baselineNrc = nrc(firstTokens.substring(quarter), baselineModel);

  // Test: how well the first-half model compresses the second half.
  const fullFirstModel = new PPMModel(4);
  fullFirstModel.train(firstTokens);
  const testNrc = nrc(secondTokens, fullFirstModel);

  const ratio = baselineNrc > 0 ? testNrc / baselineNrc : 1;

  if (ratio > 1.4) {
    const tsOfSplit = sorted[Math.floor(sorted.length / 2)].ts;
    return [
      {
        ts: tsOfSplit,
        kind: "nrc_divergence",
        severity: Math.min(1, (ratio - 1.4) / 1.5),
        level: 3,
        metadata: {
          baseline_nrc: baselineNrc.toFixed(3),
          test_nrc: testNrc.toFixed(3),
          ratio: ratio.toFixed(3),
        },
      },
    ];
  }

  return [];
}
