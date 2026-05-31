"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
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

/** Tailwind classes for the combined-score signal pill, per the color rule. */
function combinedPillClasses(combined: number | null): string {
  if (combined === null) {
    return "border-border bg-secondary text-muted-foreground";
  }
  if (combined < 30) {
    return "border-emerald-500/40 bg-emerald-500/10 text-emerald-400";
  }
  if (combined < 60) {
    return "border-amber-500/40 bg-amber-500/10 text-amber-400";
  }
  return "border-red-500/40 bg-red-500/10 text-red-400";
}

/** Dot color matching the combined-score signal. */
function combinedDotColor(combined: number | null): string {
  if (combined === null) return "bg-muted-foreground";
  if (combined < 30) return "bg-emerald-400";
  if (combined < 60) return "bg-amber-400";
  return "bg-red-400";
}

/** Tailwind classes for a verdict badge. */
function verdictColorClasses(verdict: Verdict): string {
  switch (verdict) {
    case "clean":
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-400";
    case "suspicious":
      return "border-amber-500/40 bg-amber-500/10 text-amber-400";
    case "cheating":
      return "border-red-500/40 bg-red-500/10 text-red-400";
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
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => handleSearch(event.target.value)}
          placeholder="Search by user, problem, or contest…"
          className="border-border bg-card pl-8 text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card ring-1 ring-white/5">
        <Table>
          <TableHeader>
            <TableRow className="border-border bg-muted/40 hover:bg-muted/40">
              <TableHead className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                User
              </TableHead>
              <TableHead className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                Problem
              </TableHead>
              <TableHead className="text-right font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                Duration
              </TableHead>
              <TableHead className="text-right font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                Anomalies
              </TableHead>
              <TableHead className="text-right font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                V2 Score
              </TableHead>
              <TableHead className="text-right font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                Combined
              </TableHead>
              <TableHead className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.length === 0 ? (
              <TableRow className="border-border hover:bg-transparent">
                <TableCell
                  colSpan={7}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  No sessions found.
                </TableCell>
              </TableRow>
            ) : (
              visible.map((row) => {
                const open = (): void => {
                  router.push(`/judge/session/${row.session_id}`);
                };
                return (
                <TableRow
                  key={row.session_id}
                  role="link"
                  tabIndex={0}
                  aria-label={`Open session for ${row.user_display_name}`}
                  onClick={open}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      open();
                    }
                  }}
                  className="cursor-pointer border-border transition-colors outline-none hover:bg-accent focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset"
                >
                  <TableCell className="font-medium text-foreground">
                    {row.user_display_name}
                  </TableCell>
                  <TableCell
                    title={row.problem_title}
                    className="max-w-[20ch] truncate text-muted-foreground"
                  >
                    {row.problem_title}
                  </TableCell>
                  <TableCell className="text-right font-mono text-foreground tabular-nums">
                    {formatDuration(row.duration_sec)}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    <span
                      className={
                        row.anomalies_count > 0
                          ? "text-foreground"
                          : "text-muted-foreground"
                      }
                    >
                      {row.anomalies_count}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono text-muted-foreground tabular-nums">
                    {row.v2_final === null ? "—" : row.v2_final.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    {row.combined === null ? (
                      <span className="font-mono text-muted-foreground">
                        —
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-xs tabular-nums ${combinedPillClasses(
                          row.combined,
                        )}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`size-1.5 rounded-full ${combinedDotColor(
                            row.combined,
                          )}`}
                        />
                        {Math.round(row.combined)}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {row.verdict ? (
                        <Badge
                          variant="outline"
                          className={verdictColorClasses(row.verdict)}
                        >
                          {verdictLabel(row.verdict)}
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="border-border bg-secondary text-muted-foreground"
                        >
                          Unreviewed
                        </Badge>
                      )}
                      {row.status !== "submitted" && (
                        <span className="font-mono text-[10px] text-muted-foreground capitalize">
                          {row.status}
                        </span>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {filtered.length > PAGE_SIZE && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono tabular-nums">
            <span className="text-foreground">
              {currentPage * PAGE_SIZE + 1}–
              {Math.min((currentPage + 1) * PAGE_SIZE, filtered.length)}
            </span>{" "}
            of {filtered.length}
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
            <span className="font-mono tabular-nums">
              <span className="text-foreground">{currentPage + 1}</span>
              <span className="text-muted-foreground/50"> / </span>
              {pageCount}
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
