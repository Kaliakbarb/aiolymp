import { create } from "zustand";
import type { CapturedEvent } from "@/types/events";

interface EventBufferState {
  buffer: CapturedEvent[];
  sessionId: string | null;
  sessionStartTs: number;
  init: (sessionId: string, startTs: number) => void;
  push: (event: CapturedEvent) => void;
  now: () => number;
  flush: () => Promise<void>;
  forceFlush: () => void;
}

// Guards against concurrent flushes: the 2s auto-flush interval and an
// explicit drain (e.g. on submit) can otherwise both slice the same batch
// and POST it twice, inserting duplicate events.
let flushInFlight: Promise<void> | null = null;

export const useEventBuffer = create<EventBufferState>((set, get) => ({
  buffer: [],
  sessionId: null,
  sessionStartTs: 0,

  init: (sessionId, startTs) => {
    set({ sessionId, sessionStartTs: startTs, buffer: [] });
  },

  push: (event) => {
    set({ buffer: [...get().buffer, event] });
  },

  now: () => performance.now() - get().sessionStartTs,

  flush: async () => {
    // If a flush is already running, await it instead of starting a second
    // concurrent POST of the same batch.
    if (flushInFlight) {
      await flushInFlight;
      return;
    }
    const run = (async () => {
      try {
        const sessionId = get().sessionId;
        if (sessionId === null || get().buffer.length === 0) {
          return;
        }
        const batch = get().buffer.slice(0, 200);
        const res = await fetch("/api/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: sessionId, events: batch }),
        });
        if (res.ok) {
          set({ buffer: get().buffer.slice(batch.length) });
        }
      } catch {
        // Network or serialization error — keep buffer intact for retry next tick.
      }
    })();
    flushInFlight = run;
    try {
      await run;
    } finally {
      flushInFlight = null;
    }
  },

  forceFlush: () => {
    const sessionId = get().sessionId;
    if (sessionId === null || get().buffer.length === 0) {
      return;
    }
    navigator.sendBeacon(
      "/api/events",
      new Blob(
        [
          JSON.stringify({
            session_id: sessionId,
            events: get().buffer.slice(0, 200),
          }),
        ],
        { type: "application/json" },
      ),
    );
    set({ buffer: [] });
  },
}));
