-- Keep FFF lifecycle, Host Seat answer verification, and question overrides
-- server authoritative across devices.

CREATE TABLE IF NOT EXISTS public.question_bank_overrides (
  id VARCHAR(100) PRIMARY KEY,
  question_payload JSONB NOT NULL CHECK (jsonb_typeof(question_payload) = 'object'),
  is_deleted BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
);

ALTER TABLE public.question_bank_overrides ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.question_bank_overrides FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.question_bank_overrides TO service_role;

CREATE OR REPLACE FUNCTION public.start_fff_atomic(
  p_room_pin VARCHAR,
  p_fff_index INT,
  p_group_number INT,
  p_question_text TEXT,
  p_options JSONB,
  p_correct_order JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_room public.game_rooms%ROWTYPE;
  v_round public.fff_rounds%ROWTYPE;
  v_now TIMESTAMPTZ := clock_timestamp();
  v_deadline TIMESTAMPTZ;
BEGIN
  SELECT * INTO v_room
  FROM public.game_rooms
  WHERE room_pin = p_room_pin
  FOR UPDATE;

  IF NOT FOUND OR v_room.phase <> 'FFF_ANNOUNCEMENT'
     OR v_room.current_group <> p_group_number
     OR v_room.current_fff_index <> p_fff_index THEN
    RAISE EXCEPTION 'FFF announcement is stale or the room is in another phase';
  END IF;

  IF jsonb_typeof(p_options) <> 'object' OR jsonb_typeof(p_correct_order) <> 'array'
     OR jsonb_array_length(p_correct_order) <> 4 THEN
    RAISE EXCEPTION 'Invalid FFF question payload';
  END IF;

  v_deadline := v_now + INTERVAL '45 seconds';
  UPDATE public.contestants
  SET status = 'IN_FFF', last_fff_result = NULL, updated_at = v_now
  WHERE room_pin = p_room_pin AND group_number = p_group_number
    AND status = 'ELIGIBLE_FOR_FFF';

  INSERT INTO public.fff_rounds (
    room_pin, fff_index, group_number, question_text, options,
    correct_order, server_start_time, server_deadline, status
  ) VALUES (
    p_room_pin, p_fff_index, p_group_number, p_question_text, p_options,
    p_correct_order, v_now, v_deadline, 'ACTIVE'
  ) RETURNING * INTO v_round;

  UPDATE public.game_rooms
  SET phase = 'FFF_ACTIVE', timer_seconds = 45, timer_active = true,
      timer_end_timestamp = floor(extract(epoch FROM v_deadline) * 1000)::BIGINT,
      updated_at = v_now
  WHERE room_pin = p_room_pin;

  RETURN jsonb_build_object(
    'round_id', v_round.id,
    'server_start_time', floor(extract(epoch FROM v_now) * 1000)::BIGINT,
    'server_deadline', floor(extract(epoch FROM v_deadline) * 1000)::BIGINT
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.lock_fff_atomic(p_room_pin VARCHAR)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_room public.game_rooms%ROWTYPE;
  v_round public.fff_rounds%ROWTYPE;
BEGIN
  SELECT * INTO v_room FROM public.game_rooms
  WHERE room_pin = p_room_pin FOR UPDATE;
  IF NOT FOUND OR v_room.phase <> 'FFF_ACTIVE' THEN
    RAISE EXCEPTION 'There is no active FFF round to lock';
  END IF;

  SELECT * INTO v_round FROM public.fff_rounds
  WHERE room_pin = p_room_pin AND group_number = v_room.current_group
    AND fff_index = v_room.current_fff_index AND status = 'ACTIVE'
  ORDER BY created_at DESC LIMIT 1 FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Active FFF round was not found'; END IF;

  UPDATE public.fff_rounds SET status = 'LOCKED' WHERE id = v_round.id;
  UPDATE public.game_rooms
  SET phase = 'FFF_LOCKED', timer_active = false, timer_end_timestamp = NULL,
      updated_at = clock_timestamp()
  WHERE room_pin = p_room_pin;
  RETURN jsonb_build_object('success', true, 'round_id', v_round.id);
END;
$$;

CREATE OR REPLACE FUNCTION public.submit_fff_atomic(
  p_room_pin VARCHAR,
  p_contestant_id VARCHAR,
  p_submitted_order JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_room public.game_rooms%ROWTYPE;
  v_round public.fff_rounds%ROWTYPE;
  v_contestant public.contestants%ROWTYPE;
  v_now TIMESTAMPTZ;
  v_elapsed_ms INT;
  v_is_correct BOOLEAN;
BEGIN
  -- Lock the room first in every FFF lifecycle RPC to serialize lock/submit.
  SELECT * INTO v_room FROM public.game_rooms
  WHERE room_pin = p_room_pin FOR UPDATE;
  IF NOT FOUND OR v_room.phase <> 'FFF_ACTIVE' THEN
    RETURN jsonb_build_object('success', false, 'error', 'The FFF round is locked or inactive');
  END IF;

  SELECT * INTO v_round FROM public.fff_rounds
  WHERE room_pin = p_room_pin AND group_number = v_room.current_group
    AND fff_index = v_room.current_fff_index AND status = 'ACTIVE'
  ORDER BY created_at DESC LIMIT 1 FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'No active FFF round in progress');
  END IF;

  v_now := clock_timestamp();
  IF v_now > v_round.server_deadline + INTERVAL '1.5 seconds' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Submission received after deadline');
  END IF;

  SELECT * INTO v_contestant FROM public.contestants
  WHERE id = p_contestant_id AND room_pin = p_room_pin
    AND group_number = v_round.group_number AND status = 'IN_FFF'
  FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Contestant is not eligible for this FFF round');
  END IF;

  v_elapsed_ms := GREATEST(1, floor(extract(epoch FROM (v_now - v_round.server_start_time)) * 1000)::INT);
  v_is_correct := (v_round.correct_order = p_submitted_order);

  BEGIN
    INSERT INTO public.fff_submissions (
      fff_round_id, contestant_id, submitted_order, server_received_at, time_taken_ms, is_correct
    ) VALUES (
      v_round.id, p_contestant_id, p_submitted_order, v_now, v_elapsed_ms, v_is_correct
    );
  EXCEPTION WHEN unique_violation THEN
    RETURN jsonb_build_object('success', false, 'error', 'Contestant has already submitted for this round');
  END;

  UPDATE public.contestants
  SET last_fff_result = jsonb_build_object(
        'player_id', p_contestant_id, 'player_name', v_contestant.name,
        'submitted_order', p_submitted_order, 'time_taken_ms', v_elapsed_ms,
        'is_correct', v_is_correct
      ),
      updated_at = v_now
  WHERE id = p_contestant_id AND room_pin = p_room_pin;

  RETURN jsonb_build_object(
    'success', true, 'time_taken_ms', v_elapsed_ms,
    'is_correct', v_is_correct,
    'server_timestamp', floor(extract(epoch FROM v_now) * 1000)::BIGINT
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.resolve_fff_atomic(p_room_pin VARCHAR)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_room public.game_rooms%ROWTYPE;
  v_round public.fff_rounds%ROWTYPE;
  v_winner VARCHAR(50);
BEGIN
  SELECT * INTO v_room FROM public.game_rooms
  WHERE room_pin = p_room_pin FOR UPDATE;
  IF NOT FOUND OR v_room.phase <> 'FFF_LOCKED' THEN
    RAISE EXCEPTION 'Lock the FFF round before resolving it';
  END IF;

  SELECT * INTO v_round FROM public.fff_rounds
  WHERE room_pin = p_room_pin AND group_number = v_room.current_group
    AND fff_index = v_room.current_fff_index AND status = 'LOCKED'
  ORDER BY created_at DESC LIMIT 1 FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Locked FFF round was not found'; END IF;

  SELECT contestant_id INTO v_winner FROM public.fff_submissions
  WHERE fff_round_id = v_round.id AND is_correct
  ORDER BY time_taken_ms ASC, server_received_at ASC, contestant_id ASC
  LIMIT 1;

  UPDATE public.contestants c
  SET status = CASE WHEN c.id = v_winner THEN 'FFF_WINNER' ELSE 'ELIGIBLE_FOR_FFF' END,
      updated_at = clock_timestamp()
  WHERE c.room_pin = p_room_pin AND c.group_number = v_round.group_number
    AND c.status = 'IN_FFF';

  UPDATE public.fff_rounds SET status = 'RESOLVED', winner_id = v_winner WHERE id = v_round.id;
  UPDATE public.game_rooms
  SET phase = 'FFF_LEADERBOARD', active_contestant_id = v_winner,
      timer_active = false, timer_end_timestamp = NULL, updated_at = clock_timestamp()
  WHERE room_pin = p_room_pin;

  RETURN jsonb_build_object('success', true, 'winner_id', v_winner, 'round_id', v_round.id);
END;
$$;

CREATE OR REPLACE FUNCTION public.confirm_hot_seat_answer_atomic(
  p_room_pin VARCHAR,
  p_question_id VARCHAR,
  p_question_number INT,
  p_selected_option VARCHAR,
  p_correct_option VARCHAR,
  p_score_amount INT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_room public.game_rooms%ROWTYPE;
  v_contestant public.contestants%ROWTYPE;
  v_is_correct BOOLEAN;
  v_previous JSONB;
  v_saved JSONB;
BEGIN
  SELECT * INTO v_room FROM public.game_rooms
  WHERE room_pin = p_room_pin FOR UPDATE;
  IF NOT FOUND OR v_room.active_contestant_id IS NULL
     OR v_room.current_question_index + 1 <> p_question_number THEN
    RAISE EXCEPTION 'Active Hot Seat question changed';
  END IF;

  SELECT * INTO v_contestant FROM public.contestants
  WHERE id = v_room.active_contestant_id AND room_pin = p_room_pin
  FOR UPDATE;
  IF NOT FOUND OR v_contestant.status <> 'ON_HOT_SEAT' THEN
    RAISE EXCEPTION 'Contestant is not on the Hot Seat';
  END IF;

  SELECT answer INTO v_previous
  FROM jsonb_array_elements(COALESCE(v_contestant.answers_history, '[]'::jsonb)) AS answer
  WHERE (answer->>'question_id') = p_question_id
    AND (answer->>'question_number')::INT = p_question_number
  LIMIT 1;

  IF v_previous IS NOT NULL THEN
    IF v_previous->>'submitted_option' <> p_selected_option THEN
      RAISE EXCEPTION 'A different answer is already recorded for this question';
    END IF;
    RETURN jsonb_build_object(
      'success', true, 'answer_result', (v_previous->>'is_correct')::BOOLEAN,
      'answer_registered', true, 'duplicate', true
    );
  END IF;

  IF v_room.phase NOT IN ('QUESTION_ACTIVE', 'ANSWER_SELECTED', 'ANSWER_LOCKED') THEN
    RAISE EXCEPTION 'Answer cannot be confirmed in the current phase';
  END IF;
  IF v_room.is_locked AND v_room.selected_option <> p_selected_option THEN
    RAISE EXCEPTION 'The locked answer does not match';
  END IF;

  v_is_correct := p_selected_option = p_correct_option;
  v_saved := jsonb_build_object(
    'question_id', p_question_id, 'question_number', p_question_number,
    'submitted_option', p_selected_option, 'is_correct', v_is_correct,
    'time_taken_ms', 0
  );

  UPDATE public.game_rooms
  SET selected_option = p_selected_option, is_locked = true, phase = 'ANSWER_LOCKED',
      is_revealed = true, host_revealed_result = true, timer_active = false,
      timer_end_timestamp = NULL, updated_at = clock_timestamp()
  WHERE room_pin = p_room_pin;

  UPDATE public.contestants
  SET answers_history = COALESCE(answers_history, '[]'::jsonb) || jsonb_build_array(v_saved),
      questions_completed = questions_completed + 1,
      score = CASE WHEN v_is_correct THEN GREATEST(score, p_score_amount) ELSE score END,
      updated_at = clock_timestamp()
  WHERE id = v_contestant.id AND room_pin = p_room_pin;

  RETURN jsonb_build_object(
    'success', true, 'answer_result', v_is_correct,
    'answer_registered', true, 'duplicate', false
  );
END;
$$;

REVOKE ALL ON FUNCTION public.start_fff_atomic(VARCHAR, INT, INT, TEXT, JSONB, JSONB) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.lock_fff_atomic(VARCHAR) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.submit_fff_atomic(VARCHAR, VARCHAR, JSONB) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.resolve_fff_atomic(VARCHAR) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.confirm_hot_seat_answer_atomic(VARCHAR, VARCHAR, INT, VARCHAR, VARCHAR, INT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.start_fff_atomic(VARCHAR, INT, INT, TEXT, JSONB, JSONB) TO service_role;
GRANT EXECUTE ON FUNCTION public.lock_fff_atomic(VARCHAR) TO service_role;
GRANT EXECUTE ON FUNCTION public.submit_fff_atomic(VARCHAR, VARCHAR, JSONB) TO service_role;
GRANT EXECUTE ON FUNCTION public.resolve_fff_atomic(VARCHAR) TO service_role;
GRANT EXECUTE ON FUNCTION public.confirm_hot_seat_answer_atomic(VARCHAR, VARCHAR, INT, VARCHAR, VARCHAR, INT) TO service_role;
