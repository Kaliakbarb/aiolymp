import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { Hero } from "@/components/landing/Hero";
import { DetectionLevels } from "@/components/landing/DetectionLevels";
import { ClosingCta } from "@/components/landing/ClosingCta";
import { SiteFooter } from "@/components/landing/SiteFooter";

export default async function Home() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      redirect("/dashboard");
    }
  } catch {
    // Ignore auth lookup failures and render the landing page.
  }

  return (
    <main className="flex min-h-screen flex-col">
      <Hero />
      <DetectionLevels />
      <ClosingCta />
      <SiteFooter />
    </main>
  );
}
