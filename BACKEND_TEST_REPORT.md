# CROREPATI Backend Test Report

**Updated:** November 15, 2026

## Current results

| Tier | Scope | Status | Evidence |
|---|---|---|---|
| Local build | Next.js production build | PASS | `npm run build` completed successfully. |
| Local data integrity | Questions and FFF bank | PASS | 140 unique question IDs and stems; 30 unique FFF questions; all 30 have four valid options and a four-item order. Distribution: 100 regular, 20 audio, 20 visual. |
| Local API behavior | Host/guest authentication, Hot Seat, lifelines, guest reconnect | NOT RUN | Requires a running app server and Supabase configuration. The prior report's claims are not treated as a current execution result. |
| Supabase database | Schema, seeds, RLS and answer separation | PASS WITH LIMITS | Project `crorepati-production` in Mumbai. Migrations `001_initial_schema`, `002_seed_data`, `003_harden_fff_rpc` applied. Database has 20 contestants, 140 unique questions and 30 unique FFF questions. All nine tables have RLS enabled. Anonymous table reads are denied; the public question view omits answer and explanation columns. FFF RPC execution is denied to anon/authenticated and granted to `service_role`. |
| Supabase Realtime authorization | Private room channels | NOT CONFIGURED | The database has no `realtime.messages` policies, and the browser channel is currently public. Cross-device broadcast has not been verified. |
| Vercel Preview | Repository link, env, build, multiplayer | BLOCKED | The connected Vercel team denied project creation with 403 Forbidden. No project, environment variables, preview URL or READY deployment exists. |
| Production | Publish | NOT PUBLISHED | Requires successful preview validation and explicit user approval. |

## Findings addressed

- The initial schema allowed anonymous reads of `contestants` and `game_rooms`. The migration was hardened to deny direct table reads and grant public access only to the sanitized `public_questions` view.
- The FFF seed migration inserted NULL into the required `fff_questions.options` column. Seed SQL and its generator now use the canonical `items` map.
- The FFF security-definer RPC was executable by `anon` and `authenticated` by default. Migration 003 limits execution to `service_role` and sets a fixed search path.
- One repeated visual question stem was made unique while preserving its image and answer choices. The updated 140-question bank and seeded row now have distinct stems.
- Verification output no longer selects contestant access codes. Group counts in the verification comments match the seeded data: 6, 6, 6 and 2.

## Remaining blockers

1. The connected Vercel integration cannot create a project for the selected team.
2. The integration exposes the Supabase URL and publishable key, but not the server-only `SUPABASE_SECRET_KEY`. A secure source for that value is needed before server routes can connect.
3. Guest requests do not validate the issued session token, and host tokens are derived directly from the PIN. Authentication must be hardened before public deployment.
4. Realtime channels are not private and have no room authorization policies.
5. Actual Supabase-backed API tests and cross-device tests are pending; build and database integrity checks do not establish multiplayer readiness.
