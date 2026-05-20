import type { CapturedEvent } from "@/types/events";

const ARROW_KEYS = new Set<string>([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
]);

/**
 * Returns `n - 1` quantile edge values for `values`.
 * Empty input yields `[]`.
 */
export function computeQuantileEdges(values: number[], n: number): number[] {
  if (values.length === 0) return [];
  const sorted = [...values].sort((a, b) => a - b);
  const edges: number[] = [];
  for (let k = 1; k < n; k++) {
    edges.push(sorted[Math.min(sorted.length - 1, Math.floor((sorted.length * k) / n))]);
  }
  return edges;
}

/**
 * Returns a bucket index in `0 .. edges.length` for `value`.
 * Walks `edges` in order, incrementing while `value >= edge`.
 */
export function bucket(value: number, edges: number[]): number {
  let b = 0;
  for (const edge of edges) {
    if (value >= edge) {
      b++;
    } else {
      break;
    }
  }
  return b;
}

/** Maps a bucket index to a letter `A`..`J`, clamping at `9`. */
function letterOf(index: number): string {
  return String.fromCharCode(65 + Math.min(index, 9));
}

/** Char[0]: coarse event class. */
function eventClassChar(event: CapturedEvent): string {
  switch (event.type) {
    case "paste":
      return "P";
    case "cut":
      return "U";
    case "copy":
      return "Y";
    case "focus":
      return "F";
    case "blur":
      return "L";
    case "cursor_jump":
      return "C";
    case "model_change":
      return "M";
    case "keydown": {
      const key = event.key;
      if (key === null) return "K";
      if (key === "Backspace") return "B";
      if (key === "Delete") return "X";
      if (key === "Tab") return "T";
      if (key === "Enter") return "R";
      if (ARROW_KEYS.has(key)) return "A";
      return "O";
    }
    default:
      return "O";
  }
}

/** Char[1]: disjoint ladder bucket of `delta_len`. */
function deltaLenChar(d: number): string {
  if (d <= -10) return "A";
  if (d <= -5) return "B";
  if (d <= -2) return "C";
  if (d === -1) return "D";
  if (d === 0) return "E";
  if (d === 1) return "F";
  if (d <= 4) return "G";
  if (d <= 9) return "H";
  if (d <= 30) return "I";
  if (d <= 100) return "J";
  return "K";
}

/**
 * Converts time-ordered `events` into a 4-chars-per-event token string.
 * Empty input yields `""`.
 */
export function tokenize(events: CapturedEvent[]): string {
  if (events.length === 0) return "";

  const gaps: number[] = new Array<number>(events.length);
  const rates: number[] = new Array<number>(events.length);

  for (let i = 0; i < events.length; i++) {
    gaps[i] = i === 0 ? 0 : events[i].ts - events[i - 1].ts;

    let count = 0;
    for (let j = 0; j <= i; j++) {
      const diff = events[i].ts - events[j].ts;
      if (diff >= 0 && diff < 5000) {
        count++;
      }
    }
    rates[i] = count;
  }

  const timeEdges = computeQuantileEdges(gaps, 10);
  const rateEdges = computeQuantileEdges(rates, 10);

  let out = "";
  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    out += eventClassChar(event);
    out += deltaLenChar(event.delta_len);
    out += letterOf(bucket(gaps[i], timeEdges));
    out += letterOf(bucket(rates[i], rateEdges));
  }
  return out;
}
