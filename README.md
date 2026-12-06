# Stoa — a daily philosophy coach

A mobile-first, multilingual app for a 1–2 minute daily reflection practice grounded in Epictetus, Epicurus, and Marcus Aurelius: what's in your control, and where real peace is available today.

## Stack

Next.js 16 (App Router, Turbopack, Cache Components) · TypeScript · Tailwind CSS v4 · Supabase (Postgres + Auth, Row Level Security on every table) · Anthropic Claude (with a deterministic mock provider fallback) · recharts · lucide-react.

## Getting started

1. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` — from your Supabase project's API settings.
   - `ANTHROPIC_API_KEY` — optional. Without it, the app runs on a deterministic mock AI provider, so the whole loop (onboarding → reflect → evening check-in → patterns) works with zero AI credentials.
2. In your Supabase project's SQL Editor, run `supabase/migrations/0001_init.sql` once. It creates all seven tables, RLS policies scoped to `auth.uid()`, and the trigger that bootstraps `users`/`user_preferences` rows on sign-up.
3. `npm install`
4. `npm run dev` — open [http://localhost:3000](http://localhost:3000).
5. Optional: `npm run seed:demo` creates/reuses a `demo@stoa.app` account with ~14 days of realistic reflection history, so Patterns and the AI reviews have something to show immediately.

## Project structure

- `src/app/(auth)` — login/signup (email + password), shared auth layout.
- `src/app/auth/callback` — email-confirmation redirect handler.
- `src/app/onboarding` — 4-step wizard (goals, peace-triggers, language).
- `src/app/(app)` — the signed-in app shell (bottom nav) and its screens: `today`, `reset`, `evening`, `journal`, `patterns`, `wisdom`, `settings`.
- `src/lib/ai` — the AI provider abstraction. Every route calls `getAIProvider()`; never import `AnthropicProvider`/`MockAIProvider` directly.
- `src/lib/i18n` — custom, lightweight i18n (flat per-locale JSON in `src/locales/*.json`, dot-path translator, English fallback). No new user-facing string should ever be hardcoded in English in a component — add a key to all 7 locale files instead.
- `src/lib/peace-score.ts`, `src/lib/patterns.ts`, `src/lib/db/themes.ts` — the Peace Score formula, pattern aggregation, and multi-language theme extraction.
- `src/lib/wisdom/lessons.ts` — the 13-topic wisdom library's source quotes (public-domain, verbatim, with citations).
- `src/types/database.ts` — Supabase row types. **Keep these as `type` aliases, never `interface`** — see the warning comment at the top of the file for why.
- `supabase/migrations/0001_init.sql` — the full schema.
- `supabase/seed/seed-demo-data.ts` — demo data seeding script (`npm run seed:demo`).

## Notes

- `instant = false` is exported from the root layout to opt the whole app out of Next 16 Cache Components' static-shell validation — every route here is personal/dynamic by nature (auth-gated, per-user data), so there's nothing to statically prerender.
- Push notification *preferences* exist in Settings, but there's no push-delivery backend wired up yet — that would need a service worker + push provider + a deployed domain.
