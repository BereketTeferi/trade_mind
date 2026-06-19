# TradeMind — Milestone 1: Foundation & Design System

**Status:** Draft (pending user review)
**Date:** 2026-06-19
**Scope:** Phases 1 (Project Foundation) + 2 (Design System) of the 12-phase TradeMind platform.
**Visual direction:** Terminal Pro (deep slate, solid cards, monospace numerics, restrained accents).

---

## 0. Context

TradeMind is a 12-phase trading journal & analytics SaaS. Rather than one giant build, the work is decomposed into 6 milestones, each with its own design → plan → implement cycle. This document covers **M1 only**.

### Roadmap (all 12 phases → 6 milestones)

| Milestone | Phases | Ships |
|---|---|---|
| **M1 — Foundation & Design System** *(this spec)* | 1 + 2 | Next.js scaffold, Prisma+Neon, NextAuth, 5 core pages, full reusable design system |
| M2 — Custom Fields & Trade Journal Core | 3 + 4 + 5 | Dynamic Field Engine, spreadsheet trade journal, screenshots |
| M3 — Analytics & Dashboard | 6 + 7 | Premium dashboard + Dynamic Analytics Engine |
| M4 — Personalization | 8 + 9 | Drag-and-drop dashboard builder + Psychology tracking |
| M5 — Data Ingestion & AI | 10 + 11 | Broker import (MT4/MT5/CSV) + AI Insights |
| M6 — Launch Polish | 12 | Apple/Linear-level landing page |

Each later milestone inherits M1's design system and data primitives. Later milestones are designed only after the prior one ships.

### Key decisions locked during brainstorming

- **Hosting:** Vercel (app) + Neon (Postgres) for production.
- **Database:** Neon for *both* local dev and production — no Docker. A `dev` branch serves local; `main` serves prod. Uses pooled connection strings.
- **Auth providers:** Email/password (fully working now) + Google OAuth wired and env-gated ("Continue with Google" button appears only when `NEXT_PUBLIC_GOOGLE_ENABLED=true` and the Google credentials are present).
- **Visual direction:** Terminal Pro.

---

## 1. Architecture & Project Structure

### Stack

Next.js 15 (App Router, TypeScript, `src/` layout), Prisma + PostgreSQL (Neon, pooled URLs), NextAuth v5 / Auth.js (Credentials + Google), Zustand (client UI state), TanStack React Query (server state), Recharts (charts), Tailwind CSS v4.

### Directory structure

```
trade_mind/
├── src/
│   ├── app/                      # App Router
│   │   ├── (marketing)/          # Public route group — Landing
│   │   │   └── page.tsx
│   │   ├── (auth)/               # Auth route group — owns its own layout
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (app)/                # Protected route group — sidebar shell
│   │   │   ├── layout.tsx        # Auth guard + dashboard chrome
│   │   │   ├── dashboard/page.tsx
│   │   │   └── settings/page.tsx
│   │   ├── dev/ui/page.tsx       # Design system showcase (dev only)
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   └── auth/register/route.ts
│   │   ├── layout.tsx            # Root: <html>, fonts, providers
│   │   └── globals.css           # Tailwind + design tokens
│   ├── components/
│   │   ├── ui/                   # Design system primitives (Button, Input…)
│   │   ├── marketing/            # Landing sections
│   │   ├── auth/                 # Auth forms
│   │   └── app/                  # Dashboard shell, sidebar, widgets
│   ├── lib/
│   │   ├── prisma.ts             # Prisma client singleton
│   │   ├── auth.ts               # NextAuth config + providers
│   │   ├── utils.ts              # cn() helper, formatters
│   │   └── validations/          # Zod schemas
│   ├── stores/                   # Zustand stores (UI state)
│   ├── providers/                # Client providers (React Query, theme)
│   ├── hooks/                    # useUser, useMounted, etc.
│   └── types/                    # Shared TS types
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── tests/                        # Vitest unit tests
├── .env.example
├── README.md
└── package.json
```

### Route groups

`(marketing)`, `(auth)`, `(app)` are route groups — each gets its own layout without URL prefixes. No shared sidebar on landing/login; full sidebar shell on dashboard/settings.

### Data fetching & state boundaries

- **React Query** for dashboard's server state (the pattern that scales into later milestones' trade fetching/analytics).
- **Server Components + NextAuth `auth()` helper** for initial protected-route guard.
- REST Route Handlers + Zod validation suffice for M1's modest API surface (registration, password change, account delete). No tRPC.
- **Zustand** = ephemeral client UI only (sidebar collapse, theme toggle, modal open-state, client-side preferences). We never duplicate user/trade data into Zustand.
- **React Query** = anything from the DB.

