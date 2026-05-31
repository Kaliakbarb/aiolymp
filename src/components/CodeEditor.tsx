"use client";

import { useEffect, useRef, useState } from "react";
import Editor, { type Monaco } from "@monaco-editor/react";
import type { editor } from "monaco-editor";
import { useEventBuffer } from "@/lib/store/eventBuffer";
import { EventCapture } from "@/components/EventCapture";
import {
  INTEGRITY_MONACO_THEME,
  defineIntegrityMonacoTheme,
} from "@/lib/monaco/theme";
import type { CapturedEvent } from "@/types/events";

interface CodeEditorProps {
  sessionId: string | null;
  language: string;
  initialValue: string;
  onSubmit?: (code: string) => void;
}

/**
 * Monaco editor pane wrapped with integrity-monitoring side effects:
 * detects large paste-like model changes and long cursor jumps, pushes
 * them into the shared event buffer, and posts periodic code snapshots.
 * Fills its parent container — this is the editor PANE only.
 */
export function CodeEditor({
  sessionId,
  language,
  initialValue,
  onSubmit,
}: CodeEditorProps) {
  const [code, setCode] = useState<string>(initialValue);
  const codeRef = useRef<string>(initialValue);

  useEffect(() => {
    codeRef.current = code;
  }, [code]);

  useEffect(() => {
    if (sessionId === null) return;

    const postSnapshot = async (keepalive: boolean): Promise<void> => {
      try {
        await fetch("/api/snapshots", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          keepalive,
          body: JSON.stringify({
            session_id: sessionId,
            code: codeRef.current,
          }),
        });
      } catch {
        // Snapshots are best-effort; never throw.
      }
    };

    const intervalId = setInterval(() => {
      void postSnapshot(false);
    }, 30000);

    return () => {
      clearInterval(intervalId);
      void postSnapshot(true);
    };
  }, [sessionId]);

  const handleMount = (
    editorInstance: editor.IStandaloneCodeEditor,
    monaco: Monaco,
  ): void => {
    const prevCursorOffsetRef = { current: 0 };

    editorInstance.onDidChangeModelContent((event) => {
      for (const change of event.changes) {
        // Capture any sizeable insertion. `rangeLength` is NOT checked: a
        // paste that replaces a selection (e.g. select-all then paste over
        // the starter code) has rangeLength > 0 and must still be recorded.
        if (change.text.length > 5) {
          const captured: CapturedEvent = {
            ts: useEventBuffer.getState().now(),
            type: "model_change",
            key: null,
            delta_len: change.text.length,
            cursor_pos: change.rangeOffset,
            total_len: editorInstance.getModel()?.getValueLength() ?? 0,
          };
          useEventBuffer.getState().push(captured);
        }
      }
    });

    editorInstance.onMouseDown((event) => {
      if (!event.target.position) return;
      const offset =
        editorInstance.getModel()?.getOffsetAt(event.target.position) ?? 0;
      if (Math.abs(offset - prevCursorOffsetRef.current) > 100) {
        const captured: CapturedEvent = {
          ts: useEventBuffer.getState().now(),
          type: "cursor_jump",
          key: null,
          delta_len: 0,
          cursor_pos: offset,
          total_len: editorInstance.getModel()?.getValueLength() ?? 0,
        };
        useEventBuffer.getState().push(captured);
      }
      prevCursorOffsetRef.current = offset;
    });

    editorInstance.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
      () => {
        onSubmit?.(codeRef.current);
      },
    );
  };

  return (
    <div className="h-full overflow-hidden border-l border-border bg-background">
      <Editor
        height="100%"
        theme={INTEGRITY_MONACO_THEME}
        beforeMount={defineIntegrityMonacoTheme}
        language={language}
        value={code}
        onChange={(value) => setCode(value ?? "")}
        onMount={handleMount}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          scrollBeyondLastLine: false,
          automaticLayout: true,
        }}
      />
      {sessionId !== null ? <EventCapture sessionId={sessionId} /> : null}
    </div>
  );
}
