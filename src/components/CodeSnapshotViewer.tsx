"use client";

import { useState } from "react";
import Editor from "@monaco-editor/react";
import { FileCode2, History } from "lucide-react";
import type { JudgeSnapshot } from "@/types/judge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  INTEGRITY_MONACO_THEME,
  defineIntegrityMonacoTheme,
} from "@/lib/monaco/theme";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface CodeSnapshotViewerProps {
  snapshots: JudgeSnapshot[];
  language: string;
}

/**
 * Read-only viewer for the code snapshots captured during a session.
 * Shows the final submission by default and lets a judge browse every
 * intermediate snapshot through a dialog. Snapshots are expected to be
 * ordered by `ts` ascending; the last element is the final submission.
 */
function formatTimestamp(ts: number): string {
  const minutes = Math.floor(ts / 60000);
  const seconds = Math.floor((ts % 60000) / 1000);
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return `${mm}:${ss}`;
}

export function CodeSnapshotViewer(
  props: CodeSnapshotViewerProps,
): React.JSX.Element {
  const { snapshots, language } = props;
  const lastSnapshot =
    snapshots.length > 0 ? snapshots[snapshots.length - 1] : null;

  const [selected, setSelected] = useState<JudgeSnapshot | null>(lastSnapshot);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);

  if (snapshots.length === 0 || selected === null) {
    return (
      <EmptyState
        icon={FileCode2}
        title="No snapshots recorded"
        description="No code snapshots were captured during this session."
      />
    );
  }

  const isFinal = selected.id === snapshots[snapshots.length - 1].id;
  const headerLabel = isFinal
    ? "Final submission"
    : `Snapshot @ ${formatTimestamp(selected.ts)}`;

  const handleSelect = (snapshot: JudgeSnapshot): void => {
    setSelected(snapshot);
    setDialogOpen(false);
  };

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card ring-1 ring-white/5">
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
        <span className="flex items-center gap-2">
          <FileCode2 className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">
            {headerLabel}
          </span>
          {isFinal && (
            <span className="rounded-md border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-primary uppercase">
              Final
            </span>
          )}
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {selected.code.length} chars
          </span>
        </span>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <History className="size-3.5" />
              Browse snapshots
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <History className="size-4 text-muted-foreground" />
                Snapshots
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {snapshots.length}
                </span>
              </DialogTitle>
            </DialogHeader>
            <ul className="flex max-h-[420px] flex-col gap-1 overflow-y-auto">
              {snapshots.map((snapshot, index) => {
                const isSelectedRow = snapshot.id === selected.id;
                return (
                  <li key={snapshot.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(snapshot)}
                      className={
                        isSelectedRow
                          ? "flex w-full items-center justify-between gap-3 rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-left text-sm text-foreground"
                          : "flex w-full items-center justify-between gap-3 rounded-md border border-transparent bg-card px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:border-border hover:bg-accent hover:text-foreground"
                      }
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="font-mono text-xs text-muted-foreground tabular-nums">
                          #{String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="font-mono tabular-nums">
                          {formatTimestamp(snapshot.ts)}
                        </span>
                      </span>
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        {snapshot.code.length} chars
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </DialogContent>
        </Dialog>
      </div>
      <Editor
        height="480px"
        theme={INTEGRITY_MONACO_THEME}
        beforeMount={defineIntegrityMonacoTheme}
        language={language}
        value={selected.code}
        options={{
          readOnly: true,
          minimap: { enabled: false },
          fontSize: 13,
          scrollBeyondLastLine: false,
          automaticLayout: true,
        }}
      />
    </div>
  );
}