---

## 2. Data Model & Prisma

M1 only needs models that later milestones extend. Schema is kept lean but shaped for growth. `schema.prisma` uses the PostgreSQL provider.

### Models

```prisma
// ── Auth & Users ────────────────────────────────────────────
model User {
  id             String    @id @default(cuid())
  email          String    @unique
  name           String?
  hashedPassword String?   // null for OAuth-only accounts
  image          String?
  emailVerified  DateTime? // NextAuth email-verification flow
  provider       String?   // "credentials" | "google"
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  accounts       Account[]
  sessions       Session[]
  // Forward references for future milestones (added when needed):
  // trades, customFields, dashboards — NOT created in M1
}

model Account {
  // NextAuth OAuth adapter table (Google)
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
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}
```

### Decisions

1. **NextAuth "minimal" — JWT session strategy, no DB adapter in M1.** Stateless, serverless-friendly on Vercel. The `Account`/`Session`/`VerificationToken` tables exist for forward compatibility — they are *defined* in the schema but not actively used by NextAuth in M1 (no adapter configured). Consequence for Google login: it is fully functional once the env vars are set, but because no adapter writes to the DB, the OAuth account is not *persisted to the `Account` table* in M1 — re-login still works seamlessly via the JWT. Full account-linking persistence lands if/when we add the Prisma adapter in a later milestone (no schema change needed then, since the tables already exist). DB sessions can likewise be switched on later without a schema change.
2. **`hashedPassword` nullable** — Google-only users have `null`; credentials users have a bcrypt hash. One model, two flows.
3. **No `Trade`, `CustomField`, etc. in M1.** Added later via normal migration. Comments in `User` mark where those relations will attach.
4. **CUIDs for IDs** — collision-safe, URL-safe, no integer enumeration.
5. **All cascade deletes point toward `User`** — deleting a user removes their auth data; no orphaned rows.

### Registration flow

form → Zod-validated Route Handler `/api/auth/register` → bcrypt hash → `user.create()` → programmatic NextAuth `signIn("credentials")` → redirect to `/dashboard`.

### Seed

`prisma/seed.ts` creates one demo user (`demo@trademind.app` / `password123`) so login works immediately after `prisma db push`. No demo trades in M1 (those land in M2) — the Dashboard shows a proper empty state instead.

---

## 3. Authentication

NextAuth v5 (Auth.js) with two providers, env-gated so the app boots fine with just credentials configured.

### Provider logic (`src/lib/auth.ts`)

```typescript
providers: [
  Credentials({
    credentials: { email: {}, password: {} },
    authorize: async (creds) => {
      // 1. Validate with Zod
      // 2. Lookup user by email
      // 3. If !user.hashedPassword → return null (OAuth-only account)
      // 4. bcrypt.compare
      // 5. Return user object (no password) or null
    },
  }),
  // Google only loads if env vars exist — no crash if missing
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? [Google({ /* callback */ })]
    : []),
],
```

### Session

JWT strategy. The JWT carries `{ id, email, name, image }`. A `session({ session, token })` callback merges `token.sub` → `session.user.id` so the client always knows the user ID.

### Google provider

UI shows "Continue with Google" **only if** `NEXT_PUBLIC_GOOGLE_ENABLED=true`. Until then the button is absent — not broken. The code is Google-ready now; activation is a `.env` flip + Google Cloud Console setup, zero code change.

### Pages & flows

| Route | Behavior |
|---|---|
| `/register` | Email + password (+ confirm). Zod-validated. On success → auto-sign-in → `/dashboard`. |
| `/login` | Email + password, **or** "Continue with Google". Redirects to `?callbackUrl` or `/dashboard`. |
| `/dashboard`, `/settings` | Server-side guard via `auth()` in the `(app)` layout. Unauthenticated → redirect `/login?callbackUrl=…`. |
| `(marketing)/` landing | Public. "Get Started" CTA → `/register` (or `/dashboard` if already authed). |

### Password hashing

`bcryptjs` (pure JS, no native build step — important for Vercel serverless deploys).

### Validation (Zod)

- Register: email format, password ≥ 8 chars, passwords match, email not already in use (async check in the Route Handler).
- Login: email format, password present; auth resolution in `authorize`.

### Route protection pattern

Used in `(app)/layout.tsx`:

```typescript
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AppLayout({ children }) {
  const session = await auth();
  if (!session) redirect("/login?callbackUrl=/dashboard");
  return <AppShell user={session.user}>{children}</AppShell>;
}
```

