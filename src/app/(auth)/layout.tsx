import Link from "next/link";

import { Logo } from "@/components/Logo";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden p-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_40rem_at_50%_-10%,color-mix(in_oklch,var(--color-emerald-500)_12%,transparent),transparent)]"
      />
      <div className="flex w-full max-w-sm flex-col items-center gap-6">
        <Link
          href="/"
          aria-label="Process Integrity Monitor home"
          className="rounded-md outline-none transition-opacity hover:opacity-80 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Logo className="text-2xl" />
        </Link>
        {children}
      </div>
    </div>
  );
}
