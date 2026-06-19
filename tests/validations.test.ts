import { describe, it, expect } from "vitest";
import {
  loginSchema,
  registerSchema,
  parseLogin,
  parseRegister,
} from "@/lib/validations/auth";

describe("loginSchema", () => {
  it("accepts a valid email + password", () => {
    const result = loginSchema.safeParse({
      email: "a@b.com",
      password: "password1",
    });
    expect(result.success).toBe(true);
  });
  it("rejects an invalid email", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "password1",
    });
    expect(result.success).toBe(false);
  });
  it("rejects a missing password", () => {
    const result = loginSchema.safeParse({ email: "a@b.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("registerSchema", () => {
  it("accepts matching passwords >= 8 chars", () => {
    const result = registerSchema.safeParse({
      email: "a@b.com",
      password: "password1",
      confirmPassword: "password1",
    });
    expect(result.success).toBe(true);
  });
  it("rejects when passwords do not match", () => {
    const result = registerSchema.safeParse({
      email: "a@b.com",
      password: "password1",
      confirmPassword: "different1",
    });
    expect(result.success).toBe(false);
  });
  it("rejects a short password", () => {
    const result = registerSchema.safeParse({
      email: "a@b.com",
      password: "short",
      confirmPassword: "short",
    });
    expect(result.success).toBe(false);
  });
});

describe("parseLogin / parseRegister helpers", () => {
  it("returns data on success and issues on failure", () => {
    const ok = parseLogin({ email: "a@b.com", password: "password1" });
    expect(ok.success).toBe(true);
    const bad = parseRegister({ email: "x", password: "y", confirmPassword: "z" });
    expect(bad.success).toBe(false);
  });
});
