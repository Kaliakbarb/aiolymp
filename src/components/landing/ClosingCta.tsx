import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SectionLabel } from "@/components/ui/section-label";

/**
 * Closing CTA band pointing to the live demo.
 * Stateless — renders as a Server Component.
 */
export function ClosingCta(): React.JSX.Element {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-20 duration-500 sm:pb-24 animate-in fade-in slide-in-from-bottom-2">
      <div className="relative isolate overflow-hidden rounded-2xl border border-border bg-card px-8 py-12 text-center ring-1 ring-white/5 sm:px-12 sm:py-16">
        {/* faint dot-grid texture, consistent with the hero motif */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(oklch(1 0 0 / 6%) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            maskImage:
              "radial-gradient(ellipse 70% 100% at 50% 0%, #000 0%, transparent 80%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 70% 100% at 50% 0%, #000 0%, transparent 80%)",
          }}
        />

        <SectionLabel tone="primary" dot className="justify-center">
          See it live
        </SectionLabel>
        <h2 className="mx-auto mt-3 max-w-xl text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          See the monitor catch a paste in real time.
        </h2>
        <p className="mx-auto mt-3 max-w-md text-pretty text-muted-foreground">
          Trigger copy-paste cheating in a sandbox session and watch the
          three-level engine flag it &mdash; no account required.
        </p>

        <div className="mt-7 flex justify-center">
          <Button asChild size="lg" className="px-5">
            <Link href="/demo">
              Try the live demo
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
