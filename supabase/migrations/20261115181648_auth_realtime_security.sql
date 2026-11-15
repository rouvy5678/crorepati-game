-- Secure server sessions, private Realtime room membership, and the sanitized view.
-- Apply only after 003_harden_fff_rpc.sql.

-- A server-managed session ledger supports revocation for both cookie sessions and
-- short-lived Realtime JWTs. It is never exposed to anon/authenticated Data API roles.
CREATE TABLE IF NOT EXISTS public.app_sessions (
  id UUID PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('HOST', 'GUEST')),
  room_pin VARCHAR(10) NOT NULL REFERENCES public.game_rooms(room_pin) ON DELETE CASCADE,
  contestant_id VARCHAR(50) REFERENCES public.contestants(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  CONSTRAINT app_sessions_role_identity_check CHECK (
    (role = 'HOST' AND contestant_id IS NULL) OR
    (role = 'GUEST' AND contestant_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_app_sessions_active_room
  ON public.app_sessions(room_pin, expires_at)
  WHERE revoked_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_app_sessions_contestant
  ON public.app_sessions(contestant_id, expires_at)
  WHERE revoked_at IS NULL;

ALTER TABLE public.app_sessions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.app_sessions FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.app_sessions TO service_role;

-- The view runs with the querying role's privileges and RLS. It is a server-only
-- data source; public clients must use the sanitized API response instead.
CREATE OR REPLACE VIEW public.public_questions
WITH (security_invoker = true)
AS
SELECT
  id, guest_set, question_number, difficulty, category, question, options,
  type, audio_category, audio_file, replay_limit, clue_style,
  image_file, image_full_file, image_caption, source_info, verified
FROM public.questions;

REVOKE ALL ON public.public_questions FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.public_questions TO service_role;

-- Realtime only needs to ask whether a Supabase-signed JWT maps to a current,
-- unrevoked application session. The private schema is not exposed by PostgREST.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE OR REPLACE FUNCTION private.crorepati_realtime_session_is_active()
RETURNS BOOLEAN
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_claims JSONB := auth.jwt();
  v_app JSONB;
  v_session_id UUID;
  v_role TEXT;
  v_room_pin TEXT;
  v_contestant_id TEXT;
BEGIN
  IF COALESCE(v_claims ->> 'role', '') <> 'authenticated' THEN
    RETURN FALSE;
  END IF;

  v_app := COALESCE(v_claims -> 'app_metadata', '{}'::jsonb);
  BEGIN
    v_session_id := (v_app ->> 'session_id')::UUID;
  EXCEPTION WHEN OTHERS THEN
    RETURN FALSE;
  END;
  v_role := v_app ->> 'crorepati_role';
  v_room_pin := v_app ->> 'room_pin';
  v_contestant_id := v_app ->> 'contestant_id';

  IF v_session_id IS NULL OR v_room_pin IS NULL OR v_role NOT IN ('HOST', 'GUEST') THEN
    RETURN FALSE;
  END IF;

  RETURN EXISTS (
    SELECT 1
    FROM public.app_sessions AS s
    JOIN public.game_rooms AS r ON r.room_pin = s.room_pin
    LEFT JOIN public.contestants AS c
      ON c.id = s.contestant_id AND c.room_pin = s.room_pin
    WHERE s.id = v_session_id
      AND s.room_pin = v_room_pin
      AND s.role = v_role
      AND s.revoked_at IS NULL
      AND s.expires_at > pg_catalog.clock_timestamp()
      AND r.phase IS NOT NULL
      AND (
        (s.role = 'HOST' AND s.contestant_id IS NULL AND v_contestant_id IS NULL)
        OR
        (s.role = 'GUEST' AND s.contestant_id = v_contestant_id
          AND c.id IS NOT NULL AND c.status <> 'ELIMINATED')
      )
  );
END;
$$;

REVOKE ALL ON FUNCTION private.crorepati_realtime_session_is_active() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.crorepati_realtime_session_is_active() TO authenticated;

-- No permissive client broadcast policy is installed. The app publishes only
-- server-validated events using its server-only Supabase secret key.
DROP POLICY IF EXISTS crorepati_room_broadcast_receive ON realtime.messages;
CREATE POLICY crorepati_room_broadcast_receive
  ON realtime.messages
  FOR SELECT
  TO authenticated
  USING (
    extension = 'broadcast'
    AND private.crorepati_realtime_session_is_active()
    AND realtime.topic() = 'crorepati:room:' ||
      (auth.jwt() -> 'app_metadata' ->> 'room_pin')
  );

-- Explicitly remove client broadcast writes if a prior policy was added manually.
DROP POLICY IF EXISTS crorepati_room_broadcast_send ON realtime.messages;
