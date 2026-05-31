"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Role } from "@/types/db";

const ROLES: readonly Role[] = ["student", "judge", "admin"];

interface RoleSelectProps {
  userId: string;
  currentRole: Role;
}

/**
 * Per-row role picker for the admin users table. Sends a `PATCH` to
 * `/api/admin/users/[id]` and refreshes the route on success so the table
 * reflects the authoritative server state.
 */
export function RoleSelect({ userId, currentRole }: RoleSelectProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleChange(value: string): Promise<void> {
    const nextRole = value as Role;
    if (nextRole === currentRole) return;

    setPending(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });

      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      toast.success(`Role updated to ${nextRole}.`);
      router.refresh();
    } catch {
      toast.error("Failed to update role. Please try again.");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex items-center justify-end gap-2">
      {pending ? (
        <Loader2
          className="size-3.5 shrink-0 animate-spin text-muted-foreground"
          aria-hidden
        />
      ) : null}
      <Select
        value={currentRole}
        onValueChange={handleChange}
        disabled={pending}
      >
        <SelectTrigger
          className="w-full capitalize sm:w-36"
          aria-label="Change user role"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ROLES.map((role) => (
            <SelectItem key={role} value={role} className="capitalize">
              {role}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
