import { Logo } from "@/components/Logo";

/**
 * Root loading state — a calm, branded placeholder in the monitoring-console
 * aesthetic: the centered wordmark above a slim shimmer track. Server Component.
 */
export default function Loading(): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background">
      <div className="animate-in fade-in duration-300">
        <Logo className="text-lg" />
      </div>

      <div
        aria-hidden="true"
        className="relative h-px w-40 overflow-hidden rounded-full bg-border"
      >
        <div className="animate-integrity-shimmer absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-primary to-transparent" />
      </div>

      <span className="sr-only">Loading</span>
    </div>
  );
}
