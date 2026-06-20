"use client";

import { Menu, PanelLeft } from "lucide-react";
import { useUiStore } from "@/stores/ui-store";

export function Topbar({
  title,
  onOpenSidebar,
}: {
  title: string;
  onOpenSidebar?: () => void;
}) {
  const toggle = useUiStore((s) => s.toggleSidebar);

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-bg-elevated px-4">
      <div className="flex items-center gap-2">
        {/* Mobile: open drawer */}
        <button
          className="text-fg-muted hover:text-fg lg:hidden"
          onClick={onOpenSidebar}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        {/* Desktop: collapse rail */}
        <button
          className="hidden text-fg-muted hover:text-fg lg:block"
          onClick={toggle}
          aria-label="Toggle sidebar"
        >
          <PanelLeft className="h-5 w-5" />
        </button>
        <h1 className="text-sm font-medium text-fg">{title}</h1>
      </div>
    </header>
  );
}
