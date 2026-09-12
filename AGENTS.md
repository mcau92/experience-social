# Experience Social - Agent Instructions

## Objective
Build an MVP social app focused on real-life experiences (travel, hiking, activities), validate market opportunity quickly, and keep architecture scalable for future growth.

## Product Vision
Users should focus on the experience first, and posting later.
The anti-FOMO mechanic is mandatory: photos can be uploaded only from the day after the experience end date, with a hard limit of 5 photos.

## Platform Strategy
- Phase 1: Web app (responsive, mobile-first).
- Phase 2: Native iOS/Android app reusing backend and domain rules.

## Recommended Stack
- Frontend: Next.js + TypeScript.
- Backend/data: Supabase (Postgres, Auth, Storage, RLS).
- Validation: zod.
- Date logic: date-fns.
- Analytics: PostHog or Mixpanel.
- Testing: Vitest.

## Core MVP Features
1. Authentication:
- Email/password.
- Google login.
- Apple login.

2. Experience creation:
- title
- start_date
- end_date
- location
- category (travel, hiking, etc.)
- optional notes

3. Experience lifecycle:
- planned
- active
- completed
- publishable

4. Anti-FOMO upload policy:
- Upload disabled until day after end_date.
- Max 5 photos per experience.
- Enforced server-side and database-side.

5. Point-by-point notes and ratings:
- Place/spot name.
- Optional rating 1-5.
- Free text note.

6. Social layer:
- Friends and public visibility.
- Feed of visible experiences.
- Import another user experience as draft inspiration.

## Mandatory Business Rules
1. end_date must be greater than or equal to start_date.
2. No photo upload before day after end_date.
3. Maximum 5 photos per experience.
4. Visibility modes: private, friends, public.
5. Import must keep source attribution.

## Data Model (Minimum)
- profiles
- experiences
- experience_points
- experience_photos
- friendships
- imports

## Security
- Enable RLS on all user-generated tables.
- Users can only modify their own resources.
- Visibility checks must be enforced in queries.

## Post-MVP Paid Feature
Premium AI travel/activity planner:
- Suggest plans from scratch using user preferences.
- Or retrieve/synthesize plans from community experiences.
- Monetization via subscription.

## Delivery Priorities
1. Working auth and profile.
2. Experience CRUD and lifecycle.
3. Anti-FOMO photo constraints.
4. Feed + visibility.
5. Import flow + attribution.
6. Analytics + critical tests.

## Definition of Done (MVP)
- User can sign up/sign in and create an experience.
- User cannot upload photos before allowed date.
- User cannot upload more than 5 photos.
- Feed respects visibility rules.
- User can import a visible experience as draft.
- Critical tests pass for all non-negotiable rules.

## Implementation Notes For Agents
- Prefer simple, modular code over over-engineering.
- Keep domain logic in reusable services.
- Do not trust client-side checks for critical rules.
- Add concise error handling and analytics events.

## UI Strategy (Simple-First)
- Keep the interface intentionally simple during MVP execution.
- Use semantic design tokens in global CSS (background, text, border, primary, muted).
- Avoid hardcoded colors in pages/components; prefer reusable UI classes.
- Build small reusable styling primitives first (buttons, inputs, cards, links).
- Once product flow is complete, iterate visual identity by changing tokens and primitives, not page logic.

## Current State / Resume Here (updated 2026-09-12)
Full task-by-task status lives in [docs/BACKLOG_TECNICO.md](docs/BACKLOG_TECNICO.md)
("Esplora e Cerca · Piano di sviluppo" section) — check it first when resuming.

- Core MVP (auth, experience CRUD/lifecycle, anti-FOMO photos, sharing, feed/home,
  profile) is implemented and working.
- Discovery Milestone 1 (Explore + Search foundations) is done.
- Discovery Milestone 1.1 (extensible search engine: `SearchIntent` contract,
  taxonomy/synonyms, multi-select hard filters, preferences ranking, locked
  premium "Ask the planner" preview) is done.
- Not started yet: saved/favorites, popularity signals, clustering, premium
  entitlements/import, contextual assistant, creator program.

### Setting up on a new machine
1. `npm install`.
2. Copy `.env.example` to `.env.local` and fill in real Supabase project URL/keys
   (never committed — `.env*` is gitignored).
3. Apply SQL migrations **in order** via the Supabase SQL editor: `0001` → `0002`
   → `0003` → `0004` → `0006` → `0007` → `0008` → `0009`. There is intentionally
   no `0005` (an early recursion fix was merged back into `0004`).
4. Optionally run `supabase/seed/0001_demo_seed.sql` for demo data (safe to
   re-run; see comments inside the file for trigger-disable steps).
5. `npm run dev`, `npm run typecheck`, `npm run test`, `npm run lint` should all
   pass before continuing new work.

### Security note
- `psw.md` (local DB password notes) is gitignored and must never be committed.
  Treat any password that was ever written there as compromised and rotate it
  in the Supabase dashboard if it hasn't been rotated already.
