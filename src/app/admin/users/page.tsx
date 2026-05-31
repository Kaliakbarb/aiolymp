import { createClient } from "@/lib/supabase/server";
import { RoleSelect } from "@/components/admin/RoleSelect";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Profile } from "@/types/db";

type UserRow = Pick<Profile, "id" | "display_name" | "role" | "created_at">;

function formatJoined(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const HEAD_CLASS =
  "font-mono text-[10px] tracking-wider text-muted-foreground uppercase";

/** Admin users page. Access is already gated by `src/app/admin/layout.tsx`. */
export default async function AdminUsersPage() {
  const supabase = await createClient();

  const { data: profileRows } = await supabase
    .from("profiles")
    .select("id, display_name, role, created_at")
    .order("created_at", { ascending: true });
  const users = (profileRows ?? []) as UserRow[];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
        <p className="text-sm text-muted-foreground">
          {users.length} user{users.length === 1 ? "" : "s"} registered.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card ring-1 ring-white/5">
        <Table>
          <TableHeader>
            <TableRow className="border-border bg-muted/40 hover:bg-muted/40">
              <TableHead className={HEAD_CLASS}>Display name</TableHead>
              <TableHead className={HEAD_CLASS}>Role</TableHead>
              <TableHead className={HEAD_CLASS}>Joined</TableHead>
              <TableHead className={`text-right ${HEAD_CLASS}`}>
                Change role
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow className="border-border hover:bg-transparent">
                <TableCell
                  colSpan={4}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  No users found.
                </TableCell>
              </TableRow>
            ) : (
              users.map((p) => (
                <TableRow
                  key={p.id}
                  className="border-border transition-colors hover:bg-accent"
                >
                  <TableCell className="font-medium text-foreground">
                    {p.display_name}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center rounded-md border border-border bg-secondary px-2 py-0.5 font-mono text-[11px] text-muted-foreground capitalize">
                      {p.role}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground tabular-nums">
                    {formatJoined(p.created_at)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end">
                      <RoleSelect userId={p.id} currentRole={p.role} />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
