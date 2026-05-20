import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/Logo";
import { UserMenu } from "@/components/layout/UserMenu";
import type { Role } from "@/types/db";

/**
 * Authoritative access gate for the entire `/admin` subtree.
 *
 * Redirects unauthenticated visitors to `/login` and non-admins to
 * `/dashboard`. Pages rendered inside this layout trust that the
 * current user is an admin.
 */
export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profileRow } = await supabase
    .from("profiles")
    .select("display_name, role")
    .eq("id", user.id)
    .single();
  const profile = profileRow as { display_name: string; role: Role } | null;
  const role: Role = profile?.role ?? "student";
  if (role !== "admin") redirect("/dashboard");

  const displayName = profile?.display_name ?? user.email ?? "User";

  return (
    <div className="min-h-screen">
      <header className="flex h-16 items-center justify-between border-b px-6">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Logo />
            <span className="text-sm font-medium text-muted-foreground">
              Admin
            </span>
          </div>
          <nav className="flex items-center gap-4 text-sm">
            <Link
              href="/admin/contests"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Contests
            </Link>
            <Link
              href="/admin/users"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Users
            </Link>
          </nav>
        </div>
        <UserMenu displayName={displayName} />
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}