Public/marketing routes are explicitly *not* protected. NextAuth middleware is configured with a `matcher` that only intercepts `/dashboard`, `/settings`, and `/api/*` (except `/api/auth`), so the landing page is never auth-checked.

### Error states

Login/register forms show inline errors from Zod + a generic "Invalid email or password" for failed auth (never reveal whether the email exists). Rate-limiting is explicitly out of scope for M1 — see Non-Goals.

---

## 4. Design System (Terminal Pro)

Token-driven, Tailwind v4 CSS variables, fully typed components.

### Color tokens (`globals.css`)

```css
:root {
  /* Surfaces — deep slate canvas, solid cards (not glassy) */
  --bg:           #0D1117;   /* page canvas */
  --bg-elevated:  #161B22;   /* card */
  --bg-subtle:    #1C2330;   /* hover / inset */
  --border:       #30363D;   /* default 1px border */
  --border-strong:#484F58;

  /* Text */
  --fg:           #E6EDF3;
  --fg-muted:     #8B949E;
  --fg-subtle:    #6E7681;

  /* Semantic — brighter, data-native */
  --profit:       #00D8A0;   /* green */
  --loss:         #FF4757;   /* red */
  --warning:      #FFA500;   /* amber */
  --info:         #00B8D4;   /* cyan accent */

  /* Brand */
  --accent:       #3B82F6;   /* accent blue (CTAs, links) */
  --accent-purple:#8B5CF6;   /* sparingly — gradients only */

  /* Status rings */
  --ring-focus:   #00B8D4;
}
```

Profit/loss get the brightest values intentionally — they carry the most signal on a trading product. Accents stay restrained. No glow, no neon outside the landing hero.

### Typography

```css
--font-sans: "Inter", system-ui, sans-serif;       /* everything except numerics */
--font-mono: "JetBrains Mono", ui-monospace;       /* prices, P&L, RR — the "trading feel" */

/* Scale (rem) */
--text-xs:   0.75rem   / 1rem      /* labels, captions */
--text-sm:   0.875rem  / 1.25rem   /* body, table cells */
--text-base: 1rem      / 1.5rem    /* default */
--text-lg:   1.125rem  / 1.75rem
--text-xl:   1.25rem   / 1.75rem   /* widget titles */
--text-2xl:  1.5rem    / 2rem      /* section heads */
--text-3xl:  1.875rem  / 2.25rem
--text-stat: 2.25rem   / 2.5rem    /* KPI numbers, mono */
```

Rule: every monetary value, ratio, count, and timestamp renders in `font-mono` — this is the single biggest "trading terminal" cue.

### Component inventory

All live in `src/components/ui/`, typed via a shared `ComponentProps` pattern, documented in a showcase page at `/dev/ui` (dev build only).

| Component | Variants |
|---|---|
| `Button` | `primary` (accent), `secondary` (elevated bg), `ghost`, `danger` (loss); sizes `sm`/`md`/`lg`; loading state |
| `Input` / `PasswordInput` | label, error, hint; mono font option for numeric inputs |
| `Select` / `Dropdown` | native-styled for M1 (replaced by custom combobox in M2 when needed) |
| `Textarea` | — |
| `Card` | base surface; `CardHeader` / `CardTitle` / `CardContent` |
| `Table` | dense rows, mono numerics, sticky header, hover highlight |
| `Modal` / `Dialog` | portal, backdrop blur, ESC + click-out, focus trap |
| `Toast` | `success` / `error` / `info`; auto-dismiss; queue (Sonner) |
| `Spinner` / `Skeleton` | KPI skeleton, table skeleton, chart skeleton |
| `Badge` | `profit` / `loss` / `neutral` / `accent` |
| `Tooltip` | — |
| `Tabs` | underline style |
| `EmptyState` | icon + title + action (used heavily in M1 dashboard) |

### Motion

Framer Motion for mount animations, staggered list reveals, modal/toast transitions. Respect `prefers-reduced-motion`. No decorative motion — only motion that communicates state (a KPI counting up on load, a row fading in).

### `cn()` & variant pattern

Using `clsx` + `tailwind-merge`:

```typescript
// Button example
const button = cva("inline-flex items-center justify-center font-medium rounded-md transition", {
  variants: {
    variant: { primary: "bg-[--accent] text-white hover:brightness-110",
               secondary: "bg-[--bg-elevated] border border-[--border] hover:bg-[--bg-subtle]",
               ghost: "hover:bg-[--bg-subtle]",
               danger: "bg-[--loss] text-white" },
    size: { sm: "h-8 px-3 text-sm", md: "h-10 px-4", lg: "h-11 px-5 text-base" },
  },
});
```

