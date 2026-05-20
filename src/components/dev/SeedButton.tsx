"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Database } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/** Dev-only button that seeds a Demo Contest via /api/dev/seed. */
export function SeedButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSeed() {
    setLoading(true);
    try {
      const res = await fetch("/api/dev/seed", { method: "POST" });
      const body = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        throw new Error(body.error ?? "Seeding failed");
      }
      toast.success(body.message ?? "Dev data seeded");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Seeding failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={handleSeed} disabled={loading}>
      <Database className="size-4" />
      {loading ? "Seeding…" : "Seed dev data"}
    </Button>
  );
}
