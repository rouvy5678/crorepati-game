-- Avoid per-row JWT/topic function evaluation in the private room policy.
DROP POLICY IF EXISTS crorepati_room_broadcast_receive ON realtime.messages;
CREATE POLICY crorepati_room_broadcast_receive
  ON realtime.messages
  FOR SELECT
  TO authenticated
  USING (
    extension = 'broadcast'
    AND (SELECT private.crorepati_realtime_session_is_active())
    AND (SELECT realtime.topic()) = 'crorepati:room:' ||
      ((SELECT auth.jwt()) -> 'app_metadata' ->> 'room_pin')
  );

-- Cover the foreign-key lookups used when deleting rooms/contestants and when
-- selecting FFF winners or per-contestant answers/lifeline records.
CREATE INDEX IF NOT EXISTS idx_contestants_room_pin
  ON public.contestants(room_pin);
CREATE INDEX IF NOT EXISTS idx_fff_rounds_room_pin
  ON public.fff_rounds(room_pin);
CREATE INDEX IF NOT EXISTS idx_fff_rounds_winner_id
  ON public.fff_rounds(winner_id);
CREATE INDEX IF NOT EXISTS idx_fff_submissions_contestant_id
  ON public.fff_submissions(contestant_id);
CREATE INDEX IF NOT EXISTS idx_game_answers_contestant_id
  ON public.game_answers(contestant_id);
CREATE INDEX IF NOT EXISTS idx_game_answers_question_id
  ON public.game_answers(question_id);
CREATE INDEX IF NOT EXISTS idx_lifeline_usage_contestant_id
  ON public.lifeline_usage(contestant_id);
