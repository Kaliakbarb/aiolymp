"use client";

import { useState } from "react";
import Editor from "@monaco-editor/react";
import type { JudgeSnapshot } from "@/types/judge";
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
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-8 text-center text-sm text-zinc-500">
        No snapshots recorded for this session.
      </div>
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
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-zinc-300">
          {headerLabel}
        </span>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              Browse snapshots
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Snapshots</DialogTitle>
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
                          ? "flex w-full items-center justify-between gap-3 rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-left text-sm text-zinc-100"
                          : "flex w-full items-center justify-between gap-3 rounded-md border border-transparent bg-zinc-900/50 px-3 py-2 text-left text-sm text-zinc-400 hover:border-zinc-700 hover:bg-zinc-800/60 hover:text-zinc-200"
                      }
                    >
                      <span className="flex items-center gap-2">
                        <span className="font-mono text-xs text-zinc-500">
                          #{index + 1}
                        </span>
                        <span className="font-mono">
                          {formatTimestamp(snapshot.ts)}
                        </span>
                      </span>
                      <span className="font-mono text-xs text-zinc-500">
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
      <div className="overflow-hidden rounded-lg border border-zinc-800">
        <Editor
          height="480px"
          theme="vs-dark"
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
    </div>
  );
}
