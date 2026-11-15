-- supabase/verification_queries.sql
-- Run these queries in the Supabase SQL Editor after applying migrations
-- to verify database integrity, counts, and security rules.

-- 1. Verify Core Counts
SELECT 'questions' AS table_name, count(*) AS total_records FROM questions
UNION ALL
SELECT 'fff_questions', count(*) FROM fff_questions
UNION ALL
SELECT 'contestants', count(*) FROM contestants
UNION ALL
SELECT 'game_rooms', count(*) FROM game_rooms;

-- Expected output:
-- questions: 140
-- fff_questions: 30
-- contestants: 20
-- game_rooms: >= 1

-- 2. Verify Question IDs are unique. Expected: 140 distinct IDs for 140 rows.
SELECT count(*) AS total, count(DISTINCT id) AS unique_ids FROM questions;

-- 3. Verify Question Distribution by Type
SELECT 
  type,
  count(*) AS total_count,
  count(DISTINCT guest_set) AS distinct_sets
FROM questions
GROUP BY type
ORDER BY type;

-- Expected output:
-- regular: 100
-- audio: 20
-- visual: 20

-- 4. Verify Contestant Group Distribution
SELECT 
  group_number,
  count(*) AS contestant_count
FROM contestants
GROUP BY group_number
ORDER BY group_number;

-- Expected output:
-- Group 1: 6 contestants (GUEST-01 to GUEST-06)
-- Group 2: 6 contestants (GUEST-07 to GUEST-12)
-- Group 3: 6 contestants (GUEST-13 to GUEST-18)
-- Group 4: 2 contestants (GUEST-19 to GUEST-20)

-- 5. Verify Answer Key Concealment in Public View
-- This must return 0 rows (confirming correct_option is NOT exposed)
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'public_questions' 
  AND column_name = 'correct_option';

-- Expected output:
-- 0 rows returned (correct_option is completely omitted from the public view)

-- 6. Verify Row Level Security (RLS) is Active on All Tables
SELECT 
  tablename, 
  rowsecurity AS rls_enabled 
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename IN ('game_rooms', 'contestants', 'questions', 'fff_rounds', 'fff_submissions');

-- Expected output:
-- All rows show rls_enabled = true
