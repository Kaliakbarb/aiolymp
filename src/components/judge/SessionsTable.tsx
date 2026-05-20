"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { JudgeSessionRow, Verdict } from "@/types/judge";

interface SessionsTableProps {
  rows: JudgeSessionRow[];
}

const PAGE_SIZE = 20;

/** Formats a duration in seconds as `mm:ss`, or `—` when null. */
function formatDuration(durationSec: number | null): string {
  if (durationSec === null) return "—";
  const total = Math.max(0, Math.round(durationSec));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** Tailwind classes for the combined-score pill, per the project color rule. */
function combinedColorClasses(combined: number | null): string {
  if (combined === null) return "bg-zinc-800 text-zinc-400";
  if (combined < 30) return "bg-emerald-500/15 text-emerald-400";
  if (combined < 60) return "bg-amber-500/15 text-amber-400";
  return "bg-red-500/15 text-red-400";
}

/** Tailwind classes for a verdict badge. */
function verdictColorClasses(verdict: Verdict): string {
  switch (verdict) {
    case "clean":
      return "bg-emerald-500/15 text-emerald-400";
    case "suspicious":
      return "bg-amber-500/15 text-amber-400";
    case "cheating":
      return "bg-red-500/15 text-red-400";
  }
}

/** Human-readable label for a verdict. */
function verdictLabel(verdict: Verdict): string {
  switch (verdict) {
    case "clean":
      return "Clean";
    case "suspicious":
      return "Suspicious";
    case "cheating":
      return "Cheating";
  }
}

/**
 * Table of judge sessions with search and pagination. Each row links to the
 * session detail page.
 */
export function SessionsTable({ rows }: SessionsTableProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q === "") return rows;
    return rows.filter((row) =>
      `${row.user_display_name} ${row.problem_title} ${row.contest_title}`
        .toLowerCase()
        .includes(q),
    );
  }, [rows, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(
    currentPage * PAGE_SIZE,
    currentPage * PAGE_SIZE + PAGE_SIZE,
  );

  function handleSearch(value: string): void {
    setQuery(value);
    setPage(0);
  }

  return (
    <div className="space-y-3">
      <Input
        value={query}
        onChange={(event) => handleSearch(event.target.value)}
        placeholder="Search by user, problem, or contest…"
        className="max-w-sm border-zinc-800 bg-zinc-900 text-zinc-100"
      />

      <div className="overflow-hidden rounded-lg border border-zinc-800">
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800 hover:bg-transparent">
              <TableHead className="text-zinc-400">User</TableHead>
              <TableHead className="text-zinc-400">Problem</TableHead>
              <TableHead className="text-zinc-400">Duration</TableHead>
              <TableHead className="text-zinc-400">Anomalies</TableHead>
              <TableHead className="text-zinc-400">V2 Score</TableHead>
              <TableHead className="text-zinc-400">Combined</TableHead>
              <TableHead className="text-zinc-400">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.length === 0 ? (
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableCell
                  colSpan={7}
                  className="py-10 text-center text-zinc-500"
                >
                  No sessions found.
                </TableCell>
              </TableRow>
            ) : (
              visible.map((row) => (
                <TableRow
                  key={row.session_id}
                  onClick={() =>
                    router.push(`/judge/session/${row.session_id}`)
                  }
                  className="cursor-pointer border-zinc-800 hover:bg-zinc-800/60"
                >
                  <TableCell className="font-medium text-zinc-100">
                    {row.user_display_name}
                  </TableCell>
                  <TableCell className="text-zinc-300">
                    {row.problem_title}
                  </TableCell>
                  <TableCell className="tabular-nums text-zinc-300">
                    {formatDuration(row.duration_sec)}
                  </TableCell>
                  <TableCell className="tabular-nums text-zinc-300">
                    {row.anomalies_count}
                  </TableCell>
                  <TableCell className="tabular-nums text-zinc-300">
                    {row.v2_final === null ? "—" : row.v2_final.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    {row.combined === null ? (
                      <span className="text-zinc-500">—</span>
                    ) : (
                      <Badge
                        className={`tabular-nums ${combinedColorClasses(row.combined)}`}
                      >
                        {Math.round(row.combined)}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {row.verdict ? (
                        <Badge className={verdictColorClasses(row.verdict)}>
                          {verdictLabel(row.verdict)}
                        </Badge>
                      ) : (
                        <Badge className="bg-zinc-800 text-zinc-400">
                          Unreviewed
                        </Badge>
                      )}
                      {row.status !== "submitted" && (
                        <span className="text-xs text-zinc-500 capitalize">
                          {row.status}
                        </span>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {filtered.length > PAGE_SIZE && (
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span>
            Showing {currentPage * PAGE_SIZE + 1}–
            {Math.min((currentPage + 1) * PAGE_SIZE, filtered.length)} of{" "}
            {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Previous
            </Button>
            <span>
              Page {currentPage + 1} of {pageCount}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= pageCount - 1}
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
