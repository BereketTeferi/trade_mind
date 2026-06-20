import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseRegister } from "@/lib/validations/auth";
import { hashPassword } from "@/lib/password";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = parseRegister(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 },
    );
  }

  const hashedPassword = await hashPassword(password);
  await prisma.user.create({
    data: {
      email: normalizedEmail,
      hashedPassword,
      provider: "credentials",
    },
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
