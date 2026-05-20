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
    <header className="flex h-16 items-center justify-between border-b px-6">
      <div className="flex items-center gap-6">
        <Link href="/dashboard" aria-label="Integrity dashboard">
          <Logo />
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link
            href="/dashboard"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Dashboard
          </Link>
          {showJudge && (
            <Link
              href="/judge"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Judge
            </Link>
          )}
          {showAdmin && (
            <Link
              href="/admin"
              className="text-muted-foreground transition-colors hover:text-foreground"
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
