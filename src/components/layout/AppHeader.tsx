import Link from "next/link";
import { Logo } from "@/components/Logo";
import { UserMenu } from "@/components/layout/UserMenu";
import type { Role } from "@/types/db";

/**
 * Shared application header.
 *
 * Renders the brand wordmark, role-aware primary navigation and the user
 * menu. Stateless, so it renders as a Server Component.
 */
export function AppHeader({
  displayName,
  role,
}: {
  displayName: string;
  role: Role;
}): React.JSX.Element {
  const showJudge = role === "judge" || role === "admin";
  const showAdmin = role === "admin";

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card/40 px-6 ring-1 ring-white/5">
      <div className="flex items-center gap-7">
        <Link
          href="/dashboard"
          aria-label="Integrity dashboard"
          className="rounded-md outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <Logo />
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/dashboard"
            className="rounded-md px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            Dashboard
          </Link>
          {showJudge && (
            <Link
              href="/judge"
              className="rounded-md px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              Judge
            </Link>
          )}
          {showAdmin && (
            <Link
              href="/admin"
              className="rounded-md px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              Admin
            </Link>
          )}
        </nav>
      </div>
      <UserMenu displayName={displayName} />
    </header>
  );
}
