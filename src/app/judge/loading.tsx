import { Skeleton } from "@/components/ui/skeleton";

/**
 * Route-level skeleton for the Judge Console — mirrors the console header, the
 * "Sessions" heading with its contest filter, the stat-tile row, and the
 * sessions-table rows. Server Component.
 */
export default function JudgeLoading(): React.JSX.Element {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* console header */}
      <header className="flex h-14 items-center justify-between border-b border-border px-6">
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-7 rounded-md" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-2.5 w-36" />
          </div>
        </div>
        <Skeleton className="size-8 rounded-full" />
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {/* heading + filter row */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-9 w-44 rounded-md" />
        </div>

        {/* stat tiles */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-lg border border-border bg-card px-4 py-3"
            >
              <Skeleton className="h-2.5 w-14" />
              <Skeleton className="mt-2 h-7 w-10" />
            </div>
          ))}
        </div>

        {/* sessions table */}
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          {/* table header */}
          <div className="flex items-center gap-4 border-b border-border px-4 py-3">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-3 w-28" />
            <Skeleton className="ml-auto h-3 w-16" />
            <Skeleton className="h-3 w-16" />
          </div>
          {/* table rows */}
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-4 border-b border-border px-4 py-4 last:border-b-0"
            >
              <div className="space-y-1.5">
                <Skeleton className="h-3.5 w-36" />
                <Skeleton className="h-2.5 w-44" />
              </div>
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="ml-auto h-5 w-12" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
