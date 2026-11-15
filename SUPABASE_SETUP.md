# SUPABASE SETUP & CONFIGURATION GUIDE
## CROREPATI Television Broadcast Interactive Quiz Show

This guide details how to create and configure your Supabase project for persistent multiplayer synchronization and cross-device gameplay.

---

### 1. Create a Supabase Project

1. Navigate to [https://supabase.com](https://supabase.com) and sign in.
2. Click **"New project"**.
3. Enter your project details:
   - **Name**: `crorepati-production`
   - **Database Password**: Choose a strong password and save it securely.
   - **Region**: Select the region closest to your audience (e.g., `Central India (Mumbai)` or `South Asia`).
4. Click **"Create new project"** and allow 1–2 minutes for the database cluster to initialize.

---

### 2. Apply Database Migrations & Seeds

In your Supabase project dashboard:

1. Click on the **SQL Editor** icon in the left navigation sidebar.
2. Click **"New Query"**.
3. Open and copy the complete contents of:
   [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql)
4. Paste into the SQL Editor and click **"Run"** (or press `Ctrl+Enter`).
   - *Creates*: 9 tables (`game_rooms`, `contestants`, `questions`, `fff_questions`, `fff_rounds`, `fff_submissions`, `game_answers`, `lifeline_usage`, `game_events`), sets up Row Level Security (RLS) policies, and creates the authoritative PostgreSQL function `submit_fff_atomic`.
5. Click **"New Query"** again.
6. Open and copy the complete contents of:
   [`supabase/migrations/002_seed_data.sql`](supabase/migrations/002_seed_data.sql)

8. Apply [`supabase/migrations/003_harden_fff_rpc.sql`](supabase/migrations/003_harden_fff_rpc.sql) after the seed. This restricts the security-definer FFF RPC to the server role.
7. Paste into the SQL Editor and click **"Run"**.
   - *Inserts*: Default Room `7860`, all 20 pre-configured Contestants (Groups 1–4), all 140 canonical questions, and 30 FFF pool questions.
8. (Optional Verification) Open [`supabase/verification_queries.sql`](supabase/verification_queries.sql), run it in the SQL Editor, and confirm that all counts match:
   - 140 Questions
   - 30 FFF Questions
   - 20 Contestants
   - 0 answer key exposures in `public_questions`

---

### 3. Realtime Broadcast Configuration

1. In the Supabase sidebar, go to **Project Settings** -> **API**.
2. Confirm **Realtime** is toggled **ON**.
3. **IMPORTANT**: Do **NOT** enable Postgres Changes replication on database tables. CROREPATI uses private **Realtime Broadcast channels** (`crorepati:room:{room_pin}`), which eliminates database replication overhead and unnecessary WebSocket traffic.

---

### 4. Configure Environment Variables

In Supabase, go to **Project Settings** -> **API**:
- Copy **Project URL** (`https://<project-id>.supabase.co`).
- Copy **Publishable Key** (`anon` / `public`).
- Copy **Secret Key** (`service_role` / `secret`).

Create a `.env.local` file for your local environment (never commit this file to git):

```env
# Modern Supabase API Key System
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-id>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>
SUPABASE_SECRET_KEY=<your-secret-key>
SUPABASE_JWT_SECRET=<project-jwt-signing-secret>

# Host Security & Session Salt
HOST_SECRET_PIN=948271
SESSION_SECRET=<random-32-byte-hex-string>
```

`SUPABASE_JWT_SECRET` is server-only and is used to sign a short-lived Supabase-compatible JWT for private Realtime authorization. Never prefix it with `NEXT_PUBLIC_`. The app's own session JWT remains separate and is stored in an HttpOnly cookie.

---

### 5. Local Fallback & Production Disconnect Guard

- **Local Development**: If Supabase credentials are not provided while running `next dev`, the app automatically activates **Local Demo Mode** (`BroadcastChannel` + `localStorage`).
- **Production Guard**: If deployed to production without Supabase credentials, the application **refuses to silently fall back to localStorage**. It displays a prominent **`BACKEND CONNECTION REQUIRED`** banner, guaranteeing that host and guests never play in disconnected local silos.
