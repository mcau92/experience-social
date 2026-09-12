# Experience Social MVP

Social app focused on real experiences (travel, hiking, activities), designed to reduce FOMO and validate market opportunity quickly.

## Product idea
Users plan and record experiences with minimal data.
The strongest product rule is anti-FOMO:
- photo upload is allowed only from the day after end_date
- maximum 5 photos per experience

This encourages users to stay present during the activity instead of posting in real time.

## Why this architecture
For MVP speed and future scalability, this project uses:
- Next.js + TypeScript for web (mobile-first responsive)
- Supabase for Postgres, Auth, Storage, and Row Level Security

This allows:
- fast launch on browser
- easy extension to native apps later (Flutter or React Native), reusing backend and business logic

## Core MVP scope
1. Authentication
- email/password
- Google login
- Apple login

2. Experience creation
- title
- start_date
- end_date
- location
- category (travel, hiking, etc.)
- optional notes

3. Experience lifecycle
- planned
- active
- completed
- publishable

4. Point-by-point notes
- spots/places/activities notes
- optional rating 1-5

5. Social feed
- experiences visible to friends/public (based on visibility)

6. Import flow
- import another visible experience as draft inspiration
- source attribution required

## Non-negotiable business rules
1. end_date >= start_date
2. Upload allowed only if today > end_date
3. Max 5 photos per experience
4. Visibility modes: private, friends, public
5. Security rules enforced at DB level with RLS

## Files added for AI-driven development
- AGENTS.md: operational instructions for coding agents
- docs/AI_AGENT_TRAINING_PROMPT.txt: full training/instruction prompt for your IDE agent

## Runtime requirements
- Node.js 22+ (project uses a `.nvmrc` set to `22`)
- npm 10+

Current project dependencies already installed:
- Next.js 15.5.23
- eslint-config-next 15.5.23
- @supabase/supabase-js
- @supabase/ssr
- zod
- date-fns
- vitest + @vitest/ui + Testing Library

Bootstrap note:
- test script uses `vitest run --passWithNoTests` until the first test files are added.

## Project status
Current bootstrap is complete:
- Next.js 15 + TypeScript + Tailwind configured
- Node 22 runtime pinned via `.nvmrc`
- Supabase SSR clients configured (browser/server/middleware)
- Auth pages ready: login/signup + OAuth callback route
- Protected app area ready with auth guard
- Initial pages ready: dashboard, experiences, feed
- Initial SQL migration added for core schema + anti-FOMO trigger + baseline RLS
- First domain tests added and passing

## Available routes
- `/` landing page
- `/login` login page
- `/signup` signup page
- `/auth/callback` OAuth callback handler
- `/app` protected dashboard
- `/app/experiences` protected experiences page (scaffold)
- `/app/feed` protected feed page (scaffold)

## Local run
1. Use Node 22:
	nvm use 22
2. Install dependencies:
	npm install
3. Start dev server:
	npm run dev

## Validation commands
1. Build:
	npm run build
2. Lint:
	npm run lint
3. Type check:
	npm run typecheck
4. Tests:
	npm run test

## Supabase setup
1. Copy env file and set real values:
	cp .env.example .env.local
2. Set these variables:
	- NEXT_PUBLIC_SUPABASE_URL
	- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
3. Apply migration in your Supabase project:
	- `supabase/migrations/0001_init_mvp.sql`

## Next development steps
1. Implement profile bootstrap on first login.
2. Implement experiences CRUD using table `experiences`.
3. Add upload flow with 5-photo max and day-after-end-date checks.
4. Implement visibility filter and feed queries.
5. Implement import experience with attribution.

If npm cache permissions fail on your machine, use a temporary npm cache for commands:
export npm_config_cache="$TMPDIR/npm-cache-copilot"
mkdir -p "$npm_config_cache"