### Iconography & data viz

- **Icons:** `lucide-react` (consistent 1.5 stroke weight), sizes 16/20/24.
- **Recharts** themed to tokens: grid lines `--border`, axis text `--fg-muted`, profit series `--profit`, dashed `<CartesianGrid>` with axis lines hidden for minimal noise.
- Charts reuse a gradient-fill pattern.

### What is NOT in the design system yet

Complex components that later milestones need (data grid, drag-and-drop, combobox, heatmap, radar) are built *when the milestone that needs them ships* — not pre-built against imaginary requirements (YAGNI). The primitives above are the ones M1's five pages concretely require.

---

## 5. Pages & Layouts

### Shared layouts

**(marketing)/layout.tsx** — minimal top nav with logo + "Sign in" / "Get Started" links (latter → `/register`, or `/dashboard` if already authed). Public.

**(auth)/layout.tsx** — split-screen. Left: brand panel (Terminal Pro gradient, a single rotating tagline, "Back to home" link). Right: centered auth card. Both Login and Register render here. If already authed, redirect to `/dashboard`.

**(app)/layout.tsx** — the **protected shell**. Server-side `auth()` guard. Renders:
- **Sidebar** (collapsible, Zustand-persisted state): Logo, nav items (Dashboard, Settings — more added in later milestones), user menu at bottom (avatar, email, sign-out).
- **Topbar**: current page title, mobile hamburger, (later) global search.
- **Mobile:** sidebar becomes a slide-over drawer below `lg` breakpoint.

### Page specs

**1. Landing `/`** *(functional shell, not final polish)*
- Hero: headline, subhead, two CTAs (Get Started → register, "See dashboard" → login as demo).
- Features grid (6 tiles summarizing the eventual platform — fields, journal, analytics, psychology, import, AI).
- Footer.
- Scope note: This is the M1 shell. The world-class Apple/Linear polish from Phase 12 happens in M6, once real screenshots and copy exist. Building the full landing now would be rework.

**2. Login `/login`**
- Card with email + password fields, "Remember me" (extends JWT maxAge), primary "Sign in" button.
- "Continue with Google" (env-gated per Section 3).
- "Don't have an account? Register" link.
- Inline error states. `?callbackUrl` support.

**3. Register `/register`**
- Card with name (optional) + email + password + confirm password.
- Client Zod validation → POST `/api/auth/register` → on success auto sign-in → `/dashboard`.
- "Already have an account? Log in".

**4. Dashboard `/dashboard`** *(M1 = realistic shell + empty state)*
- **KPI row:** 4 skeleton widgets (Net Profit, Win Rate, Profit Factor, Total Trades) — real values arrive in M2/M3. For M1 an authenticated demo shows a polished empty state: "No trades yet — your stats will appear here once you start journaling" + a disabled "Add your first trade" button (becomes real in M2).
- **Equity Curve card:** skeleton/empty-state with note "Equity curve appears after your first trade."
- **Recent Trades table:** empty-state with column headers visible (Symbol, Direction, P&L, Status, Opened) so the layout reads correctly.
- **Server-side:** uses `auth()` for the user; React Query prefetched (`useQuery` with a `trades` key returning `[]`) so the data wiring is real and M2 only swaps the resolver.

**5. Settings `/settings`**
- Tabs: **Profile** (name, avatar URL, email read-only), **Account** (change password), **Preferences** (default timezone, number format — persisted to a future `UserPreferences` model via a `userPrefs` Zustand store for now), **Danger Zone** (sign out, delete account).
- Scope note: Change-password and delete-account are functional in M1 (Route Handlers + Zod). Avatar *upload* is not (no storage yet) — only URL field. Timezone/format preferences are UI-only in M1 (persisted client-side via Zustand), promoted to a DB model when M2 needs them server-side.

### Responsive behavior

| Breakpoint | Sidebar | Topbar | KPI grid | Tables |
|---|---|---|---|---|
| `< sm` (mobile) | Drawer | hamburger only | 1 col | horizontally scrollable |
| `sm–lg` (tablet) | Drawer | title only | 2 col | scrollable |
| `≥ lg` (desktop) | Fixed rail | title + actions | 4 col | full |

### Navigation principle

"Fast and intuitive" = ≤2 clicks to any action, sidebar always visible on desktop, active state clearly marked with accent left-border + subtle bg, keyboard-focusable throughout.

---

## 6. Infrastructure, Tooling & Non-Goals

### Database (Neon, no Docker)

