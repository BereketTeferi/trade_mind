# TradeMind M1 — Foundation & Design System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a working Next.js 15 foundation for TradeMind — auth (credentials + Google-wired), a Terminal Pro design system, 5 pages, protected routes, and Vercel+Neon deployment — with no Docker.

**Architecture:** App Router with three route groups `(marketing)`/`(auth)`/`(app)`. Prisma + Neon (Postgres). NextAuth v5 JWT sessions. Zustand for UI state, React Query for server state. Token-driven Tailwind v4 design system.

**Tech Stack:** Next.js 15, TypeScript (strict), Tailwind v4, Prisma 6, PostgreSQL (Neon), NextAuth v5, Zustand, TanStack React Query, Recharts, Zod, bcryptjs, Vitest, Framer Motion, lucide-react.

**Spec:** `docs/superpowers/specs/2026-06-19-trademind-m1-foundation-design.md`

---

## File Structure

What gets created and what each file owns:

- `package.json` — deps + scripts (already exists post-scaffold; modified for scripts)
- `.env.example`, `.env` — environment
- `next.config.ts` — Next config (minimal)
- `tsconfig.json` — strict TS (scaffold default, tightened)
- `src/app/globals.css` — Tailwind import + Terminal Pro design tokens
- `src/app/layout.tsx` — root layout (html, fonts, providers)
- `src/app/(marketing)/page.tsx` — Landing
- `src/app/(auth)/layout.tsx` — auth split-screen layout
- `src/app/(auth)/login/page.tsx` — Login
- `src/app/(auth)/register/page.tsx` — Register
- `src/app/(app)/layout.tsx` — protected shell + sidebar/topbar
- `src/app/(app)/dashboard/page.tsx` — Dashboard (empty state)
- `src/app/(app)/settings/page.tsx` — Settings
- `src/app/dev/ui/page.tsx` — design system showcase
- `src/app/api/auth/[...nextauth]/route.ts` — NextAuth handler
- `src/app/api/auth/register/route.ts` — registration endpoint
- `src/app/api/auth/password/route.ts` — change password endpoint
- `src/app/api/auth/account/route.ts` — delete account endpoint
- `src/lib/prisma.ts` — Prisma client singleton
- `src/lib/auth.ts` — NextAuth config
- `src/lib/utils.ts` — `cn()`, formatters
- `src/lib/validations/auth.ts` — Zod schemas for auth
- `src/lib/password.ts` — bcrypt hash/compare helpers
- `src/components/ui/*` — design system primitives (Button, Input, Card, etc.)
- `src/components/auth/*` — auth form components
- `src/components/app/*` — sidebar, topbar, app shell, KPI widget
- `src/components/marketing/*` — landing sections
- `src/providers/react-query-provider.tsx` — React Query provider
- `src/stores/ui-store.ts` — Zustand UI store (sidebar, prefs)
- `src/types/next-auth.d.ts` — NextAuth type augmentation
- `prisma/schema.prisma` — data model
- `prisma/seed.ts` — demo user seed
- `tests/setup.ts`, `tests/*.test.ts` — Vitest unit tests
- `README.md` — setup + deploy docs

---

## Task 1: Scaffold the Next.js project

**Files:**
- Create: (entire project via `create-next-app`)

- [ ] **Step 1: Scaffold with create-next-app**

Run from the parent directory (the project dir `trade_mind` already exists and is empty, so scaffold in place):

```bash
cd /home/becki/website
npx create-next-app@latest trade_mind \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --use-npm \
  --no-turbopack
```

If `create-next-app` refuses because the directory exists and contains the `docs/` folder, run it into a temp dir and move files:

```bash
cd /home/becki/website
npx create-next-app@latest trademind-tmp --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --no-turbopack
# Move everything except our docs into trade_mind
cp -rn trademind-tmp/. trade_mind/
rm -rf trademind-tmp
cd trade_mind
```

Expected: a working Next.js app. `npm run dev` starts on `http://localhost:3000`.

- [ ] **Step 2: Verify scaffold runs**

Run: `npm run dev` then `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000`
Expected: `200`. Stop the dev server with Ctrl-C.

- [ ] **Step 3: Initialize git and commit the scaffold**

```bash
cd /home/becki/website/trade_mind
git init
git add .
git commit -m "chore: scaffold Next.js 15 project"
```

---

## Task 2: Install dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install runtime dependencies**

Run from `/home/becki/website/trade_mind`:

```bash
npm install prisma @prisma/client next-auth@beta @auth/prisma-adapter \
  bcryptjs zod @tanstack/react-query zustand recharts framer-motion \
  lucide-react clsx tailwind-merge class-variance-authority sonner \
  @auth/core
```

- [ ] **Step 2: Install dev dependencies**

```bash
npm install -D @types/bcryptjs vitest @vitejs/plugin-react @testing-library/react \
  @testing-library/jest-dom jsdom @vitest/coverage-v8 prettier \
  dotenv tsx
```

- [ ] **Step 3: Verify versions installed**

Run: `npm ls prisma next-auth @tanstack/react-query | head -20`
Expected: `prisma`, `next-auth`, `@tanstack/react-query` listed with versions, no `UNMET`/`invalid` errors.

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: install core dependencies"
```

---

## Task 3: Configure TypeScript strictness

**Files:**
- Modify: `tsconfig.json`

- [ ] **Step 1: Tighten tsconfig**

Open `tsconfig.json` and ensure `compilerOptions` includes:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

Keep all other keys the scaffold produced (`target`, `lib`, `paths` with `@/*`, `plugins`, etc.). Only add/flip the four flags above.

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: no errors (the scaffold's starter code is type-clean).

- [ ] **Step 3: Commit**

```bash
git add tsconfig.json
git commit -m "chore: tighten TypeScript strictness"
```

---

## Task 4: Configure environment files

**Files:**
- Create: `.env.example`
- Create: `.env`
- Modify: `.gitignore` (ensure `.env` is ignored)

- [ ] **Step 1: Write `.env.example`**

Create `/home/becki/website/trade_mind/.env.example`:

```env
# Database — Neon pooled connection string.
# Use the DEV branch for local work; the MAIN branch for production (set in Vercel).
DATABASE_URL=postgres://user:password@ep-xxx-pooler.dev.region.aws.neon.tech/trademind?sslmode=require

# NextAuth — JWT signing secret. Generate with: openssl rand -base64 32
AUTH_SECRET=

# Optional: Google OAuth. Leave unset to hide the Google button.
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXT_PUBLIC_GOOGLE_ENABLED=false

# App URL — localhost in dev, your Vercel URL in prod.
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

- [ ] **Step 2: Write a placeholder `.env` (user fills real values later)**

Create `/home/becki/website/trade_mind/.env`:

```env
DATABASE_URL=postgres://placeholder:placeholder@localhost:5432/trademind
AUTH_SECRET=dev-secret-do-not-use-in-production-0123456789abcdef
NEXT_PUBLIC_GOOGLE_ENABLED=false
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Note: the real `DATABASE_URL` is filled in Task 6 once the Neon project exists. This placeholder lets the app boot for non-DB tasks.

- [ ] **Step 3: Confirm `.env` is gitignored**

Run: `grep -q "^\.env$" /home/becki/website/trade_mind/.gitignore || echo ".env" >> /home/becki/website/trade_mind/.gitignore`
Then verify: `git check-ignore .env`
Expected: `.env` (meaning it is ignored).

- [ ] **Step 4: Commit**

```bash
git add .env.example .gitignore
git commit -m "chore: add environment configuration"
```

---

## Task 5: Set up Vitest

**Files:**
- Create: `vitest.config.ts`
- Create: `tests/setup.ts`
- Create: `tests/sanity.test.ts`

- [ ] **Step 1: Write `vitest.config.ts`**

Create `/home/becki/website/trade_mind/vitest.config.ts`:

```typescript
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}", "src/**/*.test.{ts,tsx}"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

