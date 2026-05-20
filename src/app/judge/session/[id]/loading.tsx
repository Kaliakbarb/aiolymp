import { Skeleton } from "@/components/ui/skeleton";

/**
 * Route-level skeleton for the judge session-detail view — mirrors the header
 * strip (back link, identity block, combined gauge) and the four stacked
 * SectionCard panels: timeline, anomalies, code, review. Server Component.
 */
export default function JudgeSessionLoading(): React.JSX.Element {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* header strip */}
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl flex-wrap items-start justify-between gap-4 px-6 py-4">
          <div className="min-w-0 space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-3 w-52" />
            <Skeleton className="h-4 w-64" />
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            {/* combined gauge */}
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3">
              <Skeleton className="size-[72px] shrink-0 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-2.5 w-16" />
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-2.5 w-10" />
              </div>
            </div>
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      </header>

      {/* stacked section panels */}
      <main className="mx-auto max-w-5xl space-y-6 px-6 py-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-xl border border-border bg-card"
          >
            {/* panel header */}
            <div className="flex items-center gap-3 border-b border-border p-6">
              <Skeleton className="size-7 shrink-0 rounded-md" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3 w-60" />
              </div>
            </div>
            {/* panel body */}
            <div className="space-y-3 p-6 pt-4">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-11/12" />
              <Skeleton className="h-3.5 w-3/4" />
              <Skeleton className="h-24 w-full rounded-md" />
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}
