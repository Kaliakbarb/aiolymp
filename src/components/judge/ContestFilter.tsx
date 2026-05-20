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
    <Select value={selected ?? "all"} onValueChange={handleChange}>
      <SelectTrigger className="w-64 border-zinc-800 bg-zinc-900 text-zinc-100">
        <SelectValue placeholder="All contests" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All contests</SelectItem>
        {contests.map((contest) => (
          <SelectItem key={contest.id} value={contest.id}>
            {contest.title}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
