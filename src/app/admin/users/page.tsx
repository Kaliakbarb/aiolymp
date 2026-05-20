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
      <div>
        <h1 className="text-2xl font-semibold">Users</h1>
        <p className="text-sm text-muted-foreground">
          {users.length} user{users.length === 1 ? "" : "s"} registered.
        </p>
      </div>

      <div className="rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Display name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead>Change role</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center text-muted-foreground"
                >
                  No users found.
                </TableCell>
              </TableRow>
            ) : (
              users.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">
                    {p.display_name}
                  </TableCell>
                  <TableCell className="capitalize text-muted-foreground">
                    {p.role}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatJoined(p.created_at)}
                  </TableCell>
                  <TableCell>
                    <RoleSelect userId={p.id} currentRole={p.role} />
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
