"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Settings, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const collapsed = useUiStore((s) => s.sidebarCollapsed);

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-border bg-bg-elevated transition-[width] duration-200",
        collapsed ? "w-16" : "w-60",
      )}
    >
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className="flex h-14 items-center gap-2 border-b border-border px-4"
      >
        <span className="inline-block h-2.5 w-2.5 rounded-sm bg-accent" />
        {!collapsed && (
          <span className="text-sm font-semibold text-fg">TradeMind</span>
        )}
      </Link>

      <nav className="flex-1 space-y-1 p-2">
        {NAV.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-bg-subtle text-fg"
                  : "text-fg-muted hover:bg-bg-subtle hover:text-fg",
                active && "border-l-2 border-accent -ml-[2px]",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        {!collapsed && (
          <div className="flex items-center gap-2 text-xs text-fg-subtle">
            <TrendingUp className="h-3.5 w-3.5" />
            M1 · Foundation
          </div>
        )}
      </div>
    </aside>
  );
}
