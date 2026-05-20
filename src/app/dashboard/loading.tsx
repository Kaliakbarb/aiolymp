import { Skeleton } from "@/components/ui/skeleton";

/**
 * Route-level skeleton for the dashboard — mirrors the AppHeader bar, the
 * "Contests" heading block, the section label, and the contest-card grid.
 * Server Component.
 */
export default function DashboardLoading(): React.JSX.Element {
  return (
    <div className="min-h-screen bg-background">
      {/* header bar — mirrors <AppHeader /> */}
      <header className="flex h-14 items-center justify-between border-b border-border px-6">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="size-8 rounded-full" />
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {/* page heading block */}
        <div className="mb-8 space-y-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-56" />
        </div>

        {/* section label */}
        <div className="mb-3 flex items-center gap-2">
          <Skeleton className="size-1.5 rounded-full" />
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-5" />
        </div>

        {/* contest-card grid */}
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6"
            >
              <div className="flex items-start justify-between gap-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-4/5" />
              </div>
              <Skeleton className="mt-2 h-9 w-full rounded-md" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