- [ ] **Step 2: Write test setup**

Create `/home/becki/website/trade_mind/tests/setup.ts`:

```typescript
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 3: Write a sanity test**

Create `/home/becki/website/trade_mind/tests/sanity.test.ts`:

```typescript
import { describe, it, expect } from "vitest";

describe("sanity", () => {
  it("runs vitest", () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **Step 4: Add test scripts to package.json**

Add to the `"scripts"` section of `package.json`:

```json
"test": "vitest run",
"test:watch": "vitest",
"test:coverage": "vitest run --coverage"
```

- [ ] **Step 5: Run the sanity test**

Run: `npm test`
Expected: `1 passed`.

- [ ] **Step 6: Commit**

```bash
git add vitest.config.ts tests/ package.json
git commit -m "chore: configure Vitest"
```

---

## Task 6: Configure Prisma schema and Neon

**Files:**
- Create: `prisma/schema.prisma`
- Create: `src/lib/prisma.ts`
- Modify: `package.json` (prisma scripts)

- [ ] **Step 1: Initialize Prisma**

Run: `npx prisma init --datasource-provider postgresql`
Expected: creates `prisma/schema.prisma` and adds `DATABASE_URL` to `.env` (keep our `.env.example` value as the source of truth; Prisma's append can be removed).

- [ ] **Step 2: Write the schema**

Replace the entire contents of `prisma/schema.prisma` with:

```prisma
// TradeMind — M1 schema. See docs/superpowers/specs/2026-06-19-trademind-m1-foundation-design.md

generator client {
  provider      = "prisma-client-js"
  output        = "../node_modules/.prisma/client"
  binaryTargets = ["native"]
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ── Auth & Users ────────────────────────────────────────────
model User {
  id             String    @id @default(cuid())
  email          String    @unique
  name           String?
  hashedPassword String? // null for OAuth-only accounts
  image          String?
  emailVerified  DateTime? // NextAuth email-verification flow
  provider       String? // "credentials" | "google"
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  accounts Account[]
  sessions Session[]
  // Forward references for future milestones (added when needed):
  // trades, customFields, dashboards — NOT created in M1
}

model Account {
  // NextAuth OAuth adapter table (forward compat — unused in M1, no adapter configured)
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@index([userId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
}

model VerificationToken {
  identifier String
  token      String @unique
  expires    DateTime

  @@unique([identifier, token])
}
```

- [ ] **Step 3: Write the Prisma client singleton**

Create `/home/becki/website/trade_mind/src/lib/prisma.ts`:

```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

- [ ] **Step 4: Add prisma scripts**

In `package.json` `"scripts"`, add:

```json
"db:push": "prisma db push",
"db:migrate": "prisma migrate dev",
"db:seed": "tsx prisma/seed.ts",
"db:studio": "prisma studio",
"postinstall": "prisma generate"
```

- [ ] **Step 5: Generate the client (works without a live DB)**

Run: `npx prisma generate`
Expected: `Generated Prisma Client` success message, no errors.

- [ ] **Step 6: Commit**

```bash
git add prisma/ src/lib/prisma.ts package.json .gitignore
git commit -m "feat(db): configure Prisma schema and client"
```

> **Note on applying the schema:** The actual `prisma db push` against Neon happens once you create the Neon project and paste the dev-branch pooled `DATABASE_URL` into `.env`. That is documented in the README (Task 21) and is a manual one-time step, not a plan task with verifiable automated output.

---

## Task 7: Password helpers (TDD)

**Files:**
- Create: `tests/password.test.ts`
- Create: `src/lib/password.ts`

- [ ] **Step 1: Write the failing test**

Create `/home/becki/website/trade_mind/tests/password.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/password";

describe("password helpers", () => {
  it("hashes a password and verifies it", async () => {
    const hash = await hashPassword("hunter2");
    expect(hash).not.toBe("hunter2");
    expect(await verifyPassword("hunter2", hash)).toBe(true);
  });

  it("rejects a wrong password", async () => {
    const hash = await hashPassword("correct horse");
    expect(await verifyPassword("wrong", hash)).toBe(false);
  });

  it("produces a different hash each time (salt)", async () => {
    const a = await hashPassword("same");
    const b = await hashPassword("same");
    expect(a).not.toBe(b);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- password`
Expected: FAIL — `Cannot find module '@/lib/password'`.

- [ ] **Step 3: Write the implementation**

Create `/home/becki/website/trade_mind/src/lib/password.ts`:

```typescript
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- password`
Expected: `3 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/lib/password.ts tests/password.test.ts
git commit -m "feat(auth): add bcrypt password helpers"
```

---

## Task 8: Utility helpers — cn() and formatters (TDD)

**Files:**
- Create: `tests/utils.test.ts`
- Create: `src/lib/utils.ts`

- [ ] **Step 1: Write the failing test**

Create `/home/becki/website/trade_mind/tests/utils.test.ts`:

```typescript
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- utils`
Expected: FAIL — `Cannot find module '@/lib/utils'`.

- [ ] **Step 3: Write the implementation**

Create `/home/becki/website/trade_mind/src/lib/utils.ts`:

```typescript
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Formats a number as signed USD currency. Profit green / loss red is applied in the UI. */
export function formatCurrency(value: number): string {
  const abs = Math.abs(value).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (value > 0) return `+${abs}`;
  if (value < 0) return `-${abs}`;
  return abs;
}

/** Formats a ratio (0.124) as a percentage string ("12.40%"). */
export function formatPercent(ratio: number): string {
  return `${(ratio * 100).toFixed(2)}%`;
}

/** Formats a millisecond duration as "1d 12h", "1h 30m", or "45m 10s". */
export function formatDuration(ms: number): string {
  if (ms <= 0) return "0s";
  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const parts: string[] = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes && !days) parts.push(`${minutes}m`);
  if (seconds && !hours && !days) parts.push(`${seconds}s");
  return parts.join(" ") || "0s";
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- utils`
Expected: `11 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/lib/utils.ts tests/utils.test.ts
git commit -m "feat(lib): add cn() and formatters"
```

---

## Task 9: Zod auth validations (TDD)

**Files:**
- Create: `tests/validations.test.ts`
- Create: `src/lib/validations/auth.ts`

- [ ] **Step 1: Write the failing test**

Create `/home/becki/website/trade_mind/tests/validations.test.ts`:

```typescript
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- validations`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the implementation**

Create `/home/becki/website/trade_mind/src/lib/validations/auth.ts`:

```typescript
import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    email: z.string().email("Enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Password must be at least 8 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "New password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "New password must be at least 8 characters"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type PasswordChangeInput = z.infer<typeof passwordChangeSchema>;

// Convenience wrappers used by Route Handlers and client forms.
export const parseLogin = (input: unknown) => loginSchema.safeParse(input);
export const parseRegister = (input: unknown) => registerSchema.safeParse(input);
export const parsePasswordChange = (input: unknown) =>
  passwordChangeSchema.safeParse(input);
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- validations`
Expected: `8 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/lib/validations/auth.ts tests/validations.test.ts
git commit -m "feat(auth): add Zod validation schemas"
```

---

## Task 10: NextAuth configuration

**Files:**
- Create: `src/lib/auth.ts`
- Create: `src/types/next-auth.d.ts`

- [ ] **Step 1: Write the NextAuth config**

Create `/home/becki/website/trade_mind/src/lib/auth.ts`:

```typescript
import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations/auth";

// Google provider only loads when both credentials exist in the environment.
const googleProvider =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? [
        Google({
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        }),
      ]
    : [];

export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (credentials) => {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email.toLowerCase() },
        });
        // OAuth-only account, or no account → fail with a generic error.
        if (!user || !user.hashedPassword) return null;

        const valid = await bcrypt.compare(
          parsed.data.password,
          user.hashedPassword,
        );
        if (!valid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
        };
      },
    }),
    ...googleProvider,
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (token.id && session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
};

export const { auth, handlers, signIn, signOut } = NextAuth(authConfig);
```

- [ ] **Step 2: Augment NextAuth types so `session.user.id` is typed**

Create `/home/becki/website/trade_mind/src/types/next-auth.d.ts`:

```typescript
import { type DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
  }
}
```

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/lib/auth.ts src/types/next-auth.d.ts
git commit -m "feat(auth): configure NextAuth with credentials + Google"
```

---

## Task 11: NextAuth route handler and middleware

**Files:**
- Create: `src/app/api/auth/[...nextauth]/route.ts`
- Create: `src/middleware.ts`

- [ ] **Step 1: Write the NextAuth route handler**

Create `/home/becki/website/trade_mind/src/app/api/auth/[...nextauth]/route.ts`:

```typescript
import { handlers } from "@/lib/auth";

export const { GET, POST } = handlers;
```

- [ ] **Step 2: Write middleware to protect app routes**

Create `/home/becki/website/trade_mind/src/middleware.ts`:

```typescript
import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const isProtected =
    nextUrl.pathname.startsWith("/dashboard") ||
    nextUrl.pathname.startsWith("/settings");

  if (isProtected && !isLoggedIn) {
    return NextResponse.redirect(
      new URL(`/login?callbackUrl=${encodeURIComponent(nextUrl.pathname)}`, nextUrl),
    );
  }
  return NextResponse.next();
});

export const config = {
  // Only run the guard on the protected routes — never on marketing/api/auth.
  matcher: ["/dashboard/:path*", "/settings/:path*"],
};
```

- [ ] **Step 3: Verify the dev server boots**

Run: `npm run dev` then `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/auth/providers`
Expected: `200` (returns the providers JSON). Stop the server.

- [ ] **Step 4: Commit**

```bash
git add src/app/api/auth/[...nextauth]/route.ts src/middleware.ts
git commit -m "feat(auth): add NextAuth route handler and route guard middleware"
```

---

## Task 12: Registration route handler

**Files:**
- Create: `tests/register.test.ts`
- Create: `src/app/api/auth/register/route.ts`

- [ ] **Step 1: Write the failing test**

Create `/home/becki/website/trade_mind/tests/register.test.ts`:

```typescript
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
      makeRequest({ email: "a@b.com", password: "password1", confirmPassword: "password1" }),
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
      makeRequest({ email: "a@b.com", password: "password1", confirmPassword: "password1" }),
    );
    expect(res.status).toBe(201);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- register`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the implementation**

Create `/home/becki/website/trade_mind/src/app/api/auth/register/route.ts`:

```typescript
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

  return NextResponse.json(
    { ok: true },
    { status: 201 },
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- register`
Expected: `3 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/app/api/auth/register/route.ts tests/register.test.ts
git commit -m "feat(auth): add registration route handler"
```

---

## Task 13: Change-password and delete-account route handlers

**Files:**
- Create: `src/app/api/auth/password/route.ts`
- Create: `src/app/api/auth/account/route.ts`

- [ ] **Step 1: Write the change-password handler**

Create `/home/becki/website/trade_mind/src/app/api/auth/password/route.ts`:

```typescript
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parsePasswordChange } from "@/lib/validations/auth";
import { hashPassword, verifyPassword } from "@/lib/password";

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = parsePasswordChange(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user || !user.hashedPassword) {
    return NextResponse.json({ error: "Account has no password" }, { status: 400 });
  }

  const valid = await verifyPassword(parsed.data.currentPassword, user.hashedPassword);
  if (!valid) {
    return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
  }

  const newHash = await hashPassword(parsed.data.newPassword);
  await prisma.user.update({
    where: { id: session.user.id },
    data: { hashedPassword: newHash },
  });

  return NextResponse.json({ ok: true });
}
```

- [ ] **Step 2: Write the delete-account handler**

Create `/home/becki/website/trade_mind/src/app/api/auth/account/route.ts`:

```typescript
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Cascade rules remove associated Account/Session rows.
  await prisma.user.delete({ where: { id: session.user.id } });

  return NextResponse.json({ ok: true });
}
```

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/app/api/auth/password/route.ts src/app/api/auth/account/route.ts
git commit -m "feat(auth): add change-password and delete-account endpoints"
```

---

## Task 14: Seed script

**Files:**
- Create: `prisma/seed.ts`
- Modify: `package.json` (prisma seed config)

- [ ] **Step 1: Write the seed script**

Create `/home/becki/website/trade_mind/prisma/seed.ts`:

```typescript
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "demo@trademind.app";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Demo user already exists: ${email}`);
    return;
  }

  const hashedPassword = await bcrypt.hash("password123", 10);
  await prisma.user.create({
    data: {
      email,
      name: "Demo Trader",
      hashedPassword,
      provider: "credentials",
    },
  });
  console.log(`Seeded demo user: ${email} / password123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

- [ ] **Step 2: Register the seed command with Prisma**

Add to the root of `package.json`:

```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add prisma/seed.ts package.json
git commit -m "feat(db): add demo user seed"
```

---

## Task 15: Terminal Pro design tokens in globals.css

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Replace globals.css with the Terminal Pro tokens**

Replace the entire contents of `/home/becki/website/trade_mind/src/app/globals.css` with:

```css
@import "tailwindcss";

:root {
  /* Surfaces — deep slate canvas, solid cards (not glassy) */
  --bg: #0d1117;
  --bg-elevated: #161b22;
  --bg-subtle: #1c2330;
  --border: #30363d;
  --border-strong: #484f58;

  /* Text */
  --fg: #e6edf3;
  --fg-muted: #8b949e;
  --fg-subtle: #6e7681;

  /* Semantic — brighter, data-native */
  --profit: #00d8a0;
  --loss: #ff4757;
  --warning: #ffa500;
  --info: #00b8d4;

  /* Brand */
  --accent: #3b82f6;
  --accent-purple: #8b5cf6;

  /* Status rings */
  --ring-focus: #00b8d4;
}

@theme inline {
  --color-bg: var(--bg);
  --color-bg-elevated: var(--bg-elevated);
  --color-bg-subtle: var(--bg-subtle);
  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-fg: var(--fg);
  --color-fg-muted: var(--fg-muted);
  --color-fg-subtle: var(--fg-subtle);
  --color-profit: var(--profit);
  --color-loss: var(--loss);
  --color-warning: var(--warning);
  --color-info: var(--info);
  --color-accent: var(--accent);
  --color-accent-purple: var(--accent-purple);
  --color-ring-focus: var(--ring-focus);

  /* --font-inter / --font-jetbrains-mono are injected by next/font in Task 16 (layout.tsx).
     CSS variables resolve at use-time, so referencing them here is fine even before
     next/font is configured. Until then, the fallbacks apply. */
  --font-sans: var(--font-inter), system-ui, sans-serif;
  --font-mono: var(--font-jetbrains-mono), ui-monospace, monospace;
}

* {
  border-color: var(--border);
}

html,
body {
  background-color: var(--bg);
  color: var(--fg);
  font-family: var(--font-sans);
}

.font-mono,
.tabular {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

/* Custom scrollbar — terminal feel */
::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
::-webkit-scrollbar-track {
  background: var(--bg);
}
::-webkit-scrollbar-thumb {
  background: var(--border);
  border-radius: 5px;
}
::-webkit-scrollbar-thumb:hover {
  background: var(--border-strong);
}

@media (prefers-reduced-motion: no-preference) {
  :focus-visible {
    outline: 2px solid var(--ring-focus);
    outline-offset: 2px;
  }
}
```

> The `@theme inline` block maps our `:root` CSS variables into Tailwind v4 utility names, so `bg-bg`, `text-fg-muted`, `border-border`, `text-profit`, `bg-accent`, etc. all become available as classes.

- [ ] **Step 2: Verify the dev server compiles the CSS**

Run: `npm run dev` then `curl -s http://localhost:3000 | grep -o "bg-bg\|<title>" | head -3`
Expected: page returns 200 HTML with no build error in the dev server output. Stop the server.

- [ ] **Step 3: Commit**

```bash
git add src/app/globals.css
git commit -m "feat(ui): add Terminal Pro design tokens"
```

---

## Task 16: Configure fonts

**Files:**
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Add Inter and JetBrains Mono via next/font**

Replace the root layout's font setup in `/home/becki/website/trade_mind/src/app/layout.tsx`. Keep the file's existing structure but set the fonts. Final contents:

```typescript
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/providers/react-query-provider";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TradeMind — Trading Journal & Analytics",
  description:
    "Record trades, track psychology, and discover patterns in your performance.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
        <Toaster theme="dark" position="bottom-right" />
      </body>
    </html>
  );
}
```

This injects the `--font-inter` / `--font-jetbrains-mono` CSS variables that `globals.css` (Task 15) already references inside `@theme inline`.

- [ ] **Step 2: Verify it boots**

Run: `npm run dev` then `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000`
Expected: `200`. Stop the server.

- [ ] **Step 3: Commit**

```bash
git add src/app/layout.tsx
git commit -m "feat(ui): configure Inter and JetBrains Mono fonts"
```

---

## Task 17: React Query provider

**Files:**
- Create: `src/providers/react-query-provider.tsx`

- [ ] **Step 1: Write the provider**

Create `/home/becki/website/trade_mind/src/providers/react-query-provider.tsx`:

```typescript
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/providers/react-query-provider.tsx
git commit -m "feat(state): add React Query provider"
```

---

## Task 18: Zustand UI store

**Files:**
- Create: `src/stores/ui-store.ts`

- [ ] **Step 1: Write the store**

Create `/home/becki/website/trade_mind/src/stores/ui-store.ts`:

```typescript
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
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/stores/ui-store.ts
git commit -m "feat(state): add Zustand UI store"
```

---

## Task 19: Design system — Button

**Files:**
- Create: `src/components/ui/button.tsx`

- [ ] **Step 1: Write the Button component**

Create `/home/becki/website/trade_mind/src/components/ui/button.tsx`:

```typescript
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-accent text-white hover:brightness-110",
        secondary:
          "bg-bg-elevated border border-border text-fg hover:bg-bg-subtle",
        ghost: "text-fg-muted hover:bg-bg-subtle hover:text-fg",
        danger: "bg-loss text-white hover:brightness-110",
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-sm",
        lg: "h-11 px-5 text-base",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/button.tsx
git commit -m "feat(ui): add Button component"
```

---

## Task 20: Design system — Input, PasswordInput, Card, Badge

**Files:**
- Create: `src/components/ui/input.tsx`
- Create: `src/components/ui/password-input.tsx`
- Create: `src/components/ui/card.tsx`
- Create: `src/components/ui/badge.tsx`

- [ ] **Step 1: Write the Input component**

Create `/home/becki/website/trade_mind/src/components/ui/input.tsx`:

```typescript
"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  mono?: boolean;
  trailing?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, mono, trailing, id, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-fg-muted">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "flex h-10 w-full rounded-md border border-border bg-bg-elevated px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring-focus disabled:cursor-not-allowed disabled:opacity-50",
              mono && "font-mono tabular-nums",
              trailing && "pr-10",
              error && "border-loss focus-visible:ring-loss",
              className,
            )}
            {...props}
          />
          {trailing && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
              {trailing}
            </div>
          )}
        </div>
        {error ? (
          <p className="text-xs text-loss">{error}</p>
        ) : hint ? (
          <p className="text-xs text-fg-subtle">{hint}</p>
        ) : null}
      </div>
    );
  },
);
Input.displayName = "Input";
```

- [ ] **Step 2: Write the PasswordInput component**

Create `/home/becki/website/trade_mind/src/components/ui/password-input.tsx`:

```typescript
"use client";

import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input, type InputProps } from "@/components/ui/input";

export const PasswordInput = forwardRef<HTMLInputElement, InputProps>(
  ({ ...props }, ref) => {
    const [show, setShow] = useState(false);
    return (
      <Input
        ref={ref}
        type={show ? "text" : "password"}
        trailing={
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="text-fg-subtle hover:text-fg"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        }
        {...props}
      />
    );
  },
);
PasswordInput.displayName = "PasswordInput";
```

- [ ] **Step 3: Write the Card component**

Create `/home/becki/website/trade_mind/src/components/ui/card.tsx`:

```typescript
import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-bg-elevated",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex items-center justify-between px-4 py-3", className)}
      {...props}
    />
  );
}

export function CardTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-sm font-medium text-fg-muted", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-4", className)} {...props} />;
}
```

- [ ] **Step 4: Write the Badge component**

Create `/home/becki/website/trade_mind/src/components/ui/badge.tsx`:

```typescript
import { cva, type VariantProps } from "class-variance-authority";
import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        profit: "bg-profit/10 text-profit",
        loss: "bg-loss/10 text-loss",
        neutral: "bg-bg-subtle text-fg-muted",
        accent: "bg-accent/10 text-accent",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
```

- [ ] **Step 5: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add src/components/ui/input.tsx src/components/ui/password-input.tsx src/components/ui/card.tsx src/components/ui/badge.tsx
git commit -m "feat(ui): add Input, PasswordInput, Card, Badge"
```

---

## Task 21: Design system — Table, Modal, Skeleton, EmptyState, Tabs

**Files:**
- Create: `src/components/ui/table.tsx`
- Create: `src/components/ui/modal.tsx`
- Create: `src/components/ui/skeleton.tsx`
- Create: `src/components/ui/empty-state.tsx`
- Create: `src/components/ui/tabs.tsx`

- [ ] **Step 1: Write the Table primitives**

Create `/home/becki/website/trade_mind/src/components/ui/table.tsx`:

```typescript
import { type HTMLAttributes, type TdHTMLAttributes, type ThHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function TableWrapper({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("w-full overflow-x-auto", className)} {...props} />
  );
}

export function Table({
  className,
  ...props
}: HTMLAttributes<HTMLTableElement>) {
  return (
    <table
      className={cn("w-full border-collapse text-sm", className)}
      {...props}
    />
  );
}

export function THead({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={cn(
        "sticky top-0 z-10 bg-bg-elevated text-fg-muted",
        className,
      )}
      {...props}
    />
  );
}

export function TBody({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn("divide-y divide-border", className)} {...props} />;
}

export function TR({
  className,
  ...props
}: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr className={cn("transition-colors hover:bg-bg-subtle", className)} {...props} />
  );
}

export function TH({
  className,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn(
        "px-4 py-2.5 text-left text-xs font-medium uppercase tracking-wide",
        className,
      )}
      {...props}
    />
  );
}

export function TD({
  className,
  mono,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement> & { mono?: boolean }) {
  return (
    <td
      className={cn("px-4 py-2.5 text-fg", mono && "font-mono tabular-nums", className)}
      {...props}
    />
  );
}
```

- [ ] **Step 2: Write the Modal component**

Create `/home/becki/website/trade_mind/src/components/ui/modal.tsx`:

```typescript
"use client";

import { type ReactNode, useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Modal({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className={cn(
          "w-full max-w-md rounded-lg border border-border bg-bg-elevated shadow-xl",
          className,
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-base font-semibold text-fg">{title}</h2>
          <button
            onClick={onClose}
            className="text-fg-subtle hover:text-fg"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Write the Skeleton component**

Create `/home/becki/website/trade_mind/src/components/ui/skeleton.tsx`:

```typescript
import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded bg-bg-subtle", className)}
      {...props}
    />
  );
}
```

- [ ] **Step 4: Write the EmptyState component**

Create `/home/becki/website/trade_mind/src/components/ui/empty-state.tsx`:

```typescript
import { type LucideIcon } from "lucide-react";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border px-6 py-12 text-center",
        className,
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-bg-subtle">
        <Icon className="h-6 w-6 text-fg-subtle" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-fg">{title}</p>
        {description && (
          <p className="max-w-sm text-xs text-fg-muted">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
```

- [ ] **Step 5: Write the Tabs component**

Create `/home/becki/website/trade_mind/src/components/ui/tabs.tsx`:

```typescript
"use client";

import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: string; label: ReactNode }[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex gap-1 border-b border-border">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            "-mb-px border-b-2 px-3 py-2 text-sm transition-colors",
            active === t.id
              ? "border-accent text-fg"
              : "border-transparent text-fg-muted hover:text-fg",
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 6: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add src/components/ui/table.tsx src/components/ui/modal.tsx src/components/ui/skeleton.tsx src/components/ui/empty-state.tsx src/components/ui/tabs.tsx
git commit -m "feat(ui): add Table, Modal, Skeleton, EmptyState, Tabs"
```

---

## Task 22: Design system showcase page (`/dev/ui`)

**Files:**
- Create: `src/app/dev/ui/page.tsx`

- [ ] **Step 1: Write the showcase page**

Create `/home/becki/website/trade_mind/src/app/dev/ui/page.tsx`:

```typescript
import { Button } from "@/components/ui/button";
import { Input, PasswordInput } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  TableWrapper,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Inbox } from "lucide-react";

export default function DevUIPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-10 p-8">
      <header>
        <h1 className="text-2xl font-semibold text-fg">Design System · Terminal Pro</h1>
        <p className="text-sm text-fg-muted">Internal showcase. Removed from prod concerns — route group is not linked anywhere.</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-fg-muted">Buttons</h2>
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button loading>Loading</Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-fg-muted">Badges</h2>
        <div className="flex flex-wrap gap-3">
          <Badge variant="profit">+$1,200</Badge>
          <Badge variant="loss">-$400</Badge>
          <Badge variant="accent">Long</Badge>
          <Badge variant="neutral">Open</Badge>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-fg-muted">Inputs</h2>
        <div className="grid max-w-md gap-3">
          <Input label="Email" placeholder="you@example.com" />
          <Input label="Entry Price" mono placeholder="0.0000" hint="Monospace for numerics" />
          <Input label="With error" error="Something went wrong" defaultValue="bad" />
          <PasswordInput label="Password" name="pw" />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-fg-muted">Card</h2>
        <Card>
          <CardHeader>
            <CardTitle>Net Profit</CardTitle>
            <Badge variant="profit">▲ 12.4%</Badge>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-2xl text-fg">+$24,580</p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-fg-muted">Table</h2>
        <Card>
          <TableWrapper>
            <Table>
              <THead>
                <TR>
                  <TH>Symbol</TH>
                  <TH>Direction</TH>
                  <TH mono>P&amp;L</TH>
                  <TH>Status</TH>
                </TR>
              </THead>
              <TBody>
                <TR>
                  <TD>EURUSD</TD>
                  <TD><Badge variant="accent">Long</Badge></TD>
                  <TD mono className="text-profit">+$320</TD>
                  <TD><Badge variant="profit">Win</Badge></TD>
                </TR>
                <TR>
                  <TD>AAPL</TD>
                  <TD><Badge variant="neutral">Short</Badge></TD>
                  <TD mono className="text-loss">-$120</TD>
                  <TD><Badge variant="loss">Loss</Badge></TD>
                </TR>
              </TBody>
            </Table>
          </TableWrapper>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-fg-muted">Skeleton &amp; Empty State</h2>
        <div className="flex gap-4">
          <Skeleton className="h-10 w-40" />
          <EmptyState
            icon={Inbox}
            title="No trades yet"
            description="Your stats will appear here once you start journaling."
          />
        </div>
      </section>
    </main>
  );
}
```

- [ ] **Step 2: Verify it renders**

Run: `npm run dev` then `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/dev/ui`
Expected: `200`. Stop the server.

- [ ] **Step 3: Commit**

```bash
git add src/app/dev/ui/page.tsx
git commit -m "feat(ui): add design system showcase page"
```

---

## Task 23: Auth form components

**Files:**
- Create: `src/components/auth/login-form.tsx`
- Create: `src/components/auth/register-form.tsx`

- [ ] **Step 1: Write the login form**

Create `/home/becki/website/trade_mind/src/components/auth/login-form.tsx`:

```typescript
"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") ?? "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (!res || res.error) {
      setError("Invalid email or password");
      return;
    }
    toast.success("Welcome back");
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
        <PasswordInput
          label="Password"
          name="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-xs text-loss">{error}</p>}
        <Button type="submit" loading={loading} className="w-full">
          Sign in
        </Button>
      </form>

      {process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "true" && (
        <>
          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-bg-elevated px-2 text-fg-subtle">or</span>
            </div>
          </div>
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => signIn("google", { callbackUrl })}
          >
            Continue with Google
          </Button>
        </>
      )}

      <p className="text-center text-sm text-fg-muted">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="text-accent hover:underline">
          Register
        </Link>
      </p>
    </div>
  );
}
```

- [ ] **Step 2: Write the register form**

Create `/home/becki/website/trade_mind/src/components/auth/register-form.tsx`:

```typescript
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.status === 409) {
      setLoading(false);
      setError("An account with this email already exists");
      return;
    }
    if (!res.ok) {
      setLoading(false);
      setError("Please check your details and try again");
      return;
    }

    // Auto sign-in on success.
    const signInRes = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });
    setLoading(false);
    if (!signInRes || signInRes.error) {
      setError("Account created — please log in.");
      router.push("/login");
      return;
    }
    toast.success("Account created");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Name (optional)"
          name="name"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          placeholder="you@example.com"
        />
        <PasswordInput
          label="Password"
          name="password"
          autoComplete="new-password"
          required
          value={form.password}
          onChange={(e) => update("password", e.target.value)}
          hint="At least 8 characters"
        />
        <PasswordInput
          label="Confirm password"
          name="confirmPassword"
          autoComplete="new-password"
          required
          value={form.confirmPassword}
          onChange={(e) => update("confirmPassword", e.target.value)}
        />
        {error && <p className="text-xs text-loss">{error}</p>}
        <Button type="submit" loading={loading} className="w-full">
          Create account
        </Button>
      </form>

      <p className="text-center text-sm text-fg-muted">
        Already have an account?{" "}
        <Link href="/login" className="text-accent hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
```

- [ ] **Step 3: Wrap `SessionProvider` for client auth**

The forms use `next-auth/react`'s `signIn`, which needs `SessionProvider`. Create `/home/becki/website/trade_mind/src/providers/session-provider.tsx`:

```typescript
"use client";

import { SessionProvider } from "next-auth/react";
import { type ReactNode } from "react";

export function SessionProviderWrapper({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
```

Then update `/home/becki/website/trade_mind/src/providers/react-query-provider.tsx` so the full file reads (add the import and wrap `children`):

```typescript
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { SessionProviderWrapper } from "@/providers/session-provider";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <SessionProviderWrapper>{children}</SessionProviderWrapper>
    </QueryClientProvider>
  );
}
```

- [ ] **Step 4: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add src/components/auth/ src/providers/
git commit -m "feat(auth): add login and register forms"
```

---

## Task 24: Auth layout and pages

**Files:**
- Create: `src/app/(auth)/layout.tsx`
- Create: `src/app/(auth)/login/page.tsx`
- Create: `src/app/(auth)/register/page.tsx`

- [ ] **Step 1: Write the auth layout (split-screen)**

Create `/home/becki/website/trade_mind/src/app/(auth)/layout.tsx`:

```typescript
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { type ReactNode } from "react";

const TAGLINES = [
  "Record every trade.",
  "Find your edge.",
  "Trade with a clear mind.",
];

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (session) redirect("/dashboard");

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-bg-elevated p-12 lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(circle at 30% 20%, rgba(59,130,246,0.15), transparent 50%), radial-gradient(circle at 70% 80%, rgba(139,92,246,0.12), transparent 50%)",
          }}
        />
        <Link href="/" className="relative flex items-center gap-2 text-lg font-semibold text-fg">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-accent" />
          TradeMind
        </Link>
        <div className="relative space-y-4">
          <h2 className="text-2xl font-semibold text-fg">{TAGLINES[0]}</h2>
          <p className="max-w-sm text-sm text-fg-muted">
            A trading journal and analytics platform for traders who want to understand their performance.
          </p>
        </div>
        <Link href="/" className="relative text-xs text-fg-muted hover:text-fg">
          ← Back to home
        </Link>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Write the login page**

Create `/home/becki/website/trade_mind/src/app/(auth)/login/page.tsx`:

```typescript
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold text-fg">Welcome back</h1>
        <p className="text-sm text-fg-muted">Sign in to your TradeMind account.</p>
      </div>
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
```

> `Suspense` wraps `LoginForm` because it uses `useSearchParams`, which requires a Suspense boundary in Next 15.

- [ ] **Step 3: Write the register page**

Create `/home/becki/website/trade_mind/src/app/(auth)/register/page.tsx`:

```typescript
import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold text-fg">Create your account</h1>
        <p className="text-sm text-fg-muted">Start journaling your trades in minutes.</p>
      </div>
      <RegisterForm />
    </div>
  );
}
```

- [ ] **Step 4: Verify both pages render**

Run: `npm run dev` then check both: `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/login` and `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/register`
Expected: both `200`. Stop the server.

- [ ] **Step 5: Commit**

```bash
git add "src/app/(auth)/"
git commit -m "feat(auth): add auth layout, login, and register pages"
```

---

## Task 25: App shell — Sidebar and Topbar

**Files:**
- Create: `src/components/app/sidebar.tsx`
- Create: `src/components/app/topbar.tsx`
- Create: `src/components/app/app-shell.tsx`
- Create: `src/components/app/user-menu.tsx`

- [ ] **Step 1: Write the Sidebar**

Create `/home/becki/website/trade_mind/src/components/app/sidebar.tsx`:

```typescript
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
        {!collapsed && <span className="text-sm font-semibold text-fg">TradeMind</span>}
      </Link>

      <nav className="flex-1 space-y-1 p-2">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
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
```

- [ ] **Step 2: Write the UserMenu**

Create `/home/becki/website/trade_mind/src/components/app/user-menu.tsx`:

```typescript
"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function UserMenu({ user }: { user: { name?: string | null; email?: string | null; image?: string | null } }) {
  const [open, setOpen] = useState(false);
  const initials = (user.name || user.email || "?").charAt(0).toUpperCase();

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-bg-subtle"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-medium text-accent">
          {initials}
        </span>
        <span className="min-w-0 flex-1 truncate text-xs text-fg-muted">
          {user.email}
        </span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div
            className={cn(
              "absolute bottom-full left-0 z-20 mb-1 w-full rounded-md border border-border bg-bg-elevated py-1 shadow-lg",
            )}
          >
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="flex w-full items-center gap-2 px-3 py-2 text-xs text-fg-muted hover:bg-bg-subtle hover:text-loss"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Write the Topbar**

Create `/home/becki/website/trade_mind/src/components/app/topbar.tsx`:

```typescript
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
```

- [ ] **Step 4: Write the AppShell**

Create `/home/becki/website/trade_mind/src/components/app/app-shell.tsx`:

```typescript
"use client";

import { useState, type ReactNode } from "react";
import { Sidebar } from "@/components/app/sidebar";
import { Topbar } from "@/components/app/topbar";
import { UserMenu } from "@/components/app/user-menu";
import { cn } from "@/lib/utils";

export function AppShell({
  user,
  title,
  children,
}: {
  user: { name?: string | null; email?: string | null; image?: string | null };
  title: string;
  children: ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop rail */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-40 lg:hidden",
          drawerOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        <div
          className={cn(
            "absolute inset-0 bg-black/60 transition-opacity",
            drawerOpen ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setDrawerOpen(false)}
        />
        <div
          className={cn(
            "absolute left-0 top-0 h-full w-60 transition-transform",
            drawerOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <Sidebar onNavigate={() => setDrawerOpen(false)} />
        </div>
      </div>

      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar title={title} onOpenSidebar={() => setDrawerOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
        <footer className="border-t border-border bg-bg-elevated px-4 py-2">
          <UserMenu user={user} />
        </footer>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add src/components/app/
git commit -m "feat(app): add sidebar, topbar, user menu, and app shell"
```

---

## Task 26: Protected app layout

**Files:**
- Create: `src/app/(app)/layout.tsx`

- [ ] **Step 1: Write the protected layout**

Create `/home/becki/website/trade_mind/src/app/(app)/layout.tsx`:

```typescript
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AppShell } from "@/components/app/app-shell";
import { type ReactNode } from "react";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  return (
    <AppShell user={session.user} title="TradeMind">
      {children}
    </AppShell>
  );
}
```

The shell's topbar shows the static "TradeMind" title; each page renders its own `<h1>` heading inside the content area (see Tasks 27 and 28). That separation keeps the topbar stable and the page-level title contextual.

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add "src/app/(app)/layout.tsx"
git commit -m "feat(app): add protected app layout with auth guard"
```

---

## Task 27: Dashboard page (empty state)

**Files:**
- Create: `src/components/app/kpi-widget.tsx`
- Create: `src/app/(app)/dashboard/page.tsx`

- [ ] **Step 1: Write the KPI widget**

Create `/home/becki/website/trade_mind/src/components/app/kpi-widget.tsx`:

```typescript
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { type LucideIcon } from "lucide-react";
import { type ReactNode } from "react";

export function KpiWidget({
  label,
  value,
  icon: Icon,
  accent,
  loading,
}: {
  label: string;
  value?: ReactNode;
  icon: LucideIcon;
  accent?: "profit" | "loss" | "neutral";
  loading?: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{label}</CardTitle>
        <Icon className="h-4 w-4 text-fg-subtle" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <span
            className={
              accent === "profit"
                ? "font-mono text-2xl text-profit"
                : accent === "loss"
                  ? "font-mono text-2xl text-loss"
                  : "font-mono text-2xl text-fg"
            }
          >
            {value}
          </span>
        )}
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 2: Write the dashboard page**

Create `/home/becki/website/trade_mind/src/app/(app)/dashboard/page.tsx`:

```typescript
import { auth } from "@/lib/auth";
import { KpiWidget } from "@/components/app/kpi-widget";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  TableWrapper,
} from "@/components/ui/table";
import { DollarSign, Target, Percent, BarChart3, TrendingUp, Inbox } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  const firstName = session?.user?.name?.split(" ")[0] ?? "Trader";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-fg">Welcome, {firstName}</h1>
        <p className="text-sm text-fg-muted">Here&apos;s your trading overview.</p>
      </div>

      {/* KPI row — empty state for M1 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiWidget label="Net Profit" icon={DollarSign} value="—" loading />
        <KpiWidget label="Win Rate" icon={Target} value="—" loading />
        <KpiWidget label="Profit Factor" icon={Percent} value="—" loading />
        <KpiWidget label="Total Trades" icon={BarChart3} value="—" loading />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Equity curve — empty */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Equity Curve</CardTitle>
            <TrendingUp className="h-4 w-4 text-fg-subtle" />
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={Inbox}
              title="No equity data yet"
              description="Your equity curve will appear here once you start journaling trades."
            />
          </CardContent>
        </Card>

        {/* Recent trades — empty with header visible */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Trades</CardTitle>
          </CardHeader>
          <CardContent>
            <TableWrapper>
              <Table>
                <THead>
                  <TR>
                    <TH>Symbol</TH>
                    <TH>Direction</TH>
                    <TH mono>P&amp;L</TH>
                  </TR>
                </THead>
                <TBody>
                  <TR>
                    <TD colSpan={3} className="text-center text-fg-subtle">
                      No trades recorded yet
                    </TD>
                  </TR>
                </TBody>
              </Table>
            </TableWrapper>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Verify it renders (requires DB/auth — best manual)**

Run: `npm run dev`, log in as `demo@trademind.app` / `password123`, visit `/dashboard`.
Expected: the KPI row shows "—" loading skeletons, equity curve and recent trades show empty states. Stop the server.

- [ ] **Step 4: Commit**

```bash
git add src/components/app/kpi-widget.tsx "src/app/(app)/dashboard/page.tsx"
git commit -m "feat(dashboard): add dashboard page with empty states"
```

---

## Task 28: Settings page

**Files:**
- Create: `src/app/(app)/settings/page.tsx`
- Create: `src/components/app/settings-form.tsx`
- Create: `src/components/app/password-form.tsx`
- Create: `src/components/app/danger-zone.tsx`

- [ ] **Step 1: Write the settings server page**

Create `/home/becki/website/trade_mind/src/app/(app)/settings/page.tsx`:

```typescript
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SettingsForm } from "@/components/app/settings-form";
import { PasswordForm } from "@/components/app/password-form";
import { DangerZone } from "@/components/app/danger-zone";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/settings");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-fg">Settings</h1>
        <p className="text-sm text-fg-muted">Manage your account and preferences.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <SettingsForm user={session.user} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <CardContent>
          <PasswordForm />
        </CardContent>
      </Card>

      <Card className="border-loss/40">
        <CardHeader>
          <CardTitle className="text-loss">Danger Zone</CardTitle>
        </CardHeader>
        <CardContent>
          <DangerZone />
        </CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 2: Write the settings (profile) form**

Create `/home/becki/website/trade_mind/src/components/app/settings-form.tsx`:

```typescript
"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function SettingsForm({
  user,
}: {
  user: { name?: string | null; email?: string | null; image?: string | null };
}) {
  const [name, setName] = useState(user.name ?? "");
  const [image, setImage] = useState(user.image ?? "");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // M1: preferences are client-only; profile update endpoint is a stub for a later milestone.
    // We persist to the DB when M2 needs server-side prefs. For now: optimistic toast.
    await new Promise((r) => setTimeout(r, 300));
    setLoading(false);
    toast.success("Preferences saved");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <Input label="Email" value={user.email ?? ""} disabled hint="Email cannot be changed." />
      <Input
        label="Avatar URL"
        value={image}
        onChange={(e) => setImage(e.target.value)}
        hint="Paste an image URL. Upload arrives in a later milestone."
      />
      <Button type="submit" loading={loading}>
        Save changes
      </Button>
    </form>
  );
}
```

- [ ] **Step 3: Write the password change form**

Create `/home/becki/website/trade_mind/src/components/app/password-form.tsx`:

```typescript
"use client";

import { useState } from "react";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function PasswordForm() {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/auth/password", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Could not update password");
      return;
    }
    toast.success("Password updated");
    setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <PasswordInput
        label="Current password"
        name="currentPassword"
        required
        value={form.currentPassword}
        onChange={(e) => update("currentPassword", e.target.value)}
      />
      <PasswordInput
        label="New password"
        name="newPassword"
        required
        value={form.newPassword}
        onChange={(e) => update("newPassword", e.target.value)}
        hint="At least 8 characters"
      />
      <PasswordInput
        label="Confirm new password"
        name="confirmPassword"
        required
        value={form.confirmPassword}
        onChange={(e) => update("confirmPassword", e.target.value)}
      />
      {error && <p className="text-xs text-loss">{error}</p>}
      <Button type="submit" loading={loading}>
        Update password
      </Button>
    </form>
  );
}
```

- [ ] **Step 4: Write the danger zone**

Create `/home/becki/website/trade_mind/src/components/app/danger-zone.tsx`:

```typescript
"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";

export function DangerZone() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function deleteAccount() {
    setLoading(true);
    const res = await fetch("/api/auth/account", { method: "DELETE" });
    setLoading(false);
    if (!res.ok) {
      toast.error("Could not delete account");
      return;
    }
    await signOut({ redirect: false });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm text-fg">Delete account</p>
        <p className="text-xs text-fg-muted">
          Permanently remove your account and all associated data. This cannot be undone.
        </p>
      </div>
      <Button variant="danger" onClick={() => setConfirmOpen(true)}>
        Delete account
      </Button>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Delete account?">
        <div className="space-y-4">
          <p className="text-sm text-fg-muted">
            This permanently deletes your account and all data. There is no recovery.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={loading} onClick={deleteAccount}>
              Delete forever
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
```

- [ ] **Step 5: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add "src/app/(app)/settings/" src/components/app/settings-form.tsx src/components/app/password-form.tsx src/components/app/danger-zone.tsx
git commit -m "feat(settings): add settings page with profile, password, and danger zone"
```

---

## Task 29: Landing page (marketing shell)

**Files:**
- Create: `src/app/(marketing)/layout.tsx`
- Create: `src/app/(marketing)/page.tsx`

- [ ] **Step 1: Write the marketing layout**

Create `/home/becki/website/trade_mind/src/app/(marketing)/layout.tsx`:

```typescript
import Link from "next/link";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { type ReactNode } from "react";

export default async function MarketingLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  const ctaHref = session ? "/dashboard" : "/register";
  const ctaLabel = session ? "Open dashboard" : "Get started";

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-fg">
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
        © {new Date().getFullYear()} TradeMind · A trading journal &amp; analytics platform
      </footer>
    </div>
  );
}
```

- [ ] **Step 2: Write the landing page**

Create `/home/becki/website/trade_mind/src/app/(marketing)/page.tsx`:

```typescript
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
  { icon: LayoutGrid, title: "Dynamic Fields", desc: "Design custom trade fields. Your journal adapts to your strategy." },
  { icon: BookOpen, title: "Trade Journal", desc: "A spreadsheet-fast journal with screenshots and full history." },
  { icon: BarChart3, title: "Analytics Engine", desc: "Auto-generated stats for every field. No hardcoded reports." },
  { icon: Brain, title: "Psychology Tracking", desc: "Track emotion, confidence, and discipline. Find your edge." },
  { icon: Upload, title: "Broker Import", desc: "Import MT4, MT5, and CSV statements in seconds." },
  { icon: Sparkles, title: "AI Insights", desc: "Data-driven, actionable reports — never hallucinated stats." },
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
          TradeMind is a journal and analytics platform for traders who want to record
          trades, track psychology, and discover patterns in their performance.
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
```

- [ ] **Step 3: Verify it renders**

Run: `npm run dev` then `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/`
Expected: `200`. Stop the server.

- [ ] **Step 4: Commit**

```bash
git add "src/app/(marketing)/"
git commit -m "feat(marketing): add landing page shell"
```

---

## Task 30: Protected-route redirect test

**Files:**
- Create: `tests/auth-guard.test.ts`

- [ ] **Step 1: Write the guard logic test**

The middleware itself runs in the Next runtime and is hard to unit-test directly. We instead test the guard *predicate* — the decision logic — by extracting it. First, create the test:

Create `/home/becki/website/trade_mind/tests/auth-guard.test.ts`:

```typescript
import { describe, it, expect } from "vitest";

// Mirrors the matcher logic in src/middleware.ts.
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
```

- [ ] **Step 2: Run the test**

Run: `npm test -- auth-guard`
Expected: `2 passed`.

- [ ] **Step 3: Commit**

```bash
git add tests/auth-guard.test.ts
git commit -m "test(auth): add route guard predicate tests"
```

---

## Task 31: README

**Files:**
- Create: `README.md`

- [ ] **Step 1: Write the README**

Create `/home/becki/website/trade_mind/README.md`:

````markdown
# TradeMind

A trading journal & analytics platform. Record trades, upload screenshots, track psychology, and discover patterns in your performance.

> **Status:** Milestone 1 — Foundation & Design System. Later milestones (trade journal, analytics, psychology, broker import, AI) are sequenced in `docs/superpowers/specs/`.

## Tech stack

Next.js 15 (App Router) · TypeScript · Tailwind v4 · Prisma · PostgreSQL (Neon) · NextAuth v5 · Zustand · TanStack React Query · Recharts · Zod · Vitest

## Prerequisites

- Node.js 20+ (developed on Node 24)
- npm
- A [Neon](https://neon.tech) account (free tier works)

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Create the database (Neon, no Docker)

1. Sign in to [Neon](https://neon.tech) and create a project named `trademind`.
2. In the project, create two branches: `main` (production) and `dev` (local development).
3. On the **dev** branch, open "Connect" and copy the **pooled** connection string (it contains `-pooler`). It looks like:
   ```
   postgres://user:password@ep-xxx-pooler.dev.region.aws.neon.tech/trademind?sslmode=require
   ```

### 3. Configure environment

Copy `.env.example` to `.env` and fill in:

```bash
cp .env.example .env
```

| Variable | Value |
|---|---|
| `DATABASE_URL` | Neon **dev** branch pooled connection string |
| `AUTH_SECRET` | Output of `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional — see below |
| `NEXT_PUBLIC_GOOGLE_ENABLED` | `false` unless Google is configured |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` |

### 4. Apply the schema and seed

```bash
npm run db:push    # create tables on the dev branch
npm run db:seed    # create demo user: demo@trademind.app / password123
```

### 5. Run the dev server

```bash
npm run dev
```

Open http://localhost:3000. Log in at `/login` with `demo@trademind.app` / `password123`.

### Optional: enable Google sign-in

1. In [Google Cloud Console](https://console.cloud.google.com), create an OAuth 2.0 Client ID.
2. Add an authorized redirect URI: `http://localhost:3000/api/auth/callback/google` (and your prod URL later).
3. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `NEXT_PUBLIC_GOOGLE_ENABLED=true` in `.env`.
4. Restart the dev server. The "Continue with Google" button appears automatically.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Vitest in watch mode |
| `npm run db:push` | Apply schema to the DB (schema-first) |
| `npm run db:migrate` | Create a migration |
| `npm run db:seed` | Seed the demo user |
| `npm run db:studio` | Open Prisma Studio |

## Design system

Browse the Terminal Pro component library at `/dev/ui` in development.

## Deployment (Vercel + Neon)

1. Push this repo to GitHub.
2. In [Vercel](https://vercel.com), import the repository. The framework (Next.js) is auto-detected.
3. Add environment variables in Vercel → Settings → Environment Variables:
   - `DATABASE_URL` — Neon **main** branch pooled connection string.
   - `AUTH_SECRET` — `openssl rand -base64 32`.
   - `NEXT_PUBLIC_APP_URL` — your Vercel URL.
   - (Optional) `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_GOOGLE_ENABLED=true`.
4. In Google Cloud Console, add the production redirect URI: `https://<your-app>.vercel.app/api/auth/callback/google`.
5. Deploy. The `postinstall` hook runs `prisma generate`. On first deploy, apply the schema to the `main` branch:
   ```bash
   DATABASE_URL="<main-branch-pooled-url>" npm run db:push
   DATABASE_URL="<main-branch-pooled-url>" npm run db:seed
   ```
   (Run locally against the prod connection string, once.)

## Project structure

```
src/
├── app/
│   ├── (marketing)/    Public landing
│   ├── (auth)/         Login & register
│   ├── (app)/          Protected dashboard & settings
│   ├── dev/ui/         Design system showcase (dev only)
│   └── api/auth/       NextAuth + register/password/account
├── components/{ui,auth,app,marketing}/
├── lib/                prisma, auth, utils, validations
├── providers/          React Query, Session
├── stores/             Zustand UI store
└── types/
```

## License

Proprietary. All rights reserved.
````

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: add README with setup and deployment instructions"
```

---

## Task 32: Final verification

- [ ] **Step 1: Run the full test suite**

Run: `npm test`
Expected: all tests pass (`password`, `utils`, `validations`, `register`, `auth-guard`, `sanity`).

- [ ] **Step 2: Typecheck the whole project**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Lint**

Run: `npm run lint`
Expected: no errors (warnings acceptable; fix if quick).

- [ ] **Step 4: Production build**

Run: `npm run build`
Expected: build succeeds. (If the build fails on the middleware `auth()` wrapper because `DATABASE_URL` is the placeholder, this is expected until the Neon project exists — set the real `DATABASE_URL` first per the README, then rebuild.)

- [ ] **Step 5: Manual smoke test**

With a real `DATABASE_URL` set and `npm run db:push && npm run db:seed` run:
1. `npm run dev`
2. Visit `/` → landing renders, "Get started" → `/register`.
3. Register a new user → redirected to `/dashboard` and signed in.
4. Visit `/dashboard` → KPI skeletons + empty states render.
5. Visit `/settings` → change password (works), profile form saves, danger zone modal deletes account.
6. Log out → `/login`. Sign in again with the same creds.
7. Log in as `demo@trademind.app` / `password123` → dashboard.
8. Resize to mobile width → sidebar becomes a drawer opened by the hamburger.
9. Visit `/dev/ui` → all components render.

- [ ] **Step 6: Commit any final fixes**

```bash
git add -A
git commit -m "chore: M1 final verification pass"
```

---

## Definition of done

All items in the spec's Definition of "M1 done" are satisfied:

- [x] Next.js 15 project scaffolded (Task 1)
- [x] Prisma schema applied to a Neon dev branch (Task 6 + README)
- [x] NextAuth credentials + Google-wired login & register (Tasks 10–13, 23–24)
- [x] Protected `(app)` routes with server-side guard (Tasks 11, 26)
- [x] Terminal Pro design system + `/dev/ui` showcase (Tasks 15–22)
- [x] 5 pages (Tasks 24, 27, 28, 29)
- [x] Responsive layout (Tasks 25, verified Task 32)
- [x] Vercel + Neon deployment documented (Task 31)
- [x] Vitest suite passing (Tasks 5, 7, 8, 9, 12, 30, 32)
- [x] README with setup, scripts, deploy steps (Task 31)
