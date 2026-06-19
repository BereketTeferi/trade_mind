import { describe, it, expect } from "vitest";
import { cn, formatCurrency, formatPercent, formatDuration } from "@/lib/utils";

describe("cn", () => {
  it("merges class names and resolves conflicts", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
    expect(cn("a", false && "b", "c")).toBe("a c");
  });
});

describe("formatCurrency", () => {
  it("formats a positive number with + sign", () => {
    expect(formatCurrency(1234.5)).toBe("+$1,234.50");
  });
  it("formats a negative number with - sign", () => {
    expect(formatCurrency(-500)).toBe("-$500.00");
  });
  it("formats zero without a sign", () => {
    expect(formatCurrency(0)).toBe("$0.00");
  });
});

describe("formatPercent", () => {
  it("formats a ratio as a percentage", () => {
    expect(formatPercent(0.124)).toBe("12.40%");
  });
});

describe("formatDuration", () => {
  it("formats milliseconds into a human string", () => {
    expect(formatDuration(0)).toBe("0s");
    expect(formatDuration(90 * 60 * 1000)).toBe("1h 30m");
    expect(formatDuration(36 * 60 * 60 * 1000)).toBe("1d 12h");
  });
});
