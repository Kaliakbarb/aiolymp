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
