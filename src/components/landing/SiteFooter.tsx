import Link from "next/link";

import { Logo } from "@/components/Logo";

/**
 * Slim landing footer. Stateless — renders as a Server Component.
 */
export function SiteFooter(): React.JSX.Element {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
        <Logo className="text-sm text-muted-foreground" />
        <p className="font-mono text-xs text-muted-foreground">
          Behavioral integrity analysis for coding olympiads
        </p>
        <nav className="flex items-center gap-5 text-sm text-muted-foreground">
          <Link href="/demo" className="transition-colors hover:text-foreground">
            Demo
          </Link>
          <Link
            href="/login"
            className="transition-colors hover:text-foreground"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="transition-colors hover:text-foreground"
          >
            Sign up
          </Link>
        </nav>
      </div>
    </footer>
  );
}
