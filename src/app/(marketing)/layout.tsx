import Link from "next/link";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { type ReactNode } from "react";

export default async function MarketingLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth();
  const ctaHref = session ? "/dashboard" : "/register";
  const ctaLabel = session ? "Open dashboard" : "Get started";

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold text-fg"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-accent" />
            TradeMind
          </Link>
          <nav className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link href={ctaHref}>
              <Button size="sm">{ctaLabel}</Button>
            </Link>
          </nav>
        </div>
      </header>
      {children}
      <footer className="border-t border-border py-8 text-center text-xs text-fg-subtle">
        © {new Date().getFullYear()} TradeMind · A trading journal &amp;
        analytics platform
      </footer>
    </div>
  );
}
