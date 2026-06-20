import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { type ReactNode } from "react";

const TAGLINES = [
  "Record every trade.",
  "Find your edge.",
  "Trade with a clear mind.",
];

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (session) redirect("/dashboard");

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-bg-elevated p-12 lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(circle at 30% 20%, rgba(59,130,246,0.15), transparent 50%), radial-gradient(circle at 70% 80%, rgba(139,92,246,0.12), transparent 50%)",
          }}
        />
        <Link
          href="/"
          className="relative flex items-center gap-2 text-lg font-semibold text-fg"
        >
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-accent" />
          TradeMind
        </Link>
        <div className="relative space-y-4">
          <h2 className="text-2xl font-semibold text-fg">{TAGLINES[0]}</h2>
          <p className="max-w-sm text-sm text-fg-muted">
            A trading journal and analytics platform for traders who want to
            understand their performance.
          </p>
        </div>
        <Link href="/" className="relative text-xs text-fg-muted hover:text-fg">
          ← Back to home
        </Link>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
