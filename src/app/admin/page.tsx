import Link from "next/link";
import { ArrowRight, ScrollText, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/**
 * Admin overview page. Access is already gated by `src/app/admin/layout.tsx`.
 */
export default async function AdminPage() {
  const supabase = await createClient();

  const { count: contestCount } = await supabase
    .from("contests")
    .select("*", { count: "exact", head: true });
  const { count: userCount } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true });

  const contests = contestCount ?? 0;
  const users = userCount ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Admin</h1>
        <p className="text-sm text-muted-foreground">
          Manage contests and platform users.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ScrollText className="size-4" />
              Manage contests
            </CardTitle>
            <CardDescription>
              {contests} contest{contests === 1 ? "" : "s"} on the platform.
            </CardDescription>
          </CardHeader>
          <CardFooter className="mt-auto">
            <Link
              href="/admin/contests"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-muted-foreground"
            >
              Open contests
              <ArrowRight className="size-4" />
            </Link>
          </CardFooter>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="size-4" />
              Manage users
            </CardTitle>
            <CardDescription>
              {users} user{users === 1 ? "" : "s"} registered.
            </CardDescription>
          </CardHeader>
          <CardFooter className="mt-auto">
            <Link
              href="/admin/users"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-muted-foreground"
            >
              Open users
              <ArrowRight className="size-4" />
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
