import { describe, it, expect } from "vitest";

// Mirrors the guard logic in src/proxy.ts.
function isProtectedPath(pathname: string): boolean {
  return pathname.startsWith("/dashboard") || pathname.startsWith("/settings");
}

describe("route guard predicate", () => {
  it("protects /dashboard and /settings and their children", () => {
    expect(isProtectedPath("/dashboard")).toBe(true);
    expect(isProtectedPath("/dashboard/trades")).toBe(true);
    expect(isProtectedPath("/settings")).toBe(true);
    expect(isProtectedPath("/settings/profile")).toBe(true);
  });

  it("does not protect public routes", () => {
    expect(isProtectedPath("/")).toBe(false);
    expect(isProtectedPath("/login")).toBe(false);
    expect(isProtectedPath("/register")).toBe(false);
    expect(isProtectedPath("/api/auth/providers")).toBe(false);
    expect(isProtectedPath("/dev/ui")).toBe(false);
  });
});
