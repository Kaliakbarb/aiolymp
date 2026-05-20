import { redirect } from "next/navigation";
import { DemoWorkspace } from "@/components/demo/DemoWorkspace";

/**
 * Demo solving workspace route. Requires a `?session=<id>` query param
 * (created by the /demo entry page). Without it, bounce back to /demo.
 */
export default async function DemoRunPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  const { session } = await searchParams;

  if (!session) {
    redirect("/demo");
  }

  return <DemoWorkspace sessionId={session} />;
}
