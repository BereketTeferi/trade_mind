import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "@/app/api/auth/register/route";

// Mock prisma so we never touch a real DB in unit tests.
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

import { prisma } from "@/lib/prisma";

function makeRequest(body: unknown): Request {
  return new Request("http://localhost/api/auth/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects invalid input with 400", async () => {
    const res = await POST(makeRequest({ email: "bad", password: "x" }));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBeDefined();
  });

  it("returns 409 when email is already taken", async () => {
    (prisma.user.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: "existing",
    });
    const res = await POST(
      makeRequest({
        email: "a@b.com",
        password: "password1",
        confirmPassword: "password1",
      }),
    );
    expect(res.status).toBe(409);
  });

  it("creates a user and returns 201 when input is valid", async () => {
    (prisma.user.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue(null);
    (prisma.user.create as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: "new",
      email: "a@b.com",
    });
    const res = await POST(
      makeRequest({
        email: "a@b.com",
        password: "password1",
        confirmPassword: "password1",
      }),
    );
    expect(res.status).toBe(201);
  });
});