Neon serves both local dev and production. The developer creates a Neon project, then two branches: `dev` (local) and `main` (prod). The pooled connection string (`-pooler` suffix) for each goes into the respective `DATABASE_URL`:

- Local `.env`: `DATABASE_URL=postgres://...-pooler.dev...neon.tech/trademind`
- Vercel env (prod): `DATABASE_URL=postgres://...-pooler.main...neon.tech/trademind`

The pooled URL is used from day one — it matches the serverless-connection reality of prod and means local dev tests the real connection pattern. The dev branch can be reset in one click for a clean slate.

Setup commands: create Neon project → copy dev-branch pooled `DATABASE_URL` into `.env` → `npx prisma db push` → `npx prisma db seed`.

### Environment

`.env.example` documents every var; `.env` (gitignored) holds real values.

| Variable | Purpose | M1 default |
|---|---|---|
| `DATABASE_URL` | Prisma connection (pooled Neon URL) | dev branch |
| `AUTH_SECRET` | NextAuth JWT signing (auto-gen in dev) | dev fallback |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | OAuth (optional) | unset |
| `NEXT_PUBLIC_GOOGLE_ENABLED` | Toggles Google button in UI | `false` |
| `NEXT_PUBLIC_APP_URL` | Vercel URL / localhost | `http://localhost:3000` |

`.env` is loaded by Next.js natively; Prisma reads `DATABASE_URL` directly.

### Tooling & quality

| Tool | Role |
|---|---|
| **TypeScript** strict mode, `noUncheckedIndexedAccess` | Type safety |
| **ESLint** (Next.js config) + **Prettier** | Linting/format |
| **`prisma` + `prisma-client`** | ORM, migrations |
| **Zod** | Every API input + form validation |
| **Vitest** | Unit tests for `lib/` (auth helpers, validators, formatters) |

Testing scope for M1: auth `authorize()` logic, registration Route Handler (happy path + email-taken + validation), password hashing, `cn()`/formatters, and the protected-route redirect. ~12 tests. Not exhaustive — establishes the patterns. Playwright/E2E is deferred entirely to the milestone that first needs it; adding the harness later is trivial, so we don't speculatively install it now.

### Deployment to Vercel

1. Push repo to GitHub.
2. Import in Vercel → framework auto-detected (Next.js).
3. Use the same Neon project; set prod `DATABASE_URL` to the `main` branch pooled URL.
4. Add `AUTH_SECRET` (generate via `openssl rand -base64 32`).
5. (Optional) Google OAuth credentials from Google Cloud Console → authorized redirect URI `https://<app>.vercel.app/api/auth/callback/google`.
6. `prisma migrate deploy` runs as part of the build (via `postinstall` script).
7. Vercel builds & deploys. First deploy = working app.

README documents all of this with copy-paste commands.

### Explicit Non-Goals (deferred to named milestones)

- No trades, custom fields, analytics, screenshots — M2 onward.
- No broker import or AI — M5.
- No world-class landing polish — M6 (M1 ships a functional shell).
- No rate limiting / email verification emails / password reset — hardening milestone (post-M6, or folded in if requested sooner).
- No file/avatar upload, no S3 — M2 (screenshots) introduces storage abstraction.
- No billing/multi-tenancy/roles — out of scope entirely unless raised.
- No test coverage mandates beyond M1's smoke tests — expanded per-milestone.
- No Playwright/E2E harness — deferred to the milestone that first needs it.

### Risk register

| Risk | Mitigation |
|---|---|
| Neon serverless connection limits | Use pooled `DATABASE_URL` (`-pooler`) from day one; Prisma handles it. |
| NextAuth v5 still labeled beta | Stable in practice for this provider set; pin version, lockfile locked. |
| bcryptjs vs native bcrypt | bcryptjs (pure JS) chosen specifically for Vercel serverless compatibility. |
| Tailwind v4 newness | It's GA; pin and rely on CSS-var tokens rather than config-file churn. |

### Definition of "M1 done"

- [ ] Next.js 15 project scaffolded with the structure in Section 1.
- [ ] Prisma schema (Section 2) applied to a running Neon `dev` branch.
- [ ] NextAuth credentials + Google-wired login & register.
- [ ] Protected `(app)` routes with server-side guard.
- [ ] Terminal Pro design system: all components in Section 4 + `/dev/ui` showcase.
- [ ] 5 pages per Section 5.
- [ ] Responsive layout across breakpoints.
- [ ] Vercel + Neon deployment documented in README.
- [ ] Vitest suite passing.
- [ ] README with setup, scripts, deploy steps.
