# TradeMind

A trading journal & analytics platform. Record trades, upload screenshots, track psychology, and discover patterns in your performance.

> **Status:** Milestone 1 — Foundation & Design System. Later milestones (trade journal, analytics, psychology, broker import, AI) are sequenced in `docs/superpowers/specs/`.

## Tech stack

Next.js 16 (App Router) · TypeScript · Tailwind v4 · Prisma 7 · PostgreSQL (Neon) · NextAuth v5 · Zustand · TanStack React Query · Recharts · Zod · Vitest

## Prerequisites

- Node.js 20+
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
