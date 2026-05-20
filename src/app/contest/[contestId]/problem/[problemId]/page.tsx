import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProblemWorkspace } from "@/components/contest/ProblemWorkspace";
import type { Problem } from "@/types/db";

export default async function ProblemPage({
  params,
}: {
  params: Promise<{ contestId: string; problemId: string }>;
}) {
  const { contestId, problemId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: problemRow } = await supabase
    .from("problems")
    .select("*")
    .eq("id", problemId)
    .single();
  if (!problemRow) notFound();

  return <ProblemWorkspace problem={problemRow as Problem} contestId={contestId} />;
}
