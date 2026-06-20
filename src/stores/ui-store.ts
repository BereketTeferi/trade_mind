"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type UiState = {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebar: (collapsed: boolean) => void;
  // Client-only preferences; promoted to a DB model in a later milestone.
  preferences: {
    timezone: string;
    numberFormat: "comma" | "space";
  };
  setPreference: <K extends keyof UiState["preferences"]>(
    key: K,
    value: UiState["preferences"][K],
  ) => void;
};

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      toggleSidebar: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebar: (collapsed) => set({ sidebarCollapsed: collapsed }),
      preferences: {
        timezone: "UTC",
        numberFormat: "comma",
      },
      setPreference: (key, value) =>
        set((s) => ({ preferences: { ...s.preferences, [key]: value } })),
    }),
    { name: "trademind-ui" },
  ),
);
