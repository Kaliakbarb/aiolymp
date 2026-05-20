/**
 * Standalone CLI harness for the PPM/NRC intrinsic engine.
 *
 * Run with: `npx tsx scripts/test-ppm.ts`
 *
 * Proves that a PPM model trained on one behavioral pattern (steady human
 * typing) compresses its own held-out data well, but compresses a
 * behaviorally different stream (machine / assisted) noticeably worse.
 *
 * This is a developer test harness, not production code: `console.log` is the
 * intended output channel here.
 */

import type { CapturedEvent } from "@/types/events";
import { PPMModel } from "@/lib/intrinsic/ppm";
import { nrc } from "@/lib/intrinsic/nrc";
import { tokenize } from "@/lib/intrinsic/tokenize";

/** Deterministic, seedable PRNG so runs are reproducible. */
function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    // xorshift32
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 0xffffffff;
  };
}

const EVENT_COUNT = 400;

/**
 * Stream A — steady human typing.
 * Mostly plain keydowns (`key: null`, `delta_len: 0`) with a small jittered
 * inter-event interval (~90-200 ms). Roughly every ~15th event is a Backspace.
 */
function generateStreamA(): CapturedEvent[] {
  const rng = makeRng(0x5a5a5a5a);
  const events: CapturedEvent[] = [];
  let ts = 1_000_000;
  let totalLen = 0;

  for (let i = 0; i < EVENT_COUNT; i++) {
    const interval = 90 + Math.floor(rng() * 110); // ~90-200 ms
    ts += interval;

    const isBackspace = i > 0 && i % 15 === 0;
    if (isBackspace) {
      totalLen = Math.max(0, totalLen - 1);
      events.push({
        ts,
        type: "keydown",
        key: "Backspace",
        delta_len: -1,
        cursor_pos: totalLen,
        total_len: totalLen,
      });
    } else {
      totalLen += 1;
      events.push({
        ts,
        type: "keydown",
        key: null,
        delta_len: 1,
        cursor_pos: totalLen,
        total_len: totalLen,
      });
    }
  }

  return events;
}

/**
 * Stream B — machine / assisted pattern.
 * Extremely uniform fast keydowns (constant ~8 ms interval) interleaved with
 * periodic large `model_change` events and an occasional `paste`. No
 * backspaces. A model trained on Stream A should compress this much worse.
 */
function generateStreamB(): CapturedEvent[] {
  const rng = makeRng(0x3c3c3c3c);
  const events: CapturedEvent[] = [];
  let ts = 2_000_000;
  let totalLen = 0;

  for (let i = 0; i < EVENT_COUNT; i++) {
    ts += 8; // constant, machine-uniform cadence

    if (i > 0 && i % 40 === 0) {
      // occasional paste — large delta, distinct from any Stream A token
      const delta = 130 + Math.floor(rng() * 41); // 130-170
      totalLen += delta;
      events.push({
        ts,
        type: "paste",
        key: null,
        delta_len: delta,
        cursor_pos: totalLen,
        total_len: totalLen,
      });
    } else if (i > 0 && i % 10 === 0) {
      // frequent large model_change bursts — Stream A never produces these
      const delta = 80 + Math.floor(rng() * 121); // 80-200
      totalLen += delta;
      events.push({
        ts,
        type: "model_change",
        key: null,
        delta_len: delta,
        cursor_pos: totalLen,
        total_len: totalLen,
      });
    } else {
      totalLen += 1;
      events.push({
        ts,
        type: "keydown",
        key: null,
        delta_len: 1,
        cursor_pos: totalLen,
        total_len: totalLen,
      });
    }
  }

  return events;
}

function main(): void {
  const streamA = generateStreamA();
  const streamB = generateStreamB();

  // Split Stream A: first 75% trains the model, last 25% is held out.
  const splitIndex = Math.floor(streamA.length * 0.75);
  const trainingSlice = streamA.slice(0, splitIndex);
  const heldOutSlice = streamA.slice(splitIndex);

  const model = new PPMModel(4);
  model.train(tokenize(trainingSlice));

  const baseline = nrc(tokenize(heldOutSlice), model);
  const foreign = nrc(tokenize(streamB), model);

  const difference = Math.abs(foreign - baseline);
  const ratio = foreign / baseline;

  console.log("=== PPM / NRC engine test harness ===");
  console.log(`Stream A events:        ${streamA.length}`);
  console.log(`Stream B events:        ${streamB.length}`);
  console.log(`Training slice (75%):   ${trainingSlice.length} events`);
  console.log(`Held-out slice (25%):   ${heldOutSlice.length} events`);
  console.log("");
  console.log(`Baseline NRC (A held-out): ${baseline.toFixed(3)} bits/symbol`);
  console.log(`Foreign  NRC (Stream B):   ${foreign.toFixed(3)} bits/symbol`);
  console.log(`Absolute difference:       ${difference.toFixed(3)} bits/symbol`);
  console.log(`Ratio (foreign / baseline): ${ratio.toFixed(3)}`);
  console.log("");

  if (ratio > 1.2) {
    console.log("NRC gap is noticeable ✓");
  } else {
    console.log("NRC gap is small — check generators");
  }
}

main();
