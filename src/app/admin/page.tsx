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

  const sections = [
    {
      href: "/admin/contests",
      icon: ScrollText,
      title: "Manage contests",
      description: `${contests} contest${contests === 1 ? "" : "s"} on the platform.`,
      cta: "Open contests",
    },
    {
      href: "/admin/users",
      icon: Users,
      title: "Manage users",
      description: `${users} user${users === 1 ? "" : "s"} registered.`,
      cta: "Open users",
    },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
        <p className="text-sm text-muted-foreground">
          Manage contests and platform users.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <Card
              key={section.href}
              className="flex flex-col transition-colors hover:bg-accent/40"
            >
              <CardHeader>
                <CardTitle className="flex items-center gap-2.5">
                  <span
                    aria-hidden
                    className="inline-flex size-9 items-center justify-center rounded-lg bg-secondary text-primary ring-1 ring-white/5"
                  >
                    <Icon className="size-4.5" />
                  </span>
                  {section.title}
                </CardTitle>
                <CardDescription>{section.description}</CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto">
                <Link
                  href={section.href}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-primary"
                >
                  {section.cta}
                  <ArrowRight className="size-4" />
                </Link>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
