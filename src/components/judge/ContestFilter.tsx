"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ContestFilterProps {
  contests: { id: string; title: string }[];
  selected?: string;
}

/** Dropdown that filters the judge dashboard sessions by contest. */
export function ContestFilter({ contests, selected }: ContestFilterProps) {
  const router = useRouter();

  function handleChange(value: string): void {
    router.push(value === "all" ? "/judge" : `/judge?contest=${value}`);
  }

  return (
    <div className="flex items-center gap-2">
      <span className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
        Contest
      </span>
      <Select value={selected ?? "all"} onValueChange={handleChange}>
        <SelectTrigger className="w-44 border-border bg-card text-foreground sm:w-64">
          <SelectValue placeholder="All contests" />
        </SelectTrigger>
        <SelectContent className="border-border bg-popover text-popover-foreground">
          <SelectItem value="all">All contests</SelectItem>
          {contests.map((contest) => (
            <SelectItem key={contest.id} value={contest.id}>
              {contest.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
