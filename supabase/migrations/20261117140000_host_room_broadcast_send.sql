-- Allow active host sessions to publish room events to their own private room.
-- Guests may receive host broadcasts but must submit gameplay data through
-- server-validated API routes and cannot publish host commands.
DROP POLICY IF EXISTS crorepati_room_broadcast_send ON realtime.messages;
CREATE POLICY crorepati_room_broadcast_send
  ON realtime.messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    extension = 'broadcast'
    AND (SELECT private.crorepati_realtime_session_is_active())
    AND (SELECT realtime.topic()) = 'crorepati:room:' ||
      ((SELECT auth.jwt()) -> 'app_metadata' ->> 'room_pin')
    AND ((SELECT auth.jwt()) -> 'app_metadata' ->> 'crorepati_role') = 'HOST'
  );
