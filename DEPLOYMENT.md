# PRODUCTION DEPLOYMENT GUIDE (VERCEL + SUPABASE)
## CROREPATI Television Broadcast Interactive Quiz Show

This guide details how to deploy CROREPATI to Vercel with modern Supabase key architecture and cross-device multiplayer support.

---

### Prerequisites
1. A GitHub repository containing the application code (`https://github.com/rouvy5678/crorepati-game.git`).
2. A free [Vercel](https://vercel.com) account linked to your GitHub.
3. A free [Supabase](https://supabase.com) project with migrations applied (see [`SUPABASE_SETUP.md`](SUPABASE_SETUP.md)).

---

### Step 1: Deploy to Vercel

1. Log into your [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **"Add New..."** -> **"Project"**.
3. Import the GitHub repository: `rouvy5678/crorepati-game`.
4. In the **Configure Project** screen:
   - **Framework Preset**: Next.js (automatically detected)
   - **Root Directory**: `./`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

---

### Step 2: Configure Production Environment Variables

Under **Environment Variables**, add the modern Supabase keys and security configuration:

| Variable Name | Environment | Value Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Production, Preview, Dev | Your Supabase Project URL (`https://<project-id>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Production, Preview, Dev | Modern Supabase Publishable / Anon Public Key |
| `SUPABASE_SECRET_KEY` | Production, Preview, Dev | Server-only Administrative Secret Key (NEVER exposed to client) |
| `SUPABASE_JWT_SECRET` | Production, Preview, Dev | Server-only Supabase JWT signing secret used for short-lived private Realtime authorization tokens |
| `HOST_SECRET_PIN` | Production, Preview, Dev | Strong 6+ digit PIN for Host Dashboard access (e.g. `948271`) |
| `SESSION_SECRET` | Production, Preview, Dev | Cryptographic salt for contestant session tokens |
| `NEXT_PUBLIC_SITE_URL` | Production | Your assigned Vercel domain (e.g. `https://crorepati.vercel.app`) |

Do not set `SUPABASE_SECRET_KEY`, `SUPABASE_JWT_SECRET`, `HOST_SECRET_PIN`, or `SESSION_SECRET` under any `NEXT_PUBLIC_` name. `NEXT_PUBLIC_SITE_URL` is optional for this codebase; no runtime code reads it.

Click **"Deploy"**.

---

### Step 3: Verification & Staged Testing Protocol

To ensure 100% production readiness, test across the four distinct verification tiers:

#### Tier 1: Local Unit & Client Tests
- Run `npm run build` locally to confirm all components, API route handlers, and types compile without warnings.
- Run `node scripts/test_backend_api_and_security.js` to verify auth, answer stripping, and atomic FFF rejection.

#### Tier 2: Mocked / Fallback Tests
- In development (`npm run dev`), open two tabs in the same browser.
- Verify that Host controls and Guest screens mirror state via local `BroadcastChannel`.

#### Tier 3: Actual Supabase Database Tests (Live Connection)
- Once the Supabase project is created and `.env.local` is populated:
  - Run [`supabase/verification_queries.sql`](supabase/verification_queries.sql) in the Supabase SQL editor.
  - Verify that the tables contain exactly 140 questions, 20 contestants, and 30 FFF questions.
  - Inspect `public_questions` view to ensure `correct_option` is hidden.

#### Tier 4: Actual Cross-Device Multiplayer Tests (Production)
- Once deployed to Vercel:
  - **Host Device**: Open `https://your-domain.vercel.app` on a laptop or production control machine. Enter your custom `HOST_SECRET_PIN`.
  - **Contestant Devices**: Have 1–20 players open `https://your-domain.vercel.app` on separate physical mobile devices (iOS / Android) over 4G/5G/Wi-Fi.
  - Test FFF submissions: Verify that mobile submissions arrive on the host screen within milliseconds and the winner is calculated by the server.
  - Test Hot Seat: Verify that the guest phone receives the live question while the host alone can select and lock answers.
