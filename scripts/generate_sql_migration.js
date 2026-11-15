// scripts/generate_sql_migration.js
const fs = require('fs');
const path = require('path');

const questions = require('../src/data/questions.json');
const fffQuestions = require('../src/data/fffQuestions.json');
const contestantPasses = require('../private/CONTESTANT_ACCESS_PASSES.json');

// Helper to escape SQL string literals
function escapeSql(str) {
  if (str === null || str === undefined) return 'NULL';
  return "'" + String(str).replace(/'/g, "''") + "'";
}

// 1. Initial Schema SQL
const schemaSql = `-- supabase/migrations/001_initial_schema.sql
-- CROREPATI Television Broadcast Quiz Show
-- Production Database Schema & Row Level Security (RLS)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. GAME ROOMS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS game_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_pin VARCHAR(10) UNIQUE NOT NULL DEFAULT '7860',
  phase VARCHAR(50) NOT NULL DEFAULT 'LOBBY',
  current_group INT NOT NULL DEFAULT 1,
  active_contestant_id VARCHAR(50),
  current_question_index INT NOT NULL DEFAULT 0,
  current_fff_index INT NOT NULL DEFAULT 0,
  selected_option VARCHAR(5),
  is_locked BOOLEAN NOT NULL DEFAULT false,
  is_revealed BOOLEAN NOT NULL DEFAULT false,
  host_revealed_result BOOLEAN NOT NULL DEFAULT false,
  eliminated_options JSONB NOT NULL DEFAULT '[]'::jsonb,
  call_friend JSONB NOT NULL DEFAULT '{}'::jsonb,
  timer_seconds INT NOT NULL DEFAULT 30,
  timer_active BOOLEAN NOT NULL DEFAULT false,
  timer_end_timestamp BIGINT,
  version INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 2. CONTESTANTS TABLE (20 Seats, Groups 1-4)
-- ============================================================================
CREATE TABLE IF NOT EXISTS contestants (
  id VARCHAR(50) PRIMARY KEY, -- 'GUEST-01' through 'GUEST-20'
  room_pin VARCHAR(10) NOT NULL REFERENCES game_rooms(room_pin) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  access_code VARCHAR(50) NOT NULL,
  group_number INT NOT NULL,
  assigned_set INT NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'ELIGIBLE_FOR_FFF',
  score INT NOT NULL DEFAULT 0,
  questions_completed INT NOT NULL DEFAULT 0,
  lifelines_used JSONB NOT NULL DEFAULT '{"fifty_fifty":false,"phone_friend":false}'::jsonb,
  answers_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  session_token VARCHAR(100),
  last_fff_result JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 3. QUESTIONS TABLE (Canonical Question Bank - 140 Questions)
-- ============================================================================
CREATE TABLE IF NOT EXISTS questions (
  id VARCHAR(50) PRIMARY KEY,
  guest_set INT NOT NULL,
  question_number INT NOT NULL,
  difficulty VARCHAR(30) NOT NULL,
  category VARCHAR(100) NOT NULL,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_option VARCHAR(5) NOT NULL, -- PROTECTED: Server only, never sent to guest!
  explanation TEXT,
  type VARCHAR(30) NOT NULL DEFAULT 'regular',
  audio_category VARCHAR(50),
  audio_file TEXT,
  audio_description TEXT,
  replay_limit INT DEFAULT 2,
  clue_style TEXT,
  image_file TEXT,
  image_full_file TEXT,
  image_caption TEXT,
  source_info TEXT,
  source_url TEXT,
  verified BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for fast lookup by guest set and question index
CREATE INDEX IF NOT EXISTS idx_questions_set_num ON questions(guest_set, question_number);

-- ============================================================================
-- 4. FFF QUESTIONS TABLE (Fastest Finger First Pools)
-- ============================================================================
CREATE TABLE IF NOT EXISTS fff_questions (
  id VARCHAR(50) PRIMARY KEY,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_order JSONB NOT NULL, -- PROTECTED: Server only!
  explanation TEXT,
  category VARCHAR(100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 5. FFF ROUNDS TABLE (Active & Historical FFF Sessions)
-- ============================================================================
CREATE TABLE IF NOT EXISTS fff_rounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_pin VARCHAR(10) NOT NULL REFERENCES game_rooms(room_pin) ON DELETE CASCADE,
  fff_index INT NOT NULL,
  group_number INT NOT NULL,
  question_text TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_order JSONB NOT NULL, -- PROTECTED: Server-only
  server_start_time TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  server_deadline TIMESTAMPTZ NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, LOCKED, RESOLVED
  winner_id VARCHAR(50) REFERENCES contestants(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 6. FFF SUBMISSIONS TABLE (Atomic, Server-Authoritative)
-- ============================================================================
CREATE TABLE IF NOT EXISTS fff_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fff_round_id UUID NOT NULL REFERENCES fff_rounds(id) ON DELETE CASCADE,
  contestant_id VARCHAR(50) NOT NULL REFERENCES contestants(id) ON DELETE CASCADE,
  submitted_order JSONB NOT NULL,
  server_received_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  time_taken_ms INT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  is_valid BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT unique_round_contestant_sub UNIQUE (fff_round_id, contestant_id)
);

-- Index for ranking submissions by correctness and server-calculated time
CREATE INDEX IF NOT EXISTS idx_fff_submissions_rank 
ON fff_submissions(fff_round_id, is_correct, time_taken_ms);

-- ============================================================================
-- 7. GAME ANSWERS TABLE (Hot Seat Audit Trail)
-- ============================================================================
CREATE TABLE IF NOT EXISTS game_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_pin VARCHAR(10) NOT NULL,
  contestant_id VARCHAR(50) NOT NULL REFERENCES contestants(id) ON DELETE CASCADE,
  question_id VARCHAR(50) NOT NULL REFERENCES questions(id),
  question_number INT NOT NULL,
  selected_option VARCHAR(5) NOT NULL,
  correct_option VARCHAR(5) NOT NULL,
  is_correct BOOLEAN NOT NULL,
  score_awarded INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 8. LIFELINE USAGE TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS lifeline_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_pin VARCHAR(10) NOT NULL,
  contestant_id VARCHAR(50) NOT NULL REFERENCES contestants(id) ON DELETE CASCADE,
  question_id VARCHAR(50) NOT NULL,
  lifeline_type VARCHAR(30) NOT NULL, -- 'fifty_fifty' or 'phone_friend'
  payload JSONB,
  used_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 9. GAME EVENTS AUDIT LOG
-- ============================================================================
CREATE TABLE IF NOT EXISTS game_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_pin VARCHAR(10) NOT NULL,
  event_type VARCHAR(50) NOT NULL,
  sender_role VARCHAR(20) NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 10. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
-- Enable RLS on all tables
ALTER TABLE game_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE contestants ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE fff_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE fff_rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE fff_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE lifeline_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_events ENABLE ROW LEVEL SECURITY;

-- Deny all direct anonymous modifications by default
-- All mutations must pass through authenticated Server Route Handlers using service_role!
CREATE POLICY "Public can read game rooms" ON game_rooms FOR SELECT USING (true);
CREATE POLICY "Public can read contestants" ON contestants FOR SELECT USING (true);

-- SANITIZED VIEW FOR GUEST QUESTIONS: Do not expose correct_option to public queries!
CREATE OR REPLACE VIEW public_questions AS
SELECT 
  id, guest_set, question_number, difficulty, category, question, options,
  type, audio_category, audio_file, replay_limit, clue_style,
  image_file, image_full_file, image_caption, source_info, verified
FROM questions;

-- Server functions with SECURITY DEFINER
-- Atomic FFF Submission Function (Authoritative Timestamp & Verification)
CREATE OR REPLACE FUNCTION submit_fff_atomic(
  p_room_pin VARCHAR,
  p_contestant_id VARCHAR,
  p_submitted_order JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_round fff_rounds%ROWTYPE;
  v_contestant contestants%ROWTYPE;
  v_now TIMESTAMPTZ := clock_timestamp();
  v_elapsed_ms INT;
  v_is_correct BOOLEAN;
  v_submission fff_submissions%ROWTYPE;
BEGIN
  -- 1. Find active round
  SELECT * INTO v_round
  FROM fff_rounds
  WHERE room_pin = p_room_pin AND status = 'ACTIVE'
  ORDER BY created_at DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'No active FFF round in progress');
  END IF;

  -- 2. Verify contestant in active group
  SELECT * INTO v_contestant
  FROM contestants
  WHERE id = p_contestant_id AND room_pin = p_room_pin;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Contestant not found');
  END IF;

  IF v_contestant.group_number != v_round.group_number THEN
    RETURN jsonb_build_object('success', false, 'error', 'Contestant not in active FFF group');
  END IF;

  -- 3. Verify deadline (with 1.5s network latency buffer)
  IF v_now > (v_round.server_deadline + INTERVAL '1.5 second') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Submission received after deadline');
  END IF;

  -- 4. Calculate server-authoritative elapsed milliseconds
  v_elapsed_ms := GREATEST(10, EXTRACT(MILLISECONDS FROM (v_now - v_round.server_start_time))::INT + 
                  (EXTRACT(SECOND FROM (v_now - v_round.server_start_time))::INT * 1000));

  -- 5. Check correctness against server-stored correct order
  v_is_correct := (v_round.correct_order = p_submitted_order);

  -- 6. Insert submission (atomic constraint blocks duplicates)
  BEGIN
    INSERT INTO fff_submissions (
      fff_round_id, contestant_id, submitted_order, server_received_at, time_taken_ms, is_correct
    )
    VALUES (
      v_round.id, p_contestant_id, p_submitted_order, v_now, v_elapsed_ms, v_is_correct
    )
    RETURNING * INTO v_submission;
  EXCEPTION WHEN unique_violation THEN
    RETURN jsonb_build_object('success', false, 'error', 'Contestant has already submitted for this round');
  END;

  -- 7. Update contestant record
  UPDATE contestants
  SET last_fff_result = jsonb_build_object(
    'player_id', p_contestant_id,
    'player_name', v_contestant.name,
    'submitted_order', p_submitted_order,
    'time_taken_ms', v_elapsed_ms,
    'is_correct', v_is_correct
  ),
  updated_at = now()
  WHERE id = p_contestant_id;

  RETURN jsonb_build_object(
    'success', true,
    'time_taken_ms', v_elapsed_ms,
    'is_correct', v_is_correct,
    'server_timestamp', v_now
  );
END;
$$;
`;

// 2. Seed Data SQL
let seedSql = `-- supabase/migrations/002_seed_data.sql
-- Seed Canonical Data: Game Room '7860', 20 Contestants, 140 Questions, 30 FFF Questions

-- Default Game Room
INSERT INTO game_rooms (room_pin, phase, current_group, version)
VALUES ('7860', 'LOBBY', 1, 1)
ON CONFLICT (room_pin) DO NOTHING;

-- 20 Initial Contestants with High-Entropy Secure Access Codes
INSERT INTO contestants (id, room_pin, name, access_code, group_number, assigned_set, status)
VALUES
${contestantPasses.map((c, idx) => `  (${escapeSql(c.id)}, '7860', ${escapeSql(c.name)}, ${escapeSql(c.access_code)}, ${c.group}, ${idx + 1}, 'ELIGIBLE_FOR_FFF')`).join(',\n')}
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  access_code = EXCLUDED.access_code,
  group_number = EXCLUDED.group_number,
  assigned_set = EXCLUDED.assigned_set;

-- Canonical Questions (140 questions)
`;

questions.forEach((q) => {
  seedSql += `INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  ${escapeSql(q.id)}, ${q.guest_set}, ${q.question_number}, ${escapeSql(q.difficulty)},
  ${escapeSql(q.category)}, ${escapeSql(q.question)}, ${escapeSql(JSON.stringify(q.options))}::jsonb,
  ${escapeSql(q.correct_option)}, ${escapeSql(q.explanation)}, ${escapeSql(q.type || 'regular')},
  ${escapeSql(q.audio_category || null)}, ${escapeSql(q.audio_file || null)}, ${escapeSql(q.audio_description || null)},
  ${q.replay_limit || 2}, ${escapeSql(q.clue_style || null)}, ${escapeSql(q.image_file || null)},
  ${escapeSql(q.image_full_file || null)}, ${escapeSql(q.image_caption || null)}, ${escapeSql(q.source_info || null)},
  ${escapeSql(q.source_url || null)}, ${q.verified ? 'true' : 'false'}
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
`;
});

// Seed FFF Questions
seedSql += `\n-- 30 Fastest Finger First Questions\n`;
fffQuestions.forEach((fq) => {
  seedSql += `INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  ${escapeSql(fq.id)}, ${escapeSql(fq.question)}, ${escapeSql(JSON.stringify(fq.items || fq.options))}::jsonb,
  ${escapeSql(JSON.stringify(fq.correct_order))}::jsonb, ${escapeSql(fq.explanation)}, ${escapeSql(fq.category || 'General')}
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
`;
});

fs.writeFileSync(path.join(__dirname, '../supabase/migrations/001_initial_schema.sql'), schemaSql, 'utf8');
fs.writeFileSync(path.join(__dirname, '../supabase/migrations/002_seed_data.sql'), seedSql, 'utf8');

console.log('Migration files generated successfully.');
