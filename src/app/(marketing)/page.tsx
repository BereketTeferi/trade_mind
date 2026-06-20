import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  LayoutGrid,
  BookOpen,
  BarChart3,
  Brain,
  Upload,
  Sparkles,
} from "lucide-react";

const FEATURES = [
  {
    icon: LayoutGrid,
    title: "Dynamic Fields",
    desc: "Design custom trade fields. Your journal adapts to your strategy.",
  },
  {
    icon: BookOpen,
    title: "Trade Journal",
    desc: "A spreadsheet-fast journal with screenshots and full history.",
  },
  {
    icon: BarChart3,
    title: "Analytics Engine",
    desc: "Auto-generated stats for every field. No hardcoded reports.",
  },
  {
    icon: Brain,
    title: "Psychology Tracking",
    desc: "Track emotion, confidence, and discipline. Find your edge.",
  },
  {
    icon: Upload,
    title: "Broker Import",
    desc: "Import MT4, MT5, and CSV statements in seconds.",
  },
  {
    icon: Sparkles,
    title: "AI Insights",
    desc: "Data-driven, actionable reports — never hallucinated stats.",
  },
];

export default function LandingPage() {
  return (
    <main>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:py-28">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-bg-elevated px-3 py-1 text-xs text-fg-muted">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-profit" />
          The trading journal that finds your edge
        </div>
        <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-tight text-fg sm:text-5xl">
          Trade with a clear mind.
          <br />
          <span className="text-fg-muted">Understand every decision.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-fg-muted">
          TradeMind is a journal and analytics platform for traders who want to
          record trades, track psychology, and discover patterns in their
          performance.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/register">
            <Button size="lg">Get started free</Button>
          </Link>
          <Link href="/login">
            <Button variant="secondary" size="lg">
              See the dashboard
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 pb-24">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-lg border border-border bg-bg-elevated p-6 transition-colors hover:border-border-strong"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md bg-bg-subtle">
                  <Icon className="h-5 w-5 text-accent" />
                </div>
                <h3 className="text-base font-medium text-fg">{f.title}</h3>
                <p className="mt-1 text-sm text-fg-muted">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
