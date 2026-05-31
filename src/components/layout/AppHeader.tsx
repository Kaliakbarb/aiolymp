import Link from "next/link";
import { Logo } from "@/components/Logo";
import { NavLink } from "@/components/layout/NavLink";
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
    <header className="flex h-16 items-center justify-between border-b border-border bg-card/80 px-6 ring-1 ring-white/5 backdrop-blur">
      <div className="flex items-center gap-7">
        <Link
          href="/dashboard"
          aria-label="Integrity dashboard"
          className="rounded-md outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <Logo />
        </Link>
        <nav className="flex items-center gap-1">
          <NavLink href="/dashboard">Dashboard</NavLink>
          {showJudge && <NavLink href="/judge">Judge</NavLink>}
          {showAdmin && <NavLink href="/admin">Admin</NavLink>}
        </nav>
      </div>
      <UserMenu displayName={displayName} />
    </header>
  );
}
