"use client";

import { useEffect } from "react";
import { useEventBuffer } from "@/lib/store/eventBuffer";
import type { CapturedEvent } from "@/types/events";

interface EventCaptureProps {
  sessionId: string;
}

const SPECIAL_KEYS = new Set<string>([
  "Backspace",
  "Delete",
  "Tab",
  "Enter",
  "Escape",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Home",
  "End",
  "PageUp",
  "PageDown",
]);

export function EventCapture({ sessionId }: EventCaptureProps) {
  useEffect(() => {
    useEventBuffer.getState().init(sessionId, performance.now());

    const flushId = setInterval(() => {
      void useEventBuffer.getState().flush();
    }, 2000);

    const ts = () => useEventBuffer.getState().now();
    const push = (e: CapturedEvent) => useEventBuffer.getState().push(e);

    const handleKeydown = (e: KeyboardEvent) => {
      let key: string | null;
      if (SPECIAL_KEYS.has(e.key)) {
        key = e.key;
      } else if (e.ctrlKey || e.metaKey) {
        key = `${e.ctrlKey ? "Ctrl+" : ""}${e.metaKey ? "Meta+" : ""}${e.key}`;
      } else {
        key = null;
      }
      push({
        ts: ts(),
        type: "keydown",
        key,
        delta_len: 0,
        cursor_pos: 0,
        total_len: 0,
      });
    };

    const handlePaste = (e: ClipboardEvent) => {
      const delta_len = e.clipboardData?.getData("text").length ?? 0;
      push({
        ts: ts(),
        type: "paste",
        key: null,
        delta_len,
        cursor_pos: 0,
        total_len: 0,
      });
    };

    const handleCut = () => {
      push({
        ts: ts(),
        type: "cut",
        key: null,
        delta_len: 0,
        cursor_pos: 0,
        total_len: 0,
      });
    };

    const handleCopy = () => {
      push({
        ts: ts(),
        type: "copy",
        key: null,
        delta_len: 0,
        cursor_pos: 0,
        total_len: 0,
      });
    };

    const handleVisibilityChange = () => {
      push({
        ts: ts(),
        type: document.hidden ? "blur" : "focus",
        key: null,
        delta_len: 0,
        cursor_pos: 0,
        total_len: 0,
      });
    };

    const handleBeforeUnload = () => {
      useEventBuffer.getState().forceFlush();
    };

    document.addEventListener("keydown", handleKeydown);
    document.addEventListener("paste", handlePaste);
    document.addEventListener("cut", handleCut);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      clearInterval(flushId);
      document.removeEventListener("keydown", handleKeydown);
      document.removeEventListener("paste", handlePaste);
      document.removeEventListener("cut", handleCut);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      useEventBuffer.getState().forceFlush();
    };
  }, [sessionId]);

  return null;
}
